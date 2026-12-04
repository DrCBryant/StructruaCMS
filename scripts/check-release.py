"""Install and exercise a packaged Structura CMS release in clean temporary storage."""

import argparse
from contextlib import contextmanager
import hashlib
import http.client
import os
from pathlib import Path
import re
import secrets
import socket
import subprocess
import tempfile
import time
from urllib.parse import urlencode, urlsplit
from zipfile import ZipFile


def extract_release(archive: Path, app: Path) -> tuple[str, bytes]:
    with archive.open("rb") as stream:
        digest = hashlib.file_digest(stream, "sha256").hexdigest()
    expected = archive.with_suffix(".zip.sha256").read_text(encoding="ascii").split()[0]
    assert digest == expected, "Release checksum mismatch"

    with ZipFile(archive) as package:
        allowed = {".htaccess", "index.php", "core", "blocks", "themes", "plugins", "public", "docs", "README.md", "CHANGELOG.md", "SECURITY.md", "VERSION"}
        for name in package.namelist():
            parts = name.rstrip("/").split("/")
            assert parts[0] in allowed and not set(parts).intersection({"", ".", ".."}) and "\\" not in name
        commit = package.comment
        package.extractall(app)
    version = (app / "VERSION").read_text().strip()
    assert archive.stem == "structura-cms-" + version and re.fullmatch(rb"[0-9a-f]{40,64}", commit)
    return version, commit


def http_client(base_url: str):
    url = urlsplit(base_url)
    if url.scheme != "http" or url.hostname not in {"127.0.0.1", "localhost"} or url.query or url.fragment:
        raise ValueError("Deployment checks require a disposable local HTTP endpoint.")
    cookie = ""
    csrf = ""

    def request(path="/index.php", form=None, backup_upload=None):
        nonlocal cookie, csrf
        connection = http.client.HTTPConnection(url.hostname, url.port, timeout=5)
        try:
            headers = {"Cookie": cookie} if cookie else {}
            body = None
            if form is not None:
                fields = {"csrf": csrf, **form}
                if backup_upload is None:
                    headers["Content-Type"] = "application/x-www-form-urlencoded"
                    body = urlencode(fields)
                else:
                    boundary = "structura-" + secrets.token_hex(16)
                    headers["Content-Type"] = "multipart/form-data; boundary=" + boundary
                    prefix = b"".join(
                        f'--{boundary}\r\nContent-Disposition: form-data; name="{key}"\r\n\r\n{value}\r\n'.encode()
                        for key, value in fields.items()
                    )
                    header = (f'--{boundary}\r\nContent-Disposition: form-data; name="backup"; filename="site.tar.gz"\r\n'
                              "Content-Type: application/gzip\r\n\r\n").encode()
                    body = prefix + header + backup_upload + f"\r\n--{boundary}--\r\n".encode()
            connection.request("GET" if form is None else "POST", url.path.rstrip("/") + path, body, headers)
            response = connection.getresponse()
            payload = response.read()
            if response.getheader("Set-Cookie"):
                cookie = response.getheader("Set-Cookie").split(";", 1)[0]
            token = re.search(rb'name="csrf" value="([^"]+)"', payload)
            if token:
                csrf = token.group(1).decode()
            return response.status, response.getheader("Location"), payload
        finally:
            connection.close()

    return request


@contextmanager
def serve(app: Path, storage: Path, php: str):
    with socket.socket() as reservation:
        reservation.bind(("127.0.0.1", 0))
        port = reservation.getsockname()[1]
    with (app.parent / (app.name + "-server.log")).open("wb") as log, subprocess.Popen(
        [php, "-S", f"127.0.0.1:{port}", "-t", str(app / "public")],
        cwd=app, env={**os.environ, "STRUCTURA_STORAGE": str(storage)}, stdout=log, stderr=log,
    ) as server:
        request = http_client(f"http://127.0.0.1:{port}")
        try:
            for _ in range(50):
                try:
                    request()
                    break
                except ConnectionRefusedError:
                    if server.poll() is not None:
                        raise RuntimeError("PHP server exited during startup")
                    time.sleep(0.05)
            else:
                raise RuntimeError("PHP server did not start")
            yield request
        finally:
            server.terminate()
            server.wait(timeout=5)


def install(request, password: str) -> None:
    status, _, setup = request("/")
    assert status == 200 and b"Set up Structura CMS" in setup
    assert request(form={"title": "Packaged site", "password": password})[0] == 303
    assert b"Welcome to your new site." in request()[2]


ADMIN = "/index.php?route=admin"
BACKUPS = "/index.php?route=backups"


def sign_in(request, password: str) -> None:
    assert request(ADMIN)[0] == 200
    assert request(ADMIN, {"action": "login", "username": "admin", "password": password})[0] == 303
    assert b"New page" in request(ADMIN)[2]


def smoke(archive: Path, php: str) -> None:
    with tempfile.TemporaryDirectory(prefix="structura-release-") as temporary:
        root = Path(temporary)
        app = root / "application"
        version, _ = extract_release(archive, app)
        with serve(app, root / "private", php) as request:
            check_site(request, version)


