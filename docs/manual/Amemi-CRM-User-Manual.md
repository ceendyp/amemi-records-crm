# Amemi CRM: Part I. User Manual

**Music Label Management System on the Salesforce Platform**

| | |
|---|---|
| Creator | Cindy Amelia Putri |
| Type of work | Computer program (Program Komputer) |
| Platform | Salesforce Platform, Lightning Experience |
| Version | 1.0, November 2026 |
| Source code | `amemi-records-crm` (Salesforce DX project) |

> **Note.** Amemi Records and all artists, songs, users and figures shown in this manual are fictional demo data.
> The screenshots come from a Salesforce Developer Edition org set to Indonesian locale, so dates appear as
> dd/mm/yyyy, times in 24-hour format and amounts in Rupiah.

---

## Ringkasan Program (Bahasa Indonesia)

**Amemi CRM** adalah program komputer berbasis platform Salesforce untuk mengelola operasional sebuah label musik
independen. Program ini menyatukan data artis, album, lagu, pemesanan studio rekaman (booking), sesi rekaman, dan
kontrak produksi musik dalam satu aplikasi, menggantikan pencatatan manual lewat grup chat dan spreadsheet.

Masalah utama yang diselesaikan program ini adalah jadwal studio yang bentrok. Sebelum ada Amemi CRM, dua artis bisa
mendapat ruangan studio yang sama pada jam yang bertumpuk karena jadwal dicek secara manual. Amemi CRM memeriksa
setiap booking baru secara otomatis, menolak booking yang bentrok, dan menyebutkan booking mana yang menjadi
penyebabnya.

Fitur utama program ini adalah sebagai berikut:

1. Pengelolaan data artis, album, lagu, dan kontrak produksi, dengan validasi data (nomor telepon 12 digit, email wajib untuk artis aktif) dan peringatan data ganda.
2. Pemesanan studio dengan pencegahan jadwal bentrok otomatis (Flow *Prevent Double Booking*).
3. Proses persetujuan (approval) booking oleh Studio Manager, lengkap dengan notifikasi email dan riwayat persetujuan.
4. Sesi rekaman yang, ketika selesai, otomatis mengubah status lagu menjadi *Ready* dan status booking menjadi *Completed* (Apex trigger dan Flow).
5. Komponen *Artist Booking Finder* (Lightning Web Component) di halaman Home untuk mencari artis dan melihat jadwal studionya.
6. Email sambutan otomatis untuk artis baru (Apex asinkron).
7. Laporan dan dashboard pendapatan studio, pemakaian ruangan, genre, dan status artis.
8. Keamanan berbasis peran (role hierarchy, profile, permission set, sharing rule) untuk CEO, Studio Manager, Sales Manager, dan A&R Manager.

Program ini dibangun dengan Salesforce Platform: objek dan field kustom, validation rule, Flow, approval process,
Apex (trigger, class, dan test class), Lightning Web Component, Lightning App, laporan, dan dashboard. Seluruh kode
dan konfigurasi disimpan sebagai metadata dalam proyek Salesforce DX, sehingga aplikasi dapat dipasang ulang ke org
Salesforce mana pun dengan Salesforce CLI. Program diuji dengan 39 unit test Apex (cakupan kode sekitar 95%) dan 16
skenario User Acceptance Testing yang seluruhnya lulus.

Dokumen ini terdiri atas dua bagian. **Bagian I (User Manual)** menjelaskan cara menggunakan program untuk setiap
peran pengguna, disertai tangkapan layar. **Bagian II (Source Code)** memuat kode program: Apex, Lightning Web
Component, Flow, dan metadata utama. Manual ditulis dalam bahasa Inggris, sesuai bahasa antarmuka program.

---

## 1. Introduction

### 1.1 About Amemi CRM

Amemi CRM is a Salesforce application for Amemi Records, a small independent music label that signs artists, produces
their songs and albums, and runs a recording studio with three rooms: a Vocal Booth, a Live Room and Control Room A.
The application keeps artists, albums, songs, studio bookings, recording sessions and production deals in one place,
and it automates the steps that used to depend on chat messages and spreadsheets.

The core of the application is the studio booking process. A Sales Manager records each studio request as a booking,
the system blocks any booking that overlaps another one in the same room, and a Studio Manager approves or rejects
it. When the recording session is finished, the system updates the song and the booking by itself, and management
sees the result on a dashboard.

