"""Make the blog review sheet for Madan: author roles to fill in, and the suggested tags to check.

Usage: python scripts/blog-review-sheet.py
Reads scripts/blog-posts.json and the raw posts in ../TLRI-private/wp/raw/.
Writes ../TLRI-private/TLRI-Blog-Review.xlsx (outside the public repository).
"""
import json
import re
import html
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
PRIVATE = ROOT.parent / "TLRI-private"
RAW = PRIVATE / "wp" / "raw"
REPORT = PRIVATE / "wp" / "import-report.json"
OUT = PRIVATE / "TLRI-Blog-Review.xlsx"
SITE = "https://tlri-site.github.io"

posts = json.loads((ROOT / "scripts" / "blog-posts.json").read_text(encoding="utf-8"))
site = json.loads((ROOT / "src" / "data" / "site.json").read_text(encoding="utf-8"))
report = {r["row"]: r for r in json.loads(REPORT.read_text(encoding="utf-8"))}

NOTES = {
    20: "Spelling: this sheet uses 'Subhasini N'. Row 50 is signed 'Subhashini.N'. Please confirm the correct spelling.",
    24: "Title restored to 'Growth Mindset in Math & Life' (the '&' was lost on WordPress).",
    42: "Please check the author. The old blog index says 'Subhashini M', but the post itself is signed 'Ms. Subhashini.N, Language Enhancement Expert', the same sign-off as rows 20 and 50.",
    43: "Title shown in full; the old address stays cut off ('...transformati') so shared links keep working.",
    47: "Written by a group of Grade 5 students (PYP Exhibition). Its 23 images were saved on the author's computer, not online, so none could be copied. Please send them if you have them.",
    50: "Uses the corrected copy of this post (old row 51, which has working images). Row 51's address now forwards here. Spelling: signed 'Subhashini.N'; see row 20.",
}


def plain(s: str) -> str:
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def sign_off(content: str) -> str:
    """The author's sign-off near the end of the post, if there is one."""
    tail = plain(content)[-600:]
    for pattern in (r"(?:blog\s*by|written\s*by|authored\s*by)", r"by"):
        matches = list(re.finditer(pattern + r"\s*[,:\-–—]?\s*.{3,220}$", tail, re.I))
        if matches:
            # The last "Blog by" in the post is the sign-off.
            return tail[matches[-1].start():].strip()
    return ""


wb = Workbook()
ws = wb.active
ws.title = "Posts"
headers = [
    ("Row", 6), ("Title", 46), ("New address", 44), ("Author", 24), ("Author role (please fill)", 34),
    ("Sign-off found in the post", 50), ("Audience", 20), ("Curriculum", 20), ("Theme", 24),
    ("Images", 9), ("Images needing a description", 14), ("Notes", 60),
]
ws.append([h for h, _ in headers])
head_fill = PatternFill("solid", fgColor="113A50")
fill_me = PatternFill("solid", fgColor="FDF4EE")
thin = Side(style="thin", color="E6E0D6")
for i, (_, w) in enumerate(headers, start=1):
    c = ws.cell(row=1, column=i)
    c.font = Font(bold=True, color="FFFFFF")
    c.fill = head_fill
    c.alignment = Alignment(wrap_text=True, vertical="center")
    ws.column_dimensions[get_column_letter(i)].width = w
ws.row_dimensions[1].height = 34

for p in posts:
    slug = p.get("source") or p["address"].strip("/").split("/")[-1]
    raw = json.loads((RAW / f"{slug}.json").read_text(encoding="utf-8"))
    r = report.get(p["row"], {})
    title = p.get("title") or plain(raw["title"])
    ws.append([
        p["row"], title, SITE + p["address"], p["author"], p.get("authorRole", ""),
        sign_off(raw["content"]), ", ".join(p["audience"]), ", ".join(p["curriculum"]), ", ".join(p["theme"]),
        r.get("images", 0), r.get("altFallback", 0), NOTES.get(p["row"], ""),
    ])
    row = ws.max_row
    ws.cell(row=row, column=3).hyperlink = SITE + p["address"]
    ws.cell(row=row, column=3).font = Font(color="1A4D69", underline="single")
    ws.cell(row=row, column=5).fill = fill_me
    for c in range(1, len(headers) + 1):
        cell = ws.cell(row=row, column=c)
        cell.alignment = Alignment(wrap_text=True, vertical="top")
        cell.border = Border(top=thin, bottom=thin, left=thin, right=thin)

ws.freeze_panes = "C2"
ws.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{ws.max_row}"

# Second sheet: how to fill it in, and the allowed values.
how = wb.create_sheet("How to fill")
lines = [
    ("How to use this sheet", True),
    ("1. Author role: type the role exactly as it should appear under the author's name. Leave it empty if you do not want a role shown.", False),
    ("2. 'Sign-off found in the post' is the author's own sign-off at the end of the post. It may help with the role.", False),
    ("3. Audience, Curriculum and Theme are my suggestions. Change any of them, using only the values below, separated by commas.", False),
    ("4. 'Images needing a description': these images have a general description for now. A short description of each helps visitors who use screen readers.", False),
    ("5. Send the sheet back and the changes will be applied to the site with a script.", False),
    ("", False),
    ("Audience", True), ("educators, parents, students", False),
    ("", False),
    ("Curriculum", True), (", ".join(c["tag"] for c in site["curricula"]) + "   (General = For Every Educator)", False),
    ("", False),
    ("Theme", True), (", ".join(site["themes"]), False),
]
how.column_dimensions["A"].width = 120
for text, bold in lines:
    how.append([text])
    how.cell(row=how.max_row, column=1).font = Font(bold=bold, size=12 if bold else 11)
    how.cell(row=how.max_row, column=1).alignment = Alignment(wrap_text=True)

wb.save(OUT)
print(f"Wrote {OUT} with {len(posts)} posts.")
