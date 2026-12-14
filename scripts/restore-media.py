"""Restore the catalog media from the published v1.0.1 APK without overwriting files."""
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
apk = Path(sys.argv[1])
with apk.open("rb") as stream:
    digest = hashlib.file_digest(stream, "sha256").hexdigest()
if digest != "34050da09f061d931135e56a9234ba843cc5d1db24e4a02e3bbb9c68538b5fcf":
    raise SystemExit("Expected the original Kara-Okeyyy v1.0.1 APK.")
with zipfile.ZipFile(apk) as archive:
    html = archive.read("assets/public/index.html")
    songs = json.loads(re.search(rb'id="songData">([\s\S]*?)</script>', html)[1])
    for name in ["sky-stage.webm"] + [song["audioSrc"] for song in songs]:
        target = (root / name).resolve()
        if not target.is_relative_to(root):
            raise ValueError(name)
        if not target.exists():
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("xb") as out:
                out.write(archive.read("assets/public/" + name))
            print(name)