### 1.2 Users and Roles

Amemi CRM has four user roles. Each role sees the parts of the application its work needs.

| Role | Main tasks in Amemi CRM |
|---|---|
| CEO / Label Owner | Reads reports and the dashboard; can see all bookings; can approve bookings |
| Studio Manager | Approves or rejects bookings; manages recording sessions, albums and songs |
| Sales Manager | Creates studio bookings and submits them for approval; manages music deals |
| A&R Manager | Adds and maintains artists, albums and songs; reads bookings |

### 1.3 Main Features

The application covers six areas of work. **Artist management** stores each artist's type, genre, contract and
contact data, checks the data on save and warns about duplicates. **Catalogue management** holds albums, songs and
music deals, with streaming figures per song. **Studio booking** records room reservations, blocks double bookings and
routes each booking through an approval process. **Recording sessions** log the studio work on each song and update
the song and booking when they finish. **Reports and a dashboard** show booked revenue, room use, genres and the
roster. Finally, the **Artist Booking Finder** on the Home page finds an artist and lists their studio bookings in a
few keystrokes.

### 1.4 System Requirements

You need a Salesforce user account in the Amemi CRM org and a current web browser (Microsoft Edge, Google Chrome or
Mozilla Firefox) with Lightning Experience. Users run on the **Salesforce Platform** license with one of the custom
profiles Studio Manager, Sales Manager or A&R Manager; the administrator uses the System Administrator profile. To
install the application in a new org, the administrator also needs the Salesforce CLI (see Chapter 10).

### 1.5 Data Model at a Glance

The application stores its data in six objects. **Artist** is the standard Account object, renamed. **Album** holds
albums and **Song** holds songs; each song belongs to one album. **Booking** reserves a studio room, and **Recording
Session** records the work on one song and links back to its booking. **Music Deal** records a production deal for an
album.

![Amemi CRM data model](../ba/diagrams/erd.svg)

*Figure 1. Amemi CRM data model.*

---

## 2. Getting Started

### 2.1 Opening Amemi CRM

Log in to Salesforce with your username and password. If another app opens, click the **App Launcher** (the nine-dot
icon at the top left) and choose **Amemi CRM**. The navigation bar shows the tabs Home, Artists, Albums, Songs,
Bookings, Recording Sessions, Music Deals, Reports and Dashboards. Each tab opens a list of records, and the arrow
next to a tab shows your recent records of that type.

![Amemi CRM Home page](../../screenshots/.raw/manual-guide/doc-002.png)

*Figure 2. The Amemi CRM Home page with the navigation bar and the Artist Booking Finder.*

### 2.2 The Home Page

The Home page has three parts. At the top left sits the **Artist Booking Finder**. Below it you find your recent
records and your tasks for today, and on the right a short welcome text explains what each tab holds.

### 2.3 Finding an Artist's Bookings

Use the Artist Booking Finder when you need an artist's studio schedule fast, for example while the artist is on the
phone. Type at least two letters of the artist's name and press **Enter** or click **Find Artist**. The component
lists the matching artists. Click one, and their studio bookings appear as cards with the booking number, date,
time, room and a coloured status badge. Click a booking number to open the booking.

![Artist Booking Finder with results](../../screenshots/uat/UAT-15.png)

*Figure 3. Searching "Kirei" and opening the bookings of Kirei Static.*

When no artist matches, the component says so in plain words, so you can check the spelling and try again.

![Artist Booking Finder with no match](../../screenshots/uat/UAT-16.png)

*Figure 4. The message for a search with no match.*

---

## 3. Managing Artists

This chapter is for the **A&R Manager**, who creates and maintains artist records. Other roles can read artists.

### 3.1 Viewing Artists

Click the **Artists** tab to see the list of artists. The list shows each artist's name, phone and type; click a name
to open the artist.

![Artists list](../../screenshots/.raw/manual-guide/doc-003.png)

*Figure 5. The All Artists list view.*

An artist's page has two tabs. **Related** lists the artist's albums, songs, bookings and music deals, and shows a
banner when the system suspects a duplicate. **Details** shows the artist's data. The **Activity** panel on the right
holds tasks and events.

![Artist record](../../screenshots/.raw/manual-guide/doc-004.png)

*Figure 6. The artist Mirai Velvet with related albums, songs and bookings.*

