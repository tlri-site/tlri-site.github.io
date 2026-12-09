"""Apply the author roles Madan filled in the sheet back to the site.

Usage: python scripts/apply-author-roles.py [path-to-xlsx]
Default sheet: ../TLRI-private/TLRI-Blog-Authors.xlsx
Updates scripts/blog-posts.json. Then run `node scripts/import-blog.mjs` and build.
Matching is by the name of the blog (column A). Author names (column B) are applied too,
so a corrected spelling in the sheet reaches the site.
"""
import json
import sys
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parent.parent
sheet = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "TLRI-private" / "TLRI-Blog-Authors.xlsx"
posts_file = ROOT / "scripts" / "blog-posts.json"
posts = json.loads(posts_file.read_text(encoding="utf-8"))

titles = {}
for md in (ROOT / "src" / "content" / "blog").glob("*.md"):
    for line in md.read_text(encoding="utf-8").splitlines()[1:]:
        if line.startswith("title: "):
            titles[md.name] = json.loads(line[len("title: "):])
            break


def title_of(p):
    y, m, d, slug = p["address"].strip("/").split("/")
    return p.get("title") or titles.get(f"{y}-{m}-{d}-{slug}.md", "")


by_title = {title_of(p).strip(): p for p in posts}
changed, unmatched = 0, []
for row in load_workbook(sheet).active.iter_rows(min_row=2, values_only=True):
    name, author, _date, role = (list(row) + [None] * 4)[:4]
    if not name:
        continue
    p = by_title.get(str(name).strip())
    if not p:
        unmatched.append(str(name))
        continue
    role = (role or "").strip()
    author = (author or "").strip()
    if role != p.get("authorRole", "") or (author and author != p["author"]):
        p["authorRole"] = role
        if author:
            p["author"] = author
        changed += 1

posts_file.write_text(json.dumps(posts, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"Updated {changed} posts.")
if unmatched:
    print("Not matched (title changed in the sheet?):", *unmatched, sep="\n  ")
