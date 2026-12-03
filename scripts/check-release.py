"""Install and exercise a packaged Structura CMS release in clean temporary storage."""

import argparse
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
from urllib.parse import urlencode
from zipfile import ZipFile


def smoke(archive: Path, php: str) -> None:
    with archive.open("rb") as stream:
        digest = hashlib.file_digest(stream, "sha256").hexdigest()
    expected = archive.with_suffix(".zip.sha256").read_text(encoding="ascii").split()[0]
    assert digest == expected, "Release checksum mismatch"

    with tempfile.TemporaryDirectory(prefix="structura-release-") as temporary:
        root = Path(temporary)
        app = root / "application"
        storage = root / "private"
        with ZipFile(archive) as package:
            allowed = {"core", "blocks", "themes", "plugins", "public", "docs", "README.md", "CHANGELOG.md", "SECURITY.md", "VERSION"}
            for name in package.namelist():
                parts = name.rstrip("/").split("/")
                assert parts[0] in allowed and not set(parts).intersection({"", ".", ".."}) and "\\" not in name
            package.extractall(app)
        assert (app / "VERSION").read_text().strip() in archive.stem
        with socket.socket() as reservation:
            reservation.bind(("127.0.0.1", 0))
            port = reservation.getsockname()[1]
        with (root / "server.log").open("wb") as log, subprocess.Popen(
            [php, "-S", f"127.0.0.1:{port}", "-t", str(app / "public")],
            cwd=app, env={**os.environ, "STRUCTURA_STORAGE": str(storage)}, stdout=log, stderr=log,
        ) as server:
            cookie = ""
            csrf = ""

            def request(path="/index.php", form=None, backup_upload=None):
                nonlocal cookie, csrf
                connection = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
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
                    connection.request("GET" if form is None else "POST", path, body, headers)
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

            try:
                for _ in range(50):
                    try:
                        status, _, setup = request()
                        break
                    except ConnectionRefusedError:
                        if server.poll() is not None:
                            raise RuntimeError("PHP server exited during startup")
                        time.sleep(0.05)
                else:
                    raise RuntimeError("PHP server did not start")
                assert status == 200 and b"Set up Structura CMS" in setup
                password = secrets.token_urlsafe(24)
                assert request(form={"title": "Packaged site", "password": password})[0] == 303
                assert b"Welcome to your new site." in request()[2]
                admin = "/index.php?route=admin"
                assert request(admin, {"action": "login", "username": "admin", "password": password})[0] == 303
                assert b"New page" in request(admin)[2]
                for asset in ("layout-editor.js", "tiptap-editor.js", "style.css"):
                    status, _, body = request("/assets/" + asset)
                    assert status == 200 and body
                page = {"title": "Packaged draft", "slug": "package-test", "body": "Verified publication"}
                status, location, _ = request(admin, {"action": "save", "version": "0", **page})
                assert status == 303 and location
                published = "/index.php?page=package-test"
                assert request(published)[0] == 404
                assert request("/" + location.removeprefix("./"), {"action": "publish", "version": "1", **page})[0] == 303
                assert b"Verified publication" in request(published)[2]
                assert request("/storage/site.json")[0] == request("/core/Store.php")[0] == 404
                status, _, backup = request("/index.php?route=backup-download")
                assert status == 200 and backup.startswith(b"\x1f\x8b")
                page_editor = "/" + location.removeprefix("./")
                assert request(page_editor, {"action": "publish", "version": "2", **page, "body": "Changed after backup"})[0] == 303
                assert b"Changed after backup" in request(published)[2]
                backups = "/index.php?route=backups"
                restore_form = {"action": "restore", "confirm": "yes"}
                assert request(backups, restore_form, b"Invalid backup")[0] == 422
                assert b"Changed after backup" in request(published)[2]
                status, restored_location, _ = request(backups, restore_form, backup)
                assert status == 303 and restored_location and "restored=yes" in restored_location
                restored_page = request(published)[2]
                assert b"Verified publication" in restored_page and b"Changed after backup" not in restored_page
                assert b"New page" in request(admin)[2]

                assert request(form={"title": "Repeated setup", "password": password})[0] == 405
                assert b"Packaged site" in request()[2]
            finally:
                server.terminate()
                server.wait(timeout=5)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--php", default=os.environ.get("PHP_EXECUTABLE", "php"))
    args = parser.parse_args()
    smoke(args.archive, args.php)
    print("Release ZIP installation, publishing and recovery checks passed.")