### 3.2 Adding a New Artist

On the Artists tab, click **New**. Fill in the form and click **Save**.

![New Artist form](../../screenshots/.raw/manual-guide/doc-005.png)

*Figure 7. The New Artist form.*

| Field | What to enter |
|---|---|
| Artist Name | The name of the solo artist or band (required) |
| Artist Type | Solo or Band |
| Genre | Indie, Pop, Rock or Metal |
| Sub-Genre | A sub-genre of the chosen genre; the list changes with the genre |
| Status | Active or Inactive (new artists start as Active) |
| Email | Required for Active artists; the welcome email goes to this address |
| Phone | Exactly 12 digits, numbers only, for example 081234560199 |
| Contract Start Date / End Date | The contract period; the start date cannot be in the future |
| Description | A short artist bio |

The Sub-Genre list depends on the Genre you pick. For Metal, for example, the list offers only Alternative Metal and
Metalcore, which keeps the data consistent for reports.

![Dependent Sub-Genre list](../../screenshots/uat/UAT-05.png)

*Figure 8. With Genre = Metal, Sub-Genre offers only the Metal sub-genres.*

### 3.3 Messages When Saving an Artist

Amemi CRM checks artist data when you click Save. If something is wrong, the form stays open and a message at the
field tells you what to fix. A phone number with more or fewer than 12 digits shows *"Phone Number must be exactly 12
digits (numbers only)."*

![Phone number check](../../screenshots/uat/UAT-02.png)

*Figure 9. The phone number rule blocks an 11-digit number.*

An Active artist without an email shows *"Active artists must have an email address so the label can contact
them."* Either add the email or set the status to Inactive.

![Email check](../../screenshots/uat/UAT-03.png)

*Figure 10. The email rule for Active artists.*

When the email and phone match an existing artist, Amemi CRM shows a **duplicate warning** before saving. Open the
suggested record to check whether the artist already exists. If you are sure the new artist is different, you can
still save.

![Duplicate warning](../../screenshots/uat/UAT-04.png)

*Figure 11. The duplicate warning for a matching email and phone.*

### 3.4 Welcome Email

When you save a new artist with a real email address, Amemi CRM sends a welcome email to the artist in the
background, so you do not have to wait for it. The email greets the artist by name and introduces the label.
Addresses that end in `@example.com` (used for demo data) do not receive the email.

![Welcome email](../../screenshots/.raw/manual/doc-105-welcome-inbox.png)

*Figure 12. The welcome email as the artist receives it.*

---

## 4. Albums, Songs and Music Deals

### 4.1 Albums

To add an album, open the **Albums** tab and click **New**, or click **New** in the Albums list on the artist's page.
Enter the album name, the artist, the release date and the status (Planned, Recording or Released). The **Total
Tracks** field counts the album's songs by itself.

The album's **Related** tab lists its songs and its music deals. Click **New** in the Songs list to add a song that
belongs to this album.

![Album record](../../screenshots/.raw/manual-guide/doc-006.png)

*Figure 13. The album Pastel Interference with its five songs and one music deal.*

### 4.2 Songs

A song belongs to one album and names its performing artist and its producer. Its **Recording Status** follows the
production: Draft, Recording, Ready, Recorded and Released. The **Performance** section holds the streams count and
listening minutes, which staff enter or import from the streaming platforms' reports.

![Song record](../../screenshots/.raw/manual-guide/doc-007.png)

*Figure 14. The song Silver Rain Letter.*

### 4.3 Music Deals

A music deal records the production agreement behind an album. Open the **Music Deals** tab and click **New**, then
enter the deal name, the album, the artist, the type (Album Production, Single Release, Collaboration or EP Project),
the stage (Concept to Released) and the budget in Rupiah.

![Music deal record](../../screenshots/.raw/manual-guide/doc-012.png)

*Figure 15. A music deal for an album release.*

### 4.4 Importing Songs from a File

To add many songs at once, use the **Data Import Wizard** (Setup → Data Import Wizard → Launch Wizard). Choose
**Songs** under Custom objects, choose **Add new records**, select the album lookup to match by name, and upload a CSV
file. On the mapping page, check that each column in the file points to the right field, then click **Start Import**.

![Choosing the file and matching](../../screenshots/data-import-wizard/wizard-05-file-and-matching.png)

