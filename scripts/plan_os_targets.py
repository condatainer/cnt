#!/usr/bin/env python3
"""Print the overlays build-os.yml checks for a push, one name or pattern per line.

The environment names the push:

    BEFORE, AFTER  the commits it moved between

A changed plain recipe is its name. A changed template is a pattern over all
its values, such as `ubuntu24/r/*`: `registry missing` says which of them are
missing, so the script does not read what changed inside the file. A template's
name is the `target_template` of its entry in index/recipes.json, found by path.

Exits 1, printing nothing, when the push cannot be compared, such as a new
branch or a force push, or when a changed recipe has no entry in the index yet.
The workflow then checks every recipe.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

INDEX = Path(__file__).resolve().parents[1] / "index" / "recipes.json"


def git(*args: str) -> str:
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def main() -> int:
    before, after = os.environ["BEFORE"], os.environ["AFTER"]
    if set(before) == {"0"}:
        return 1
    try:
        paths = git("diff", "--name-only", "--diff-filter=AMR", before, after, "--", "recipes/*.def").split()
        entries = {e["path"]: (name, e) for name, e in json.loads(INDEX.read_text())["recipes"].items()}
    except (subprocess.CalledProcessError, OSError, ValueError, KeyError):
        return 1

    names = set()
    for path in paths:
        if path not in entries:
            return 1
        name, entry = entries[path]
        target = entry.get("target_template") or ""
        names.add(re.sub(r"\{\{[^}]*\}\}", "*", target) if "{{" in target else name)
    print("\n".join(sorted(names)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
