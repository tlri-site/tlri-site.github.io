"""Put the draft five-point summaries for webinars into a workbook for approval.

Usage: python scripts/webinar-points-sheet.py
Reads drafts/webinar-key-points-*.json (never published).
Writes ../TLRI-private/TLRI-Webinar-Key-Points-For-Approval.xlsx.
After review: python scripts/apply-webinar-points.py, then node scripts/import-webinars.mjs and build.
"""
import json
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT.parent / "TLRI-private" / "TLRI-Webinar-Key-Points-For-Approval.xlsx"
SITE = "https://tlri-site.github.io"

drafts = {}
for f in sorted((ROOT / "drafts").glob("webinar-key-points-*.json")):
    drafts.update(json.loads(f.read_text(encoding="utf-8")))

videos = {}
for md in (ROOT / "src" / "content" / "webinars").glob("*.md"):
    meta = {}
    for line in md.read_text(encoding="utf-8").splitlines()[1:]:
        if line == "---":
            break
        if ": " in line:
            k, v = line.split(": ", 1)
            meta[k] = v
    yid = json.loads(meta["youtubeId"])
    videos[yid] = {"title": json.loads(meta["title"]), "url": f"{SITE}/webinars/{md.stem}/", "date": meta["date"]}

wb = Workbook()
ws = wb.active
ws.title = "Webinar key points"
headers = [("Webinar", 42), ("Page", 30), ("Draft key points (one per line)", 80), ("Approve?", 11), ("Your version (one point per line)", 60), ("YouTube id (do not change)", 16)]
ws.append([h for h, _ in headers])
for i, (_, w) in enumerate(headers, start=1):
    c = ws.cell(row=1, column=i)
    c.font = Font(bold=True, color="FFFFFF")
    c.fill = PatternFill("solid", fgColor="113A50")
    c.alignment = Alignment(wrap_text=True, vertical="center")
    ws.column_dimensions[c.column_letter].width = w
ws.freeze_panes = "A2"
dv = DataValidation(type="list", formula1='"Yes,No"', allow_blank=True)
ws.add_data_validation(dv)
thin = Side(style="thin", color="E6E0D6")

for yid, v in sorted(videos.items(), key=lambda kv: kv[1]["date"], reverse=True):
    points = drafts.get(yid)
    note = "\n".join(f"• {p}" for p in points) if points else "No draft: this video has no English captions."
    ws.append([v["title"], v["url"], note, "Yes" if points else "No", None, yid])
    r = ws.max_row
    ws.cell(row=r, column=2).hyperlink = v["url"]
    ws.cell(row=r, column=2).font = Font(color="1A4D69", underline="single")
    ws.cell(row=r, column=5).fill = PatternFill("solid", fgColor="FDF4EE")
    dv.add(ws.cell(row=r, column=4))
    for c in range(1, 7):
        ws.cell(row=r, column=c).alignment = Alignment(wrap_text=True, vertical="top")
        ws.cell(row=r, column=c).border = Border(top=thin, bottom=thin, left=thin, right=thin)
    ws.row_dimensions[r].height = 120 if points else 30

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 110
for text in [
    "Five key points for each webinar, drafted from the video's own captions. Nothing here is on the website yet.",
    "Each row says Yes in 'Approve?'. Change it to No for anything that should not be used.",
    "To change the wording, type your version in 'Your version', one point per line (up to five lines).",
    "Save the file and tell Claude. Only rows marked Yes are published.",
]:
    how.append([text])
    how.cell(row=how.max_row, column=1).alignment = Alignment(wrap_text=True)

wb.save(OUT)
print(f"Wrote {OUT}: {sum(1 for y in videos if y in drafts)} drafts, {sum(1 for y in videos if y not in drafts)} without captions.")