*Figure 16. Choosing the Songs object, the CSV file and how to match the album.*

![Field mapping](../../screenshots/data-import-wizard/wizard-08-field-mapping-done.png)

*Figure 17. Each CSV column mapped to a Song field.*

When the import finishes, the new songs appear on their albums.

![Imported songs](../../screenshots/data-import-wizard/wizard-12-songs-added.png)

*Figure 18. Glow Stick Prayer and Feedback Lullaby, imported from the file, on the album Pastel Interference.*

Write decimal numbers in the file the way the org's locale expects them. With the Indonesian locale, the wizard reads
"3.72" as 372, so write the duration as "3,72" (in quotes, because the comma also separates columns).

---

## 5. Booking the Studio

This chapter is for the **Sales Manager**, who records studio requests from artists.

### 5.1 Creating a Booking

Open the **Bookings** tab and click **New**. The booking number (BK-0001, BK-0002 and so on) is assigned when you
save.

![New Booking form](../../screenshots/.raw/manual-guide/doc-009.png)

*Figure 19. The New Booking form.*

| Field | What to enter |
|---|---|
| Artist | The artist who books the studio (required) |
| Booking Status | Leave it as **Pending**; the approval process changes it later |
| Studio Date | The date of the session; it cannot be in the past |
| Start Time / End Time | The time slot in 24-hour format; the end must be after the start |
| Session Type | Recording, Mixing or Mastering |
| Required Room | The room; the list shows only the rooms that fit the session type |
| Payment Amount | The price of the session in Rupiah |

**Duration (Hours)** fills itself from the start and end time once you save.

### 5.2 When the System Blocks a Booking

Amemi CRM checks each booking when you save it. The most important check prevents double bookings: if the same room
already has a booking on the same date at an overlapping time, the save stops and the message names the booking that
holds the room. Choose another time or another room and save again. Cancelled bookings do not count, so a slot that
an artist gave up is free again.

![Double booking blocked](../../screenshots/uat/UAT-08.png)

*Figure 20. The Live Room is already booked from 10.00 to 13.00 (BK-0013), so a booking from 11.00 to 12.00 is
blocked.*

Three other checks catch common mistakes. A studio date in the past shows *"Studio booking date cannot be in the
past."* An end time before the start time shows *"End Time must be later than Start Time."* A new booking with a
status other than Pending shows *"Booking Status must be 'Pending' when a new request is created."*

![Past date blocked](../../screenshots/uat/UAT-06.png)

*Figure 21. A booking for a past date is blocked.*

### 5.3 Submitting a Booking for Approval

A saved booking stays Pending until a Studio Manager approves it. Open the booking and click **Submit for Approval**,
add a short comment for the approver if you like, and click **Submit**. The booking now waits in the Studio Managers
queue, and its **Approval History** shows the submission.

![Submit for approval](../../screenshots/uat/UAT-11a-submit.png)

*Figure 22. Submitting a booking for approval with a comment.*

The booking page groups its fields into Booking Information, Schedule, Studio and Payment. On the right, related lists
show the booking's recording sessions, approval history and field history.

![Pending booking](../../screenshots/.raw/manual-guide/doc-010.png)

*Figure 23. A Pending booking with its approval history.*

---

## 6. Approving Bookings

This chapter is for the **Studio Manager**. The CEO can also approve, because both roles belong to the Studio
Managers queue.

### 6.1 Receiving a Request

When a Sales Manager submits a booking, each member of the Studio Managers queue receives an email with the booking
number, artist, date, time, session type, room, payment amount and the submitter's comment. The link in the email
opens the approval request.

![Approval email](../../screenshots/.raw/manual/doc-052-bk0022.png)

*Figure 24. The approval request email for BK-0022.*

### 6.2 Approving or Rejecting

The approval request page shows the booking details, so you can decide without opening the booking itself. Click
**Approve** to accept the booking or **Reject** to refuse it, and add a comment.

![Approval request](../../screenshots/uat/UAT-11b-request.png)

*Figure 25. The approval request with Approve and Reject buttons.*

Approval sets the booking status to **Approved**; rejection sets it to **Cancelled**. Either way, the booking owner
receives an email with the result, and the Approval History on the booking records who decided
and when.

![Approved booking](../../screenshots/uat/UAT-11.png)

*Figure 26. The booking after approval, with the full approval history.*

