"""
Amemi CRM - fictional demo data.

Writes CSV files (data/*.csv, used for documentation and the Data Import Wizard)
and an anonymous Apex script (scripts/data/load-dummy-data.apex) that inserts the
same records with their relationships.

Every artist, album and song name below is invented for this project. Emails use
the reserved example.com domain, phone numbers are made up.
"""
import csv
import datetime as dt
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "data")
os.makedirs(DATA, exist_ok=True)
TODAY = dt.date(2026, 11, 22)
# Amounts below are written in thousands of Rupiah (IDR); RUPIAH turns them into full Rupiah.
RUPIAH = 1000


def d(days):
    return TODAY + dt.timedelta(days=days)


# name, type, genre, sub-genre, status, contract start (days from today), contract end, phone
ARTISTS = [
    ("Mirai Velvet", "Solo", "Pop", "Dream Pop", "Active", -400, 700, "081234560101"),
    ("Neko Lantern", "Band", "Indie", "Bedroom Pop", "Active", -380, 720, "081234560102"),
    ("Ashwick Bloom", "Band", "Rock", "Shoegaze", "Active", -520, 560, "081234560103"),
    ("Kirei Static", "Band", "Indie", "Shoegaze", "Active", -300, 760, "081234560104"),
    ("Yuzu Comet", "Solo", "Pop", "Alt Pop", "Active", -210, 880, "081234560105"),
    ("Ironveil", "Band", "Metal", "Metalcore", "Active", -460, 600, "081234560106"),
    ("Glasshour", "Band", "Rock", "Alternative Rock", "Active", -330, 740, "081234560107"),
    ("Mochi Satellite", "Solo", "Indie", "Bedroom Pop", "Active", -150, 930, "081234560108"),
    ("Cinder Orchard", "Band", "Metal", "Alternative Metal", "Inactive", -900, -30, "081234560109"),
    ("Lumi Kasa", "Solo", "Pop", "Dream Pop", "Active", -260, 820, "081234560110"),
    ("Plum Radio", "Band", "Indie", "Indie Pop", "Active", -190, 900, "081234560111"),
    ("Tidewire", "Band", "Rock", "Alternative Rock", "Inactive", -800, -60, "081234560112"),
]

# album, artist, status, release date (days from today)
ALBUMS = [
    ("Paper Moon Radio", "Mirai Velvet", "Released", -200),
    ("Lantern Hours", "Neko Lantern", "Released", -150),
    ("Slow Bloom", "Ashwick Bloom", "Released", -260),
    ("Pastel Interference", "Kirei Static", "Recording", 60),
    ("Citrus Orbit", "Yuzu Comet", "Released", -90),
    ("Iron Tides", "Ironveil", "Released", -300),
    ("Hourglass Weather", "Glasshour", "Recording", 75),
    ("Satellite Snacks", "Mochi Satellite", "Planned", 150),
    ("Umbrella Songs", "Lumi Kasa", "Released", -40),
    ("Late Night Frequencies", "Plum Radio", "Planned", 120),
]

