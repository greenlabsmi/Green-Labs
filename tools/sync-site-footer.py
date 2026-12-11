"""Sync the static Green Labs footer across the core pages."""

from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
DIRECTORIES = ("12-days-of-christmas", "about", "deals", "dutch-deli", "learn", "loyalty", "visit")
PAGES = [*(f"{route}/index.html" for route in DIRECTORIES), "privacy.html", "terms.html"]
FOOTER = re.compile(r"<!-- shared-footer:start -->.*?<!-- shared-footer:end -->", re.S)


def main():
    check = "--check" in sys.argv
    homepage = (ROOT / "index.html").read_text()
    source = FOOTER.search(homepage)
    if not source:
        raise SystemExit("Homepage footer markers are missing.")
    changed = []
    for page in PAGES:
        path = ROOT / page
        current = path.read_text()
        updated, count = FOOTER.subn(lambda _: source.group(), current)
        if count != 1:
            raise SystemExit(f"Expected one shared footer in {page}.")
        if updated != current:
            changed.append(page)
            if not check:
                path.write_text(updated)
    if check and changed:
        raise SystemExit("Footer differs from homepage on: " + ", ".join(changed))


if __name__ == "__main__":
    main()