### 6.3 Cancelled Bookings Hide the Payment

On a cancelled booking, Amemi CRM hides the Payment Amount field, so money from cancelled sessions does not look
like income. The field appears again on bookings with any other status.

![Cancelled booking](../../screenshots/uat/UAT-12.png)

*Figure 27. A cancelled booking: the Payment section has no amount.*

---

## 7. Recording Sessions

This chapter is for the **Studio Manager**, who logs the studio work. A Sales Manager with the extra permission set
can also create, edit and delete sessions.

### 7.1 Creating a Session

Open the **Recording Sessions** tab and click **New**, or click **New** in the Recording Sessions list on a booking.
Enter the song, the booking, the producer, the session date, the duration in hours and the status (Scheduled, In
Progress, Completed or Cancelled). Use **Engineer Notes** for anything the next session should know, such as
microphone settings or takes to keep. The duration must be more than zero hours.

![Recording session](../../screenshots/.raw/manual-guide/doc-011.png)

*Figure 28. A scheduled recording session linked to its song and booking.*

### 7.2 Completing a Session

When the work is done, edit the session and set **Session Status** to **Completed**. Amemi CRM then updates two
other records for you. The song moves to **Ready** if it was still Draft or Recording, and the booking moves to
**Completed** unless it was cancelled.

![Completing a session](../../screenshots/uat/UAT-13a-session.png)

*Figure 29. Session RS-0012 set to Completed.*

![Song set to Ready](../../screenshots/uat/UAT-13.png)

*Figure 30. The song Clearwater Riot is now Ready.*

![Booking set to Completed](../../screenshots/uat/UAT-13b-booking.png)

*Figure 31. The linked booking BK-0014 is now Completed.*

---

## 8. Reports and Dashboard

This chapter is for the **CEO / Label Owner** and the managers. All four roles can view the reports.

### 8.1 Reports

Open the **Reports** tab and the folder **Revenue & Studio Reports**. It holds four reports. **Monthly Booking
Revenue Report** shows booked studio revenue for this month and next month by session type, sorted into Low (under Rp
500.000), Medium and High (over Rp 2.000.000) bookings, without cancelled bookings. **Studio Bookings by Room** counts
bookings per room and status. **Top Genres** ranks genres by number of songs, and **Artist Status Breakdown** counts
artists by status and genre.

![Monthly Booking Revenue Report](../../screenshots/.raw/manual-guide/doc-014.png)

*Figure 32. The Monthly Booking Revenue Report with its chart and the booking list.*

Click a report name to run it. Each report opens with a chart on top and the detail rows below; click a booking
number in the rows to open the booking.

![Studio Bookings by Room](../../screenshots/.raw/manual-guide/doc-015.png)

*Figure 33. The Studio Bookings by Room report.*

### 8.2 The CRM Main Dashboard

Open the **Dashboards** tab and click **CRM Main Dashboard**. The top row shows booked revenue by session type, the
total booked revenue for this month and next month, the number of artists on the label, and the songs per genre. The
bottom row shows artists by status and genre, and bookings per room and status. Click **Refresh** to load the latest
data, and click any chart to open the report behind it.

![CRM Main Dashboard](../../screenshots/.raw/manual-guide/doc-016.png)

*Figure 34. The CRM Main Dashboard.*

---

## 9. Access by Role

Amemi CRM gives each role only the access its work needs. Bookings are private: you see the bookings you own, and the
role hierarchy lets the Studio Manager and the CEO see the bookings of the roles below them. A sharing rule lets the
A&R Manager read, but not change, the bookings that Sales Managers own.

| Object | Studio Manager | Sales Manager | A&R Manager |
|---|---|---|---|
| Artist | Read | Read | Read, Create, Edit |
| Album | Read, Create, Edit | Read | Read, Create, Edit |
| Song | Read, Create, Edit | Read | Read, Create, Edit |
| Booking | Read, Create, Edit | Read, Create, Edit | Read |
| Recording Session | Read, Create, Edit | Read (full access with the permission set) | Read |
| Music Deal | Read | Read, Create, Edit | Read, Create, Edit |

If you cannot see a record or a button you expect, ask the administrator to check your profile and permission sets.

---

## 10. Administration

This chapter is for the **System Administrator**.

### 10.1 Installing Amemi CRM in a New Org

