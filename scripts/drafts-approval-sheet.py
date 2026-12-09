"""Put the drafts (image descriptions, "In short" summaries, Work With Us FAQ) into one workbook for approval.

Usage: python scripts/drafts-approval-sheet.py
Reads drafts/*.json (never published). Writes ../TLRI-private/TLRI-Drafts-For-Approval.xlsx.
After review, run: python scripts/apply-approved-drafts.py
"""
import io
import json
from pathlib import Path

from openpyxl import Workbook
from openpyxl.drawing.image import Image as XLImage
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DRAFTS = ROOT / "drafts"
OUT = ROOT.parent / "TLRI-private" / "TLRI-Drafts-For-Approval.xlsx"

images = {}
for f in sorted(DRAFTS.glob("image-descriptions-*.json")):
    images.update(json.loads(f.read_text(encoding="utf-8")))
in_short = json.loads((DRAFTS / "blog-in-short.json").read_text(encoding="utf-8"))
faq = json.loads((DRAFTS / "work-with-us-faq.json").read_text(encoding="utf-8"))

titles = {}
for md in (ROOT / "src" / "content" / "blog").glob("*.md"):
    meta = {}
    for line in md.read_text(encoding="utf-8").splitlines()[1:]:
        if line == "---":
            break
        if line.startswith(("title: ", "slug: ")):
            k, v = line.split(": ", 1)
            meta[k] = json.loads(v)
    titles[meta["slug"]] = meta["title"]

thin = Side(style="thin", color="E6E0D6")
head_fill = PatternFill("solid", fgColor="113A50")
edit_fill = PatternFill("solid", fgColor="FDF4EE")


def sheet(wb, name, headers, first=False):
    ws = wb.active if first else wb.create_sheet()
    ws.title = name
    ws.append([h for h, _ in headers])
    for i, (_, width) in enumerate(headers, start=1):
        c = ws.cell(row=1, column=i)
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = head_fill
        c.alignment = Alignment(wrap_text=True, vertical="center")
        ws.column_dimensions[c.column_letter].width = width
    ws.row_dimensions[1].height = 30
    ws.freeze_panes = "A2"
    dv = DataValidation(type="list", formula1='"Yes,No"', allow_blank=True)
    ws.add_data_validation(dv)
    return ws, dv


def style_row(ws, row, ncols, approve_col, edit_col):
    for c in range(1, ncols + 1):
        cell = ws.cell(row=row, column=c)
        cell.alignment = Alignment(wrap_text=True, vertical="top")
        cell.border = Border(top=thin, bottom=thin, left=thin, right=thin)
    ws.cell(row=row, column=approve_col).value = "Yes"
    ws.cell(row=row, column=edit_col).fill = edit_fill


wb = Workbook()

# 1. How to use
how = wb.active
how.title = "How to use"
how.column_dimensions["A"].width = 120
for text, bold in [
    ("Drafts for approval", True),
    ("Nothing in this workbook is on the website yet.", False),
    ("Each row says Yes in the 'Approve?' column. Change it to No for anything that should not be used.", False),
    ("To change the wording, type your version in the 'Your version' column. Your version is used instead of the draft.", False),
    ("Image descriptions are read aloud by screen readers and help search engines. Keep them short and say what the picture shows.", False),
    ("When you are done, save the file and tell Claude. Only rows marked Yes are published.", False),
]:
    how.append([text])
    how.cell(row=how.max_row, column=1).font = Font(bold=bold, size=13 if bold else 11)
    how.cell(row=how.max_row, column=1).alignment = Alignment(wrap_text=True)

# 2. Image descriptions, with a thumbnail of each picture
ws, dv = sheet(wb, "Image descriptions", [("Picture", 22), ("Blog", 40), ("Image file", 34), ("Draft description", 60), ("Approve?", 11), ("Your version", 50)])
for path, text in sorted(images.items()):
    slug = path.split("/")[3]
    ws.append([None, titles.get(slug, slug), path, text, None, None])
    r = ws.max_row
    style_row(ws, r, 6, 5, 6)
    dv.add(ws.cell(row=r, column=5))
    file = ROOT / "public" / path.lstrip("/")
    if file.exists():
        im = Image.open(file).convert("RGB")
        im.thumbnail((150, 100))
        buf = io.BytesIO()
        im.save(buf, format="PNG")
        buf.seek(0)
        xl = XLImage(buf)
        ws.add_image(xl, f"A{r}")
        ws.row_dimensions[r].height = max(78, im.height * 0.78)

# 3. In short
ws, dv = sheet(wb, "In short", [("Blog", 45), ("Draft 'In short' (2 or 3 sentences)", 80), ("Approve?", 11), ("Your version", 60), ("Slug (do not change)", 30)])
for slug, text in sorted(in_short.items(), key=lambda kv: titles.get(kv[0], kv[0])):
    ws.append([titles.get(slug, slug), text, None, None, slug])
    r = ws.max_row
    style_row(ws, r, 5, 3, 4)
    dv.add(ws.cell(row=r, column=3))
    ws.row_dimensions[r].height = 75

# 4. FAQ
ws, dv = sheet(wb, "Work With Us FAQ", [("Question", 45), ("Draft answer", 80), ("Approve?", 11), ("Your version of the answer", 60)])
for item in faq:
    ws.append([item["q"], item["a"], None, None])
    r = ws.max_row
    style_row(ws, r, 4, 3, 4)
    dv.add(ws.cell(row=r, column=3))
    ws.row_dimensions[r].height = 60

wb.save(OUT)
print(f"Wrote {OUT}: {len(images)} image descriptions, {len(in_short)} summaries, {len(faq)} FAQ items.")