def check_site(request, expected_version: str | None = None) -> None:
    password = secrets.token_urlsafe(24)
    install(request, password)
    sign_in(request, password)
    if expected_version is not None:
        status, _, backups = request(BACKUPS)
        assert status == 200 and f"Structura CMS version {expected_version}".encode() in backups, (
            f"The Backups page did not report release {expected_version}."
        )
    for asset in ("layout-editor.js", "tiptap-editor.js", "style.css"):
        status, _, body = request("/assets/" + asset)
        assert status == 200 and body
    page = {"title": "Packaged draft", "slug": "package-test", "body": "Verified publication"}
    status, location, _ = request(ADMIN, {"action": "save", "version": "0", **page})
    assert status == 303 and location
    published = "/index.php?page=package-test"
    assert request(published)[0] == 404
    assert request("/" + location.removeprefix("./"), {"action": "publish", "version": "1", **page})[0] == 303
    assert b"Verified publication" in request(published)[2]
    for path in ("/storage/site.json", "/core/Store.php", "/core/maintenance.php", "/themes/default/setup.php", "/VERSION", "/.htaccess"):
        assert request(path)[0] in (403, 404), path
    status, _, backup = request("/index.php?route=backup-download")
    assert status == 200 and backup.startswith(b"\x1f\x8b")
    page_editor = "/" + location.removeprefix("./")
    assert request(page_editor, {"action": "publish", "version": "2", **page, "body": "Changed after backup"})[0] == 303
    assert b"Changed after backup" in request(published)[2]
    restore_form = {"action": "restore", "confirm": "yes"}
    assert request(BACKUPS, restore_form, b"Invalid backup")[0] == 422
    assert b"Changed after backup" in request(published)[2]
    status, restored_location, _ = request(BACKUPS, restore_form, backup)
    assert status == 303 and restored_location and "restored=yes" in restored_location
    restored_page = request(published)[2]
    assert b"Verified publication" in restored_page and b"Changed after backup" not in restored_page
    assert b"New page" in request(ADMIN)[2]

    assert request(form={"title": "Repeated setup", "password": password})[0] == 405
    assert b"Packaged site" in request()[2]


def check_upgrade(previous: Path, candidate: Path, php: str) -> None:
    with tempfile.TemporaryDirectory(prefix="structura-upgrade-") as temporary:
        root = Path(temporary)
        old_app = root / "previous"
        new_app = root / "candidate"
        storage = root / "private"
        old_version, old_commit = extract_release(previous, old_app)
        new_version, new_commit = extract_release(candidate, new_app)
        assert old_version != new_version and old_commit != new_commit, "Use different release versions and Git revisions"
        password = secrets.token_urlsafe(24)
        page = {"title": "Upgrade fixture", "slug": "upgrade-check", "body": "Before deployment"}
        page_url = "/index.php?page=upgrade-check"

        with serve(old_app, storage, php) as request:
            install(request, password)
            sign_in(request, password)
            status, location, _ = request(ADMIN, {"action": "publish", "version": "0", **page})
            assert status == 303 and location
            edit_url = "/" + location.removeprefix("./")
            status, _, backup = request("/index.php?route=backup-download")
            assert status == 200 and backup.startswith(b"\x1f\x8b")

        with serve(new_app, storage, php) as request:
            assert b"Before deployment" in request(page_url)[2]
            sign_in(request, password)
            assert request(edit_url, {"action": "publish", "version": "1", **page, "body": "After deployment"})[0] == 303
            assert b"After deployment" in request(page_url)[2]

        with serve(old_app, storage, php) as request:
            sign_in(request, password)
            assert request(BACKUPS, {"action": "restore", "confirm": "yes"}, backup)[0] == 303
            result = request(page_url)[2]
            assert b"Before deployment" in result and b"After deployment" not in result
            assert b"New page" in request(ADMIN)[2]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, nargs="?")
    parser.add_argument("--url", help="verify an extracted installation at a disposable local HTTP endpoint")
    parser.add_argument("--expected-version", help="require the running release to report this version when checking --url")
    parser.add_argument("--previous", type=Path, help="also verify deployment and rollback with a prior release ZIP")
    parser.add_argument("--php", default=os.environ.get("PHP_EXECUTABLE", "php"))
    args = parser.parse_args()
    if args.expected_version and not args.url:
        parser.error("--expected-version requires --url")
    if args.url:
        if args.archive or args.previous:
            parser.error("--url verifies an existing disposable deployment")
        check_site(http_client(args.url), args.expected_version)
        print("Deployment installation, publishing and recovery checks passed.")
    elif args.archive:
        smoke(args.archive, args.php)
        print("Release ZIP installation, publishing and recovery checks passed.")
    else:
        parser.error("provide a ZIP archive or --url")
    if args.previous:
        check_upgrade(args.previous, args.archive, args.php)
        print("Cross-release deployment and rollback checks passed.")
