"""Publish only the drafts Madan approved in TLRI-Drafts-For-Approval.xlsx.

Usage: python scripts/apply-approved-drafts.py [path-to-xlsx]
Writes:
  scripts/blog-image-descriptions.json   used by scripts/import-blog.mjs
  scripts/blog-in-short.json             used by scripts/import-blog.mjs
  src/data/faq-work-with-us.json         shown on /work-with-us/
Then run: node scripts/import-blog.mjs, and build.
A row is used when 'Approve?' is Yes. 'Your version', when filled, replaces the draft.
"""
import json
import sys
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parent.parent
book = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "TLRI-private" / "TLRI-Drafts-For-Approval.xlsx"
wb = load_workbook(book)


def approved(value):
    return str(value or "").strip().lower() in ("yes", "y")


def text(draft, mine):
    return (str(mine).strip() if mine and str(mine).strip() else str(draft or "").strip())


# Author portraits: Madan clears the description, and the author's name is used instead.
posts = json.loads((ROOT / "scripts" / "blog-posts.json").read_text(encoding="utf-8"))
author_of = {p["address"].strip("/").split("/")[-1]: p["author"] for p in posts}
AUTHOR_PORTRAITS = {"/images/blog/you-are-your-only-competition/05.webp"}  # same portrait as another cleared row

images, summaries, faq = {}, {}, []
portraits = 0
portrait_paths = []
for row in wb["Image descriptions"].iter_rows(min_row=2, values_only=True):
    _pic, _blog, path, draft, ok, mine = (list(row) + [None] * 6)[:6]
    if not path or not approved(ok):
        continue
    value = text(draft, mine)
    if not value or path in AUTHOR_PORTRAITS:
        value = author_of.get(path.split("/")[3], "")
        portraits += 1
        portrait_paths.append(path)
    if value:
        images[path] = value
for row in wb["In short"].iter_rows(min_row=2, values_only=True):
    _blog, draft, ok, mine, slug = (list(row) + [None] * 5)[:5]
    if slug and approved(ok):
        summaries[slug] = text(draft, mine)
for row in wb["Work With Us FAQ"].iter_rows(min_row=2, values_only=True):
    q, draft, ok, mine = (list(row) + [None] * 4)[:4]
    if q and approved(ok):
        faq.append({"q": str(q).strip(), "a": text(draft, mine)})


def write(path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


write(ROOT / "scripts" / "blog-image-descriptions.json", images)
write(ROOT / "scripts" / "blog-in-short.json", summaries)
# Author portraits are shown small beside the author name, not inside the post.
write(ROOT / "scripts" / "blog-author-portraits.json", sorted(portrait_paths))
write(ROOT / "src" / "data" / "faq-work-with-us.json", faq)
print(f"Approved: {len(images)} image descriptions ({portraits} author portraits named), {len(summaries)} summaries, {len(faq)} FAQ items.")
print("Next: node scripts/import-blog.mjs, then build.")
