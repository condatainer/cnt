#!/usr/bin/env python3
"""Check the rules of this site that `condatainer source lint` does not hold.

`source lint` checks the notation and the rules that hold for every source.
These are cnt's own:

- A recipe that has a #PH: header, and only such a recipe, is named <name>-template.
- A recipe or a helper has no scheduler directive (#SBATCH, #PBS, #BSUB).
- A recipe has a #DESC:. A helper without one is a warning.

Prints one `file: severity: message` line per problem and exits 1 on an error.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKIP_SUFFIXES = (".py", ".md")
SCHEDULER_DIRECTIVES = ("#SBATCH", "#PBS", "#BSUB")
HEADER_RE = re.compile(r"^#([A-Z][A-Z0-9_]*):")


def header_keys(lines: list[str]) -> set[str]:
    """The keys of the header block: it starts after the shebang and ends at the first line that is neither a header nor blank."""
    keys = set()
    for i, line in enumerate(lines):
        if i == 0 and line.startswith("#!"):
            continue
        if not line.strip():
            continue
        m = HEADER_RE.match(line)
        if not m:
            break
        keys.add(m.group(1))
    return keys


def check(path: Path, is_recipe: bool, problems: list[tuple[str, str, str]]) -> None:
    rel = path.relative_to(ROOT).as_posix()
    lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
    keys = header_keys(lines)

    for line in lines:
        if line.startswith(SCHEDULER_DIRECTIVES):
            problems.append((rel, "error", f"{line.split()[0]} is a scheduler directive; "
                             "state what it needs in #NCPU:, #MEM:, #TIME: and #GPU:"))
            break

    if "DESC" not in keys:
        if is_recipe:
            problems.append((rel, "error", "missing #DESC:"))
        else:
            problems.append((rel, "warning", "no #DESC:, so a search matches only the name"))

    if is_recipe:
        stem = rel.removeprefix("recipes/").removesuffix(".def")
        if ("PH" in keys) != stem.endswith("-template"):
            problems.append((rel, "error", "a template, and only a template, is named <name>-template"))


def main() -> int:
    problems: list[tuple[str, str, str]] = []
    recipes = helpers = 0
    for path in sorted((ROOT / "recipes").rglob("*")):
        if path.is_file() and path.suffix not in SKIP_SUFFIXES:
            check(path, True, problems)
            recipes += 1
    helper_dir = ROOT / "helpers"
    if helper_dir.is_dir():
        for path in sorted(helper_dir.iterdir()):
            if path.is_file() and path.suffix not in SKIP_SUFFIXES and not path.name.startswith("."):
                check(path, False, problems)
                helpers += 1

    for rel, severity, message in problems:
        print(f"{rel}: {severity}: {message}")
    errors = sum(1 for _, severity, _ in problems if severity == "error")
    print(f"\nChecked {recipes} recipes and {helpers} helpers: {errors} errors, {len(problems) - errors} warnings")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