# song, album, duration (min), streams, recording status
SONGS = [
    ("Silver Rain Letter", "Paper Moon Radio", 3.42, 1250000, "Released"),
    ("Moonlit Cassette", "Paper Moon Radio", 3.15, 980000, "Released"),
    ("Velvet Static", "Paper Moon Radio", 4.05, 640000, "Released"),
    ("Paper Planes at Dusk", "Lantern Hours", 3.28, 720000, "Released"),
    ("Bedroom Fireflies", "Lantern Hours", 2.95, 1530000, "Released"),
    ("Lantern Light Lullaby", "Lantern Hours", 3.60, 410000, "Released"),
    ("Petal Feedback", "Slow Bloom", 4.48, 530000, "Released"),
    ("Soft Bloom Haze", "Slow Bloom", 5.12, 390000, "Released"),
    ("Grey Garden Noise", "Slow Bloom", 4.20, 275000, "Released"),
    ("Candy Static", "Pastel Interference", 3.50, 0, "Recording"),
    ("Pastel Overdrive", "Pastel Interference", 3.95, 0, "Recording"),
    ("Blur Postcard", "Pastel Interference", 4.10, 0, "Draft"),
    ("Orange Gravity", "Citrus Orbit", 3.05, 2100000, "Released"),
    ("Comet Kiss", "Citrus Orbit", 2.88, 1780000, "Released"),
    ("Zest Signal", "Citrus Orbit", 3.22, 860000, "Released"),
    ("Rust Anthem", "Iron Tides", 4.35, 640000, "Released"),
    ("Steel Monsoon", "Iron Tides", 3.98, 510000, "Released"),
    ("Undertow Engine", "Iron Tides", 4.62, 330000, "Released"),
    ("Sand Clock Blues", "Hourglass Weather", 3.75, 0, "Recording"),
    ("Thunder in a Jar", "Hourglass Weather", 3.40, 0, "Recording"),
    ("Clearwater Riot", "Hourglass Weather", 4.00, 0, "Draft"),
    ("Rice Cake Orbit", "Satellite Snacks", 2.70, 0, "Draft"),
    ("Snack Time Stars", "Satellite Snacks", 2.85, 0, "Draft"),
    ("Umbrella Waltz", "Umbrella Songs", 3.33, 920000, "Released"),
    ("Puddle Mirrors", "Umbrella Songs", 3.08, 640000, "Released"),
    ("Kasa Under Neon", "Umbrella Songs", 3.55, 455000, "Released"),
    ("Drizzle Diary", "Umbrella Songs", 2.98, 380000, "Released"),
    ("Midnight Dial Tone", "Late Night Frequencies", 3.65, 0, "Draft"),
    ("Static Love Station", "Late Night Frequencies", 3.20, 0, "Draft"),
    ("Plum Sky FM", "Late Night Frequencies", 3.48, 0, "Draft"),
]

# ref, artist, studio date (days), start h, end h, session type, room, payment, owner, final status
# final status: Completed / Cancelled (historical, loaded with the bypass),
# Approved (submitted + approved through the approval process),
# Submitted (submitted, waiting in the Studio Managers queue), Pending (not submitted), Confirmed
BOOKINGS = [
    ("H1", "Ironveil", -75, 10, 14, "Recording", "Live Room", 2800, "sales", "Completed"),
    ("H2", "Ashwick Bloom", -68, 13, 16, "Recording", "Live Room", 2200, "studio", "Completed"),
    ("H3", "Mirai Velvet", -60, 9, 12, "Recording", "Vocal Booth", 1500, "sales", "Completed"),
    ("H4", "Neko Lantern", -52, 14, 17, "Mixing", "Control Room A", 1200, "studio", "Completed"),
    ("H5", "Yuzu Comet", -45, 10, 13, "Recording", "Vocal Booth", 1600, "sales", "Completed"),
    ("H6", "Glasshour", -33, 11, 15, "Recording", "Live Room", 2400, "sales", "Completed"),
    ("H7", "Kirei Static", -19, 13, 16, "Recording", "Live Room", 1900, "studio", "Completed"),
    ("H8", "Lumi Kasa", -12, 10, 12, "Mastering", "Control Room A", 650, "sales", "Completed"),
    ("H9", "Cinder Orchard", -40, 15, 18, "Recording", "Live Room", 2100, "sales", "Cancelled"),
    ("H10", "Tidewire", -8, 9, 11, "Mixing", "Control Room A", 900, "studio", "Cancelled"),
    ("H11", "Kirei Static", -5, 10, 13, "Mixing", "Control Room A", 1300, "sales", "Completed"),
    ("H12", "Glasshour", -3, 13, 17, "Recording", "Live Room", 2600, "studio", "Completed"),
    ("F1", "Kirei Static", 2, 10, 13, "Recording", "Live Room", 1950, "sales", "Approved"),
    ("F2", "Glasshour", 3, 9, 12, "Recording", "Live Room", 2300, "sales", "Approved"),
    ("F3", "Mochi Satellite", 4, 14, 16, "Recording", "Vocal Booth", 450, "studio", "Confirmed"),
    ("F4", "Plum Radio", 6, 10, 12, "Recording", "Vocal Booth", 480, "sales", "Submitted"),
    ("F5", "Yuzu Comet", 7, 13, 15, "Mixing", "Control Room A", 800, "sales", "Approved"),
    ("F6", "Mirai Velvet", 9, 10, 14, "Recording", "Live Room", 2500, "studio", "Submitted"),
    ("F7", "Neko Lantern", 9, 15, 17, "Mastering", "Control Room A", 600, "sales", "Pending"),
    ("F8", "Lumi Kasa", 12, 11, 13, "Recording", "Vocal Booth", 1100, "sales", "Approved"),
    ("F9", "Ironveil", 16, 10, 15, "Recording", "Live Room", 3200, "studio", "Submitted"),
    ("F10", "Ashwick Bloom", 20, 13, 16, "Mixing", "Control Room A", 1400, "sales", "Pending"),
    ("F11", "Kirei Static", 23, 10, 12, "Mastering", "Control Room A", 700, "studio", "Pending"),
    ("F12", "Glasshour", 27, 9, 13, "Mixing", "Control Room A", 1600, "sales", "Approved"),
    ("F13", "Plum Radio", 31, 10, 13, "Recording", "Live Room", 2050, "sales", "Pending"),
    ("F14", "Mochi Satellite", 36, 14, 16, "Recording", "Vocal Booth", 520, "studio", "Pending"),
]

