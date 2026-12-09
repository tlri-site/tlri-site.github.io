"""Publish only the webinar key points Madan approved.

Usage: python scripts/apply-webinar-points.py [path-to-xlsx]
Writes scripts/webinar-key-points.json ({ youtubeId: [up to five points] }).
Then run: node scripts/import-webinars.mjs, and build.
"""
import json
import re
import sys
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parent.parent
book = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "TLRI-private" / "TLRI-Webinar-Key-Points-For-Approval.xlsx"


def lines(text):
    out = []
    for line in str(text or "").splitlines():
        line = re.sub(r"^\s*[•\-\*\d.)]+\s*", "", line).strip()
        if line:
            out.append(line)
    return out[:5]


approved = {}
for row in load_workbook(book)["Webinar key points"].iter_rows(min_row=2, values_only=True):
    _title, _page, draft, ok, mine, yid = (list(row) + [None] * 6)[:6]
    no_draft = str(draft or "").startswith("No draft")
    if not yid:
        continue
    # Rows with no draft start as "No"; points Madan typed there are used anyway.
    if str(ok or "").strip().lower() not in ("yes", "y") and not (no_draft and lines(mine)):
        continue
    points = lines(mine) or lines(draft)
    if points and not str(draft or "").startswith("No draft"):
        approved[str(yid)] = points
    elif lines(mine):
        approved[str(yid)] = lines(mine)

(ROOT / "scripts" / "webinar-key-points.json").write_text(json.dumps(approved, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"Approved key points for {len(approved)} webinars. Next: node scripts/import-webinars.mjs, then build.")
