"""Build a deployment ZIP from a committed Structura CMS revision."""

import argparse
import hashlib
import re
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
RELEASE_PATHS = (
    "core", "blocks", "themes", "plugins", "public",
    ".htaccess", "index.php", "README.md", "CHANGELOG.md", "SECURITY.md",
    "docs/deployment.md", "docs/theme-api.md", "docs/plugin-api.md", "docs/block-api.md",
)
REQUIRED = (
    ".htaccess", "index.php", "public/index.php", "public/assets/layout-editor.js",
    "public/assets/tiptap-editor.js", "themes/default/setup.php", "docs/deployment.md",
)


def build(version: str, revision: str) -> Path:
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:-beta\.[0-9]+)?", version):
        raise ValueError("Use a numeric release version or a version such as 0.1.0-beta.1.")
    commit = subprocess.check_output(
        ["git", "rev-parse", "--verify", "--end-of-options", revision + "^{commit}"], cwd=ROOT, text=True
    ).strip()
    output = ROOT / "dist"
    output.mkdir(exist_ok=True)
    target = output / f"structura-cms-{version}.zip"
    with tempfile.TemporaryDirectory(dir=output) as work:
        archive = Path(work) / target.name
        subprocess.run(
            ["git", "archive", "--format=zip", f"--output={archive}", commit, "--", *RELEASE_PATHS],
            cwd=ROOT, check=True,
        )
        with ZipFile(archive, "a") as zip_file:
            if not set(REQUIRED).issubset(zip_file.namelist()):
                raise ValueError("The release is missing application files or compiled assets.")
            for entry in zip_file.infolist():
                parts = entry.filename.rstrip("/").split("/")
                if entry.filename != ".htaccess" and any(part.startswith(".") or part.lower() in {"tests", "fixtures", "node_modules", "__pycache__", "storage"} for part in parts):
                    raise ValueError(f"Release contains a development or private path: {entry.filename}")
                if entry.filename.lower().endswith((".env", ".local.php", ".pem", ".key", ".log")):
                    raise ValueError(f"Release contains a machine-specific file: {entry.filename}")
                if (entry.external_attr >> 16) & 0o170000 == 0o120000:
                    raise ValueError(f"Release contains a symbolic link: {entry.filename}")
            if zip_file.testzip() is not None:
                raise ValueError("The release ZIP did not pass its integrity check.")
            zip_file.writestr(ZipInfo("VERSION"), f"{version}\n")
        archive.replace(target)
    with target.open("rb") as stream:
        digest = hashlib.file_digest(stream, "sha256").hexdigest()
    target.with_suffix(".zip.sha256").write_text(f"{digest}  {target.name}\n", encoding="ascii")
    return target


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("version")
    parser.add_argument("--revision", default="HEAD")
    args = parser.parse_args()
    print(build(args.version, args.revision))