# song, booking ref, session date (days), duration, status, producer, notes
SESSIONS = [
    ("Candy Static", "H7", -19, 3, "Completed", "studio", "Guitar layers tracked, vocals scratch only."),
    ("Pastel Overdrive", "H11", -5, 3, "Completed", "studio", "Mix v1 approved by the band."),
    ("Sand Clock Blues", "H6", -33, 4, "Completed", "studio", "Drums and bass recorded live."),
    ("Thunder in a Jar", "H12", -3, 4, "Completed", "studio", "Full band take, needs vocal comp."),
    ("Rust Anthem", "H1", -75, 4, "Completed", "studio", "Double-tracked rhythm guitars."),
    ("Petal Feedback", "H2", -68, 3, "Completed", "studio", "Reverb tails printed to stems."),
    ("Silver Rain Letter", "H3", -60, 3, "Completed", "studio", "Lead vocal comped from 6 takes."),
    ("Bedroom Fireflies", "H4", -52, 3, "Completed", "studio", "Final mix, bounce sent to label."),
    ("Orange Gravity", "H5", -45, 3, "Completed", "studio", "Hook vocal re-recorded."),
    ("Umbrella Waltz", "H8", -12, 2, "Completed", "studio", "Mastered for streaming at -14 LUFS."),
    ("Blur Postcard", "F1", 2, 3, "Scheduled", "studio", "Bring the fuzz pedal board."),
    ("Clearwater Riot", "F2", 3, 3, "Scheduled", "studio", ""),
    ("Rice Cake Orbit", "F3", 4, 2, "Scheduled", "studio", "First single demo."),
    ("Comet Kiss", "F5", 7, 2, "Scheduled", "studio", "Radio edit mix."),
    ("Drizzle Diary", "F8", 12, 2, "Scheduled", "studio", ""),
    ("Hourglass Weather", None, 0, 0, None, None, None),  # placeholder removed below
]
SESSIONS = [s for s in SESSIONS if s[4]]

# deal name, album, type, stage, budget
DEALS = [
    ("Paper Moon Radio Release", "Paper Moon Radio", "Album Production", "Released", 45000),
    ("Lantern Hours Vinyl Run", "Lantern Hours", "Album Production", "Released", 30000),
    ("Pastel Interference Production", "Pastel Interference", "Album Production", "Recording", 38000),
    ("Citrus Orbit x Neko Lantern Collab", "Citrus Orbit", "Collaboration", "Production", 12000),
    ("Iron Tides Deluxe", "Iron Tides", "EP Project", "Ready for Release", 15000),
    ("Hourglass Weather Production", "Hourglass Weather", "Album Production", "Recording", 42000),
    ("Satellite Snacks Debut Single", "Satellite Snacks", "Single Release", "Concept", 6000),
    ("Late Night Frequencies EP", "Late Night Frequencies", "EP Project", "Concept", 18000),
]

