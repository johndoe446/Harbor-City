#!/usr/bin/env python3
"""Reassemble the exact original UE5 geometry archive from GitHub-safe parts."""
from pathlib import Path
import hashlib
import os
import tempfile
root = Path(__file__).resolve().parent
target = root / "ue5/Content/HarborData/Meshes.hcb"
parts = [target.with_name(f"{target.name}.part-{i:02d}") for i in range(4)]
expected_size = 14519753
expected_sha = "b5525b80aa6e8f9fe22540a7a32ce1e8131abc98"
def git_hash(path):
    data = hashlib.sha1()
    data.update(f"blob {path.stat().st_size}\0".encode())
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            data.update(chunk)
    return data.hexdigest()
if target.is_file() and target.stat().st_size == expected_size and git_hash(target) == expected_sha:
    print("Meshes.hcb already verified")
else:
    if target.exists():
        raise SystemExit("Existing Meshes.hcb differs; move it aside before restoring.")
    fd, name = tempfile.mkstemp(prefix=".Meshes.", dir=target.parent)
    tmp = Path(name)
    try:
        with os.fdopen(fd, "wb") as out:
            for part in parts:
                with part.open("rb") as source:
                    for chunk in iter(lambda: source.read(1024 * 1024), b""):
                        out.write(chunk)
        if tmp.stat().st_size != expected_size or git_hash(tmp) != expected_sha:
            raise SystemExit("Geometry archive failed integrity check")
        os.replace(tmp, target)
        print("Restored and verified", target)
    finally:
        tmp.unlink(missing_ok=True)
