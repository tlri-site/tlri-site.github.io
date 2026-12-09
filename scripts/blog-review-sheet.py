"""Make the blog authors sheet for Madan: name of the blog, author, date of publishing, role of the author.

Roles that are known (from the TLRI team list or the author's own sign-off) are filled in.
The rest are left blank for Madan to fill; the filled sheet is then applied with
scripts/apply-author-roles.py.

Usage: python scripts/blog-review-sheet.py
Writes ../TLRI-private/TLRI-Blog-Authors.xlsx (outside the public repository).
"""
import json
from datetime import date
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT.parent / "TLRI-private" / "TLRI-Blog-Authors.xlsx"

posts = json.loads((ROOT / "scripts" / "blog-posts.json").read_text(encoding="utf-8"))
titles = {}
for md in (ROOT / "src" / "content" / "blog").glob("*.md"):
    for line in md.read_text(encoding="utf-8").splitlines()[1:]:
        if line.startswith("title: "):
            titles[md.name] = json.loads(line[len("title: "):])
            break


def post_title(p):
    y, m, d, slug = p["address"].strip("/").split("/")
    return p.get("title") or titles.get(f"{y}-{m}-{d}-{slug}.md", slug)


wb = Workbook()
ws = wb.active
ws.title = "Blog authors"
headers = [("Name of the blog", 70), ("Author", 28), ("Date of publishing", 18), ("Role of the author", 60)]
ws.append([h for h, _ in headers])
thin = Side(style="thin", color="E6E0D6")
for i, (_, width) in enumerate(headers, start=1):
    cell = ws.cell(row=1, column=i)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = PatternFill("solid", fgColor="113A50")
    cell.alignment = Alignment(vertical="center")
    ws.column_dimensions[cell.column_letter].width = width
ws.row_dimensions[1].height = 24

blank = PatternFill("solid", fgColor="FDF4EE")
for p in sorted(posts, key=lambda p: p["address"]):
    y, m, d, _ = p["address"].strip("/").split("/")
    ws.append([post_title(p), p["author"], date(int(y), int(m), int(d)), p.get("authorRole", "")])
    row = ws.max_row
    ws.cell(row=row, column=3).number_format = "d mmm yyyy"
    if not p.get("authorRole"):
        ws.cell(row=row, column=4).fill = blank
    for c in range(1, 5):
        ws.cell(row=row, column=c).alignment = Alignment(wrap_text=True, vertical="top")
        ws.cell(row=row, column=c).border = Border(top=thin, bottom=thin, left=thin, right=thin)

ws.freeze_panes = "A2"
ws.auto_filter.ref = f"A1:D{ws.max_row}"
wb.save(OUT)
print(f"Wrote {OUT}: {len(posts)} posts, {sum(1 for p in posts if not p.get('authorRole'))} roles left blank.")