ALBUM_ARTIST = {a[0]: a[1] for a in ALBUMS}
ARTIST_GENRE = {a[0]: (a[2], a[3]) for a in ARTISTS}


def email(name):
    return name.lower().replace(" ", ".") + "@example.com"


def write_csv(name, header, rows):
    with open(os.path.join(DATA, name), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(header)
        w.writerows(rows)


write_csv("artists.csv",
          ["Artist Name", "Artist Type", "Genre", "Sub-Genre", "Status", "Email", "Phone",
           "Contract Start Date", "Contract End Date"],
          [[a[0], a[1], a[2], a[3], a[4], email(a[0]), a[7], d(a[5]).isoformat(), d(a[6]).isoformat()]
           for a in ARTISTS])
write_csv("albums.csv", ["Album Name", "Artist", "Status", "Release Date"],
          [[a[0], a[1], a[2], d(a[3]).isoformat()] for a in ALBUMS])
write_csv("songs.csv",
          ["Song Name", "Album", "Artist", "Genre", "Sub-Genre", "Duration", "Streams Count",
           "Listening Minutes", "Recording Status", "Release Date"],
          [[s[0], s[1], ALBUM_ARTIST[s[1]], *ARTIST_GENRE[ALBUM_ARTIST[s[1]]], s[2], s[3],
            int(s[3] * s[2]), s[4],
            next((d(a[3]).isoformat() for a in ALBUMS if a[0] == s[1] and a[2] == "Released"), "")]
           for s in SONGS])
write_csv("bookings.csv",
          ["Ref", "Artist", "Studio Date", "Start Time", "End Time", "Session Type", "Required Room",
           "Payment Amount", "Owner", "Final Status"],
          [[b[0], b[1], d(b[2]).isoformat(), f"{b[3]:02d}:00", f"{b[4]:02d}:00", b[5], b[6], b[7] * RUPIAH,
            {"sales": "Dion Pratama", "studio": "Hana Moriyama"}[b[8]], b[9]] for b in BOOKINGS])
write_csv("recording_sessions.csv",
          ["Song", "Booking Ref", "Session Date", "Duration (h)", "Status", "Producer", "Engineer Notes"],
          [[s[0], s[1], d(s[2]).isoformat(), s[3], s[4], "Hana Moriyama", s[6]] for s in SESSIONS])
write_csv("music_deals.csv", ["Deal Name", "Album", "Artist", "Type", "Stage", "Budget"],
          [[m[0], m[1], ALBUM_ARTIST[m[1]], m[2], m[3], m[4] * RUPIAH] for m in DEALS])


# ---------- Anonymous Apex ----------
def q(s):
    return "'" + str(s).replace("\\", "\\\\").replace("'", "\\'") + "'"


def date(days):
    x = d(days)
    return f"Date.newInstance({x.year}, {x.month}, {x.day})"


L = []
L.append("// Generated by scripts/data/generate_dummy_data.py - fictional demo data for Amemi CRM.")
L.append("Id salesId = [SELECT Id FROM User WHERE Username = 'dion.pratama@amemirecords.demo'].Id;")
L.append("Id studioId = [SELECT Id FROM User WHERE Username = 'hana.moriyama@amemirecords.demo'].Id;")
L.append("Map<String, Id> owners = new Map<String, Id>{ 'sales' => salesId, 'studio' => studioId };")
L.append("Map<String, Account> artists = new Map<String, Account>();")
for a in ARTISTS:
    L.append(f"artists.put({q(a[0])}, new Account(Name={q(a[0])}, Artist_Type__c={q(a[1])}, Genre__c={q(a[2])}, "
             f"Sub_Genre__c={q(a[3])}, Status__c={q(a[4])}, Email__c={q(email(a[0]))}, Phone={q(a[7])}, "
             f"Contract_Start_Date__c={date(a[5])}, Contract_End_Date__c={date(a[6])}));")
L.append("insert artists.values();")
L.append("Map<String, Album__c> albums = new Map<String, Album__c>();")
for a in ALBUMS:
    L.append(f"albums.put({q(a[0])}, new Album__c(Name={q(a[0])}, Artist__c=artists.get({q(a[1])}).Id, "
             f"Status__c={q(a[2])}, Release_Date__c={date(a[3])}));")
L.append("insert albums.values();")
L.append("Map<String, Song__c> songs = new Map<String, Song__c>();")
for s in SONGS:
    artist = ALBUM_ARTIST[s[1]]
    g, sg = ARTIST_GENRE[artist]
    rel = next((date(a[3]) for a in ALBUMS if a[0] == s[1] and a[2] == "Released"), "null")
    L.append(f"songs.put({q(s[0])}, new Song__c(Name={q(s[0])}, Album__c=albums.get({q(s[1])}).Id, "
             f"Artist__c=artists.get({q(artist)}).Id, Producer__c=studioId, Genre__c={q(g)}, Sub_Genre__c={q(sg)}, "
             f"Duration__c={s[2]}, Streams_Count__c={s[3]}, Listening_Minutes__c={int(s[3] * s[2])}, "
             f"Recording_Status__c={q(s[4])}, Release_Date__c={rel}));")
L.append("insert songs.values();")
L.append("Map<String, Booking__c> bookings = new Map<String, Booking__c>();")
for b in BOOKINGS:
    status = b[9] if b[9] in ("Completed", "Cancelled") else "Pending"
    L.append(f"bookings.put({q(b[0])}, new Booking__c(Artist__c=artists.get({q(b[1])}).Id, Studio_Date__c={date(b[2])}, "
             f"Start_Time__c=Time.newInstance({b[3]}, 0, 0, 0), End_Time__c=Time.newInstance({b[4]}, 0, 0, 0), "
             f"Session_Type__c={q(b[5])}, Required_Room__c={q(b[6])}, Payment_Amount__c={b[7] * RUPIAH}, "
             f"Booking_Status__c={q(status)}, OwnerId=owners.get({q(b[8])})));")
L.append("insert bookings.values();")
# approvals
L.append("List<Approval.ProcessSubmitRequest> submits = new List<Approval.ProcessSubmitRequest>();")
for b in BOOKINGS:
    if b[9] in ("Approved", "Submitted", "Confirmed"):
        L.append(f"{{ Approval.ProcessSubmitRequest r = new Approval.ProcessSubmitRequest(); "
                 f"r.setObjectId(bookings.get({q(b[0])}).Id); r.setSubmitterId(owners.get({q(b[8])})); "
                 f"r.setComments('Studio slot request for ' + {q(b[1])}); submits.add(r); }}")
L.append("List<Approval.ProcessResult> submitted = Approval.process(submits);")
approve_refs = [b[0] for b in BOOKINGS if b[9] in ("Approved", "Confirmed")]
L.append("Set<Id> toApprove = new Set<Id>();")
for ref in approve_refs:
    L.append(f"toApprove.add(bookings.get({q(ref)}).Id);")
L.append("List<Approval.ProcessWorkitemRequest> approvals = new List<Approval.ProcessWorkitemRequest>();")
L.append("for (ProcessInstanceWorkitem wi : [SELECT Id, ProcessInstance.TargetObjectId FROM ProcessInstanceWorkitem "
         "WHERE ProcessInstance.TargetObjectId IN :toApprove]) { Approval.ProcessWorkitemRequest w = new Approval.ProcessWorkitemRequest(); "
         "w.setWorkitemId(wi.Id); w.setAction('Approve'); w.setComments('Room is free, approved.'); approvals.add(w); }")
L.append("Approval.process(approvals);")
confirmed = [b[0] for b in BOOKINGS if b[9] == "Confirmed"]
for ref in confirmed:
    L.append(f"update new Booking__c(Id=bookings.get({q(ref)}).Id, Booking_Status__c='Confirmed');")
# sessions
L.append("List<Recording_Session__c> sessions = new List<Recording_Session__c>();")
for s in SESSIONS:
    notes = f", Engineer_Notes__c={q(s[6])}" if s[6] else ""
    L.append(f"sessions.add(new Recording_Session__c(Song__c=songs.get({q(s[0])}).Id, Booking__c=bookings.get({q(s[1])}).Id, "
             f"Session_Date__c={date(s[2])}, Session_Duration__c={s[3]}, Session_Status__c={q(s[4])}, "
             f"Producer__c=owners.get({q(s[5])}){notes}));")
L.append("insert sessions;")
L.append("List<Music_Deal__c> deals = new List<Music_Deal__c>();")
for m in DEALS:
    L.append(f"deals.add(new Music_Deal__c(Name={q(m[0])}, Album__c=albums.get({q(m[1])}).Id, "
             f"Artist__c=artists.get({q(ALBUM_ARTIST[m[1]])}).Id, Type__c={q(m[2])}, Stage__c={q(m[3])}, Budget__c={m[4] * RUPIAH}));")
L.append("insert deals;")
L.append("System.debug('AMEMI DATA LOADED: ' + artists.size() + ' artists, ' + albums.size() + ' albums, ' + songs.size() + "
         "' songs, ' + bookings.size() + ' bookings, ' + sessions.size() + ' sessions, ' + deals.size() + ' deals');")

# Execute Anonymous has a size limit, so the load is split into 3 scripts.
HEAD = L[:4]
REQUERY = [
    "Map<String, Account> artists = new Map<String, Account>();",
    "for (Account a : [SELECT Id, Name FROM Account WHERE Email__c LIKE '%@example.com']) { artists.put(a.Name, a); }",
    "Map<String, Album__c> albums = new Map<String, Album__c>();",
    "for (Album__c a : [SELECT Id, Name FROM Album__c]) { albums.put(a.Name, a); }",
    "Map<String, Song__c> songs = new Map<String, Song__c>();",
    "for (Song__c x : [SELECT Id, Name FROM Song__c]) { songs.put(x.Name, x); }",
]
body = L[4:]
i_book = next(i for i, x in enumerate(body) if x.startswith("Map<String, Booking__c> bookings"))
i_sess = next(i for i, x in enumerate(body) if x.startswith("List<Recording_Session__c> sessions"))
part1 = HEAD + body[:i_book] + ["System.debug('AMEMI PART 1 OK: ' + artists.size() + ' artists, ' + albums.size() + ' albums, ' + songs.size() + ' songs');"]
part2 = HEAD + REQUERY + body[i_book:i_sess] + ["System.debug('AMEMI PART 2 OK: ' + bookings.size() + ' bookings');"]
part3 = HEAD + REQUERY + [
    "Map<String, Booking__c> bookings = new Map<String, Booking__c>();",
] + [
    f"bookings.put({q(b[0])}, [SELECT Id FROM Booking__c WHERE Artist__r.Name = {q(b[1])} AND Studio_Date__c = :{date(b[2])} AND Required_Room__c = {q(b[6])} LIMIT 1][0]);"
    for b in BOOKINGS if b[0] in {x[1] for x in SESSIONS}
] + body[i_sess:-1] + ["System.debug('AMEMI PART 3 OK: ' + sessions.size() + ' sessions, ' + deals.size() + ' deals');"]
for n, part in enumerate((part1, part2, part3), start=1):
    with open(os.path.join(os.path.dirname(__file__), f"load-dummy-data-{n}.apex"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(part) + "\n")
print("artists", len(ARTISTS), "albums", len(ALBUMS), "songs", len(SONGS), "bookings", len(BOOKINGS),
      "sessions", len(SESSIONS), "deals", len(DEALS))
