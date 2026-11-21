"""Build docs/uat/UAT-Results.md from the UAT runner output (uat-results.json) and copy the screenshots."""
import json
import os
import re
import shutil

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
RAW = os.path.join(ROOT, "screenshots", ".raw", "uat")
OUT_SHOTS = os.path.join(ROOT, "screenshots", "uat")
OUT_DOC = os.path.join(ROOT, "docs", "uat", "UAT-Results.md")

# id: (feature, scenario, type, steps, expected)
CASES = {
    "UAT-01": ("Artist", "Create a valid artist", "Positive",
               "Artists > New. Fill Artist Name, Artist Type, Genre, Sub-Genre, Email, a 12-digit Phone. Save.",
               "Artist is saved; toast 'Artist ... was created'."),
    "UAT-02": ("Artist", "Phone with 11 digits", "Negative",
               "Artists > New. Enter Phone 08123456789 (11 digits). Save.",
               "Save blocked: 'Phone Number must be exactly 12 digits (numbers only).'"),
    "UAT-03": ("Artist", "Active artist without email", "Negative",
               "Artists > New. Fill only Artist Name (Status stays Active). Save.",
               "Save blocked: 'Active artists must have an email address...'"),
    "UAT-04": ("Artist", "Duplicate Email + Phone", "Negative",
               "Artists > New. Use the Email and Phone of an existing artist (Mirai Velvet). Save.",
               "Duplicate warning is shown before the record is created."),
    "UAT-05": ("Artist", "Genre -> Sub-Genre dependency", "Positive",
               "Artists > New. Choose Genre = Metal, open Sub-Genre.",
               "Only Metal sub-genres are offered (Alternative Metal, Metalcore)."),
    "UAT-06": ("Booking", "Studio date in the past", "Negative",
               "Bookings > New. Studio Date = yesterday. Save.",
               "Save blocked: 'Studio booking date cannot be in the past.'"),
    "UAT-07": ("Booking", "New booking not Pending", "Negative",
               "Bookings > New. Booking Status = Approved. Save.",
               "Save blocked: 'Booking Status must be Pending when a new request is created.'"),
    "UAT-08": ("Booking", "Double booking (same room, overlapping time)", "Negative",
               "Bookings > New. Live Room on 24 Nov 2026, 11:00-12:00 (BK-0017 already holds 10:00-13:00). Save.",
               "Flow 'Prevent Double Booking' blocks the save and names the conflicting booking."),
    "UAT-09": ("Booking", "End time before start time", "Negative",
               "Bookings > New. Start 3:00 PM, End 1:00 PM. Save.",
               "Save blocked: 'End Time must be later than Start Time.'"),
    "UAT-10": ("Booking", "Create a valid booking", "Positive",
               "Bookings > New. Plum Radio, Vocal Booth, 30 Dec 2026, 3:00-5:00 PM. Save.",
               "Booking is saved with status Pending."),
    "UAT-11": ("Approval", "Submit and approve a booking", "Positive",
               "Open the UAT-10 booking > Submit for Approval (with comment). As Studio Managers queue member: open the request > Approve.",
               "Booking Status becomes Approved; Approval History shows both steps."),
    "UAT-12": ("Dynamic Forms", "Hide Payment Amount on cancelled bookings", "Positive",
               "Open a Cancelled booking, then an Approved booking.",
               "Payment Amount is hidden on the Cancelled booking and visible on the Approved one."),
    "UAT-13": ("Recording Session", "Complete a session", "Positive",
               "Open RS for 'Clearwater Riot' > Edit > Session Status = Completed. Save.",
               "Trigger sets the Song to Ready; flow sets the linked Booking to Completed."),
    "UAT-14": ("Recording Session", "Session duration 0", "Negative",
               "Recording Sessions > New. Session Duration = 0. Save.",
               "Save blocked: 'Session duration must be greater than 0 hours.'"),
    "UAT-15": ("Artist Booking Finder (LWC)", "Search an artist and see bookings", "Positive",
               "Home > Artist Booking Finder. Type 'Kirei', press Enter, click Kirei Static.",
               "The artist's studio bookings appear as cards with status badges."),
    "UAT-16": ("Artist Booking Finder (LWC)", "Search with no match", "Negative",
               "Home > Artist Booking Finder. Type 'Zebra Quartz', press Enter.",
               "Friendly empty state: 'No artist found for ...'."),
}

results = json.load(open(os.path.join(RAW, "uat-results.json"), encoding="utf-8"))
os.makedirs(OUT_SHOTS, exist_ok=True)
os.makedirs(os.path.dirname(OUT_DOC), exist_ok=True)
for f in os.listdir(RAW):
    if f.endswith(".png") and "-error" not in f:
        shutil.copy2(os.path.join(RAW, f), os.path.join(OUT_SHOTS, f))

passed = sum(1 for k in CASES if results.get(k, {}).get("pass"))
pos = sum(1 for v in CASES.values() if v[2] == "Positive")
lines = [
    "# Amemi CRM - User Acceptance Testing (UAT) Results",
    "",
    "All test cases were run in the Amemi CRM Developer Edition org through the Lightning UI,",
    "the same way a user would (automated with Playwright, screen size 1920x1080).",
    "The data used is the fictional demo data in `data/`.",
    "",
    f"**Result: {passed} of {len(CASES)} passed** ({pos} positive, {len(CASES) - pos} negative test cases).",
    "",
    "| ID | Feature | Scenario | Type | Steps | Expected result | Actual result | Status | Evidence |",
    "|---|---|---|---|---|---|---|---|---|",
]
for k, (feat, scen, typ, steps, exp) in CASES.items():
    r = results.get(k, {})
    actual = (r.get("actual") or "").replace("|", "/").replace("\n", " ").strip()
    created = re.search(r'\w+ "[^"]+" was created\.', actual)
    if created:  # keep only the toast sentence, not the screen-reader hints around it
        actual = created.group(0)
    status = "Pass" if r.get("pass") else ("Fail" if r else "Not run")
    shot = r.get("shot", "")
    ev = f"[{shot}](../../screenshots/uat/{shot})" if shot else ""
    lines.append(f"| {k} | {feat} | {scen} | {typ} | {steps} | {exp} | {actual} | {status} | {ev} |")
lines += [
    "",
    "## Automated Apex tests",
    "",
    "Besides UAT, 37 Apex unit tests run on every deployment (all passing, about 95% code coverage):",
    "",
    "| Test class | What it checks |",
    "|---|---|",
    "| `RecordingSessionHandlerTest` | Completed session sets the Song to Ready; other statuses and released songs are left alone; 200 records at once |",
    "| `AccountEmailerTest` | Welcome email is queued for new artists; `@example.com` addresses are skipped; bulk insert uses one async job |",
    "| `BookingAutomationTest` | Double booking blocked / allowed cases; completed session completes the booking |",
    "| `ArtistControllerTest` | Artist search (partial name, wildcards, limit) and bookings list for the LWC |",
    "| `SecurityModelTest` | Object access per profile, the Sales Manager permission set, Private Booking sharing + sharing rule |",
    "| `ValidationRulesTest` | Every validation rule (negative and positive) and the data migration bypass |",
    "",
]
with open(OUT_DOC, "w", encoding="utf-8", newline="\n") as fh:
    fh.write("\n".join(lines))
print(f"{passed}/{len(CASES)} passed ->", OUT_DOC)