Amemi CRM is stored as a Salesforce DX project, so you can install it in any Salesforce org with the Salesforce CLI.
Install the CLI, open a terminal in the project folder, and log in to the target org in the browser:

```
sf org login web --alias amemi --set-default
```

Then deploy all metadata and run the Apex tests in the same step:

```
sf project deploy start --source-dir force-app --target-org amemi --test-level RunLocalTests
```

The deployment creates the objects, fields, rules, flows, approval process, Apex code, Lightning component, app,
page layouts, roles, profiles, permission sets, sharing rules, reports and dashboard. Users are not part of the
metadata; create them in Setup and assign their role, profile and permission sets as listed in 10.3. Finally, set the
org's locale to Indonesian (Indonesia), the currency to IDR and the time zone to Asia/Jakarta under Company
Information.

### 10.2 Running the Tests

The project contains 39 Apex tests in six test classes. Run them all with:

```
sf apex run test --target-org amemi --test-level RunLocalTests --code-coverage --result-format human
```

All tests pass, and the Apex code coverage is about 95%.

### 10.3 Users, Roles and Permission Sets

| User role | Profile | Permission sets |
|---|---|---|
| CEO / Label Owner | System Administrator | Amemi CRM Admin |
| Studio Manager | Studio Manager | (none) |
| Sales Manager | Sales Manager | Extra Permission For Sales Manager |
| A&R Manager | A&R Manager | (none) |

Add the users who approve bookings to the **Studio Managers** queue through their roles (Studio Manager and CEO).

### 10.4 Loading the Demo Data

The `data/` folder holds the fictional demo data as CSV files, and `scripts/data/` holds three Apex scripts that load
artists, albums, songs, bookings, recording sessions and music deals in order. The scripts load historical bookings
with past dates, so assign the **Data Migration Bypass** permission set to yourself first, run the scripts, and remove
the permission set afterwards:

```
sf apex run --file scripts/data/load-dummy-data-1.apex --target-org amemi
sf apex run --file scripts/data/load-dummy-data-2.apex --target-org amemi
sf apex run --file scripts/data/load-dummy-data-3.apex --target-org amemi
```

---

## Appendix A. Messages You May See

| Where | Message | What to do |
|---|---|---|
| Artist | Phone Number must be exactly 12 digits (numbers only). | Enter a 12-digit number without spaces or symbols |
| Artist | Active artists must have an email address so the label can contact them. | Add an email or set the status to Inactive |
| Artist | Contract Start Date cannot be in the future. | Use today or an earlier date |
| Artist | Contract End Date must be on or after the Contract Start Date. | Fix the contract dates |
| Artist | Duplicate warning | Open the suggested record; save only if the artist is new |
| Booking | Studio booking date cannot be in the past. | Choose today or a later date |
| Booking | Booking Status must be 'Pending' when a new request is created. | Leave the status as Pending |
| Booking | End Time must be later than Start Time. | Fix the time slot |
| Booking | Double booking: this room is already booked at an overlapping time (BK-####). Please choose another time or room. | Pick another time or room, or check the named booking |
| Recording Session | Session duration must be greater than 0 hours. | Enter the session length in hours |

## Appendix B. Program Components

| Component type | Components |
|---|---|
| Custom objects | Album, Song, Booking, Recording Session, Music Deal (plus the standard Account as Artist) |
| Validation rules | 8 rules on Artist, Booking and Recording Session |
| Flows | Prevent Double Booking (before save), Complete Booking After Session (after save) |
| Approval process | Studio Booking Approval, with 3 email templates and the Studio Managers queue |
| Apex triggers | `AccountTrigger`, `RecordingSessionTrigger` |
| Apex classes | `AccountEmailer`, `RecordingSessionHandler`, `ArtistController` |
| Apex test classes | `AccountEmailerTest`, `ArtistControllerTest`, `BookingAutomationTest`, `RecordingSessionHandlerTest`, `SecurityModelTest`, `ValidationRulesTest`, plus `AmemiTestDataFactory` |
| Lightning Web Component | `artistFinder` (Artist Booking Finder) |
| User interface | Lightning app Amemi CRM, 6 page layouts, Booking record page (Dynamic Forms), Home page |
| Security | 4 roles, 3 profiles, 3 permission sets, 1 sharing rule, matching and duplicate rules |
| Analytics | 4 reports, 1 dashboard |

Part II of this document lists the source code of these components.
