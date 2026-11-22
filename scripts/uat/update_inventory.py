"""Fill the New file / Status columns of docs/_internal/screenshot-inventory.md and copy the shots to screenshots/doc."""
import os
import re
import shutil

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
INV = os.path.join(ROOT, "docs", "_internal", "screenshot-inventory.md")
RAW = os.path.join(ROOT, "screenshots", ".raw", "doc")
OUT = os.path.join(ROOT, "screenshots", "doc")
os.makedirs(OUT, exist_ok=True)

# Items that reuse evidence captured elsewhere (UAT runner / Data Import Wizard run).
REUSE = {
    50: "screenshots/uat/UAT-13a-session.png",
    51: "screenshots/uat/UAT-13.png",
    80: "screenshots/uat/UAT-15.png",
    106: "screenshots/data-import-wizard/wizard-05-file-and-matching.png",
    107: "screenshots/data-import-wizard/wizard-08-field-mapping-done.png",
    108: "screenshots/data-import-wizard/wizard-09-review.png",
    109: "screenshots/data-import-wizard/wizard-11-bulk-jobs.png",
    110: "screenshots/data-import-wizard/wizard-12-songs-added.png",
}
# Items Cindy captured herself (gitignored originals; personal email/username blurred where shown).
MANUAL_RAW = os.path.join(ROOT, "screenshots", ".raw", "manual")
MANUAL_FILES = {
    2: "doc-002-signup-blur.png",
    3: "doc-003-activation-email-blur.png",
    52: "doc-052-bk0022.png",
    76: "doc-076-auth-success-browser.png",
    77: "doc-077-deploy-output.png",
    105: "doc-105-welcome-inbox.png",
}
# Items only Cindy can capture (her inbox, signup page, VS Code).
MANUAL = {2: "signup form", 3: "activation email", 52: "notification email in inbox",
          76: "VS Code authorize org", 77: "VS Code deploy success", 105: "welcome email in inbox"}
SKIP = {1: "cover image (not a screenshot)"}

lines = open(INV, encoding="utf-8").read().splitlines()
done = manual = todo = 0
out = []
for line in lines:
    m = re.match(r"^\|\s*(\d{3})\s*\|", line)
    if not m:
        out.append(line)
        continue
    no = int(m.group(1))
    cells = line.split("|")
    # cells: ['', No, Phase, Milestone, Context, Old file, New file, Status, '']
    raw = os.path.join(RAW, f"doc-{no:03d}.png")
    if no in REUSE and os.path.exists(os.path.join(ROOT, REUSE[no])):
        new, status = REUSE[no], "✅"
    elif no in MANUAL_FILES and os.path.exists(os.path.join(MANUAL_RAW, MANUAL_FILES[no])):
        shutil.copy2(os.path.join(MANUAL_RAW, MANUAL_FILES[no]), os.path.join(OUT, f"doc-{no:03d}.png"))
        new, status = f"screenshots/doc/doc-{no:03d}.png", "✅"
    elif os.path.exists(raw):
        shutil.copy2(raw, os.path.join(OUT, f"doc-{no:03d}.png"))
        new, status = f"screenshots/doc/doc-{no:03d}.png", "✅"
    elif no in MANUAL:
        new, status = f"(Cindy) {MANUAL[no]}", "👤"
    elif no in SKIP:
        new, status = SKIP[no], "➖"
    else:
        new, status = "", "⬜"
    cells[6] = f" {new} "
    cells[7] = f" {status} "
    out.append("|".join(cells))
    done += status == "✅"
    manual += status == "👤"
    todo += status == "⬜"
open(INV, "w", encoding="utf-8", newline="\n").write("\n".join(out) + "\n")
print(f"done {done}, Cindy {manual}, still to do {todo}")
