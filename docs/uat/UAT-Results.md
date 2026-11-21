# Amemi CRM - User Acceptance Testing (UAT) Results

All test cases were run in the Amemi CRM Developer Edition org through the Lightning UI,
the same way a user would (automated with Playwright, screen size 1920x1080).
The data used is the fictional demo data in `data/`.

**Result: 16 of 16 passed** (7 positive, 9 negative test cases).

| ID | Feature | Scenario | Type | Steps | Expected result | Actual result | Status | Evidence |
|---|---|---|---|---|---|---|---|---|
| UAT-01 | Artist | Create a valid artist | Positive | Artists > New. Fill Artist Name, Artist Type, Genre, Sub-Genre, Email, a 12-digit Phone. Save. | Artist is saved; toast 'Artist ... was created'. | Success notification. Artist "Aoi Parade" was created. Press Control + F6 to navigate to the next toast notification or focusable region. Close / Artist "Aoi Parade" was created. | Pass | [UAT-01.png](../../screenshots/uat/UAT-01.png) |
| UAT-02 | Artist | Phone with 11 digits | Negative | Artists > New. Enter Phone 08123456789 (11 digits). Save. | Save blocked: 'Phone Number must be exactly 12 digits (numbers only).' | Agentforce is AI and can make mistakes. / / / / / / / / Phone Phone Number must be exactly 12 digits (numbers only). / Format: 12/31/2024 / / Format: 12/31/2024 / / Close error dialog We hit a snag. Review the following fields Artist Phone / Review the following fields Artist Phone | Pass | [UAT-02.png](../../screenshots/uat/UAT-02.png) |
| UAT-03 | Artist | Active artist without email | Negative | Artists > New. Fill only Artist Name (Status stays Active). Save. | Save blocked: 'Active artists must have an email address...' | Active artists must have an email address so the label can contact them. | Pass | [UAT-03.png](../../screenshots/uat/UAT-03.png) |
| UAT-04 | Artist | Duplicate Email + Phone | Negative | Artists > New. Use the Email and Phone of an existing artist (Mirai Velvet). Save. | Duplicate warning is shown before the record is created. | Make sure to check any potential duplicate records before saving. | Pass | [UAT-04.png](../../screenshots/uat/UAT-04.png) |
| UAT-05 | Artist | Genre -> Sub-Genre dependency | Positive | Artists > New. Choose Genre = Metal, open Sub-Genre. | Only Metal sub-genres are offered (Alternative Metal, Metalcore). | Sub-Genre options: Alternative Metal, Metalcore | Pass | [UAT-05.png](../../screenshots/uat/UAT-05.png) |
| UAT-06 | Booking | Studio date in the past | Negative | Bookings > New. Studio Date = yesterday. Save. | Save blocked: 'Studio booking date cannot be in the past.' | Studio booking date cannot be in the past. | Pass | [UAT-06.png](../../screenshots/uat/UAT-06.png) |
| UAT-07 | Booking | New booking not Pending | Negative | Bookings > New. Booking Status = Approved. Save. | Save blocked: 'Booking Status must be Pending when a new request is created.' | Booking Status must be 'Pending' when a new request is created. | Pass | [UAT-07.png](../../screenshots/uat/UAT-07.png) |
| UAT-08 | Booking | Double booking (same room, overlapping time) | Negative | Bookings > New. Live Room on 24 Nov 2026, 11:00-12:00 (BK-0017 already holds 10:00-13:00). Save. | Flow 'Prevent Double Booking' blocks the save and names the conflicting booking. | Double booking: this room is already booked at an overlapping time (BK-0017). Please choose another time or room. | Pass | [UAT-08.png](../../screenshots/uat/UAT-08.png) |
| UAT-09 | Booking | End time before start time | Negative | Bookings > New. Start 3:00 PM, End 1:00 PM. Save. | Save blocked: 'End Time must be later than Start Time.' | End Time must be later than Start Time. | Pass | [UAT-09.png](../../screenshots/uat/UAT-09.png) |
| UAT-10 | Booking | Create a valid booking | Positive | Bookings > New. Plum Radio, Vocal Booth, 30 Dec 2026, 3:00-5:00 PM. Save. | Booking is saved with status Pending. | Booking "BK-0031" was created. | Pass | [UAT-10.png](../../screenshots/uat/UAT-10.png) |
| UAT-11 | Approval | Submit and approve a booking | Positive | Open the UAT-10 booking > Submit for Approval (with comment). As Studio Managers queue member: open the request > Approve. | Booking Status becomes Approved; Approval History shows both steps. | BK-0031 status after approval: Approved | Pass | [UAT-11.png](../../screenshots/uat/UAT-11.png) |
| UAT-12 | Dynamic Forms | Hide Payment Amount on cancelled bookings | Positive | Open a Cancelled booking, then an Approved booking. | Payment Amount is hidden on the Cancelled booking and visible on the Approved one. | Cancelled BK-0013: Payment Amount hidden; Approved BK-0017: visible | Pass | [UAT-12.png](../../screenshots/uat/UAT-12.png) |
| UAT-13 | Recording Session | Complete a session | Positive | Open RS for 'Clearwater Riot' > Edit > Session Status = Completed. Save. | Trigger sets the Song to Ready; flow sets the linked Booking to Completed. | RS-0011 Completed -> song "Clearwater Riot" = Ready, booking BK-0018 = Completed | Pass | [UAT-13.png](../../screenshots/uat/UAT-13.png) |
| UAT-14 | Recording Session | Session duration 0 | Negative | Recording Sessions > New. Session Duration = 0. Save. | Save blocked: 'Session duration must be greater than 0 hours.' | Session duration must be greater than 0 hours. | Pass | [UAT-14.png](../../screenshots/uat/UAT-14.png) |
| UAT-15 | Artist Booking Finder (LWC) | Search an artist and see bookings | Positive | Home > Artist Booking Finder. Type 'Kirei', press Enter, click Kirei Static. | The artist's studio bookings appear as cards with status badges. | Studio bookings for Kirei Static BK-0011 | Pass | [UAT-15.png](../../screenshots/uat/UAT-15.png) |
| UAT-16 | Artist Booking Finder (LWC) | Search with no match | Negative | Home > Artist Booking Finder. Type 'Zebra Quartz', press Enter. | Friendly empty state: 'No artist found for ...'. | No artist found for "Zebra Quartz". | Pass | [UAT-16.png](../../screenshots/uat/UAT-16.png) |

## Automated Apex tests

Besides UAT, 37 Apex unit tests run on every deployment (all passing, about 95% code coverage):

| Test class | What it checks |
|---|---|
| `RecordingSessionHandlerTest` | Completed session sets the Song to Ready; other statuses and released songs are left alone; 200 records at once |
| `AccountEmailerTest` | Welcome email is queued for new artists; `@example.com` addresses are skipped; bulk insert uses one async job |
| `BookingAutomationTest` | Double booking blocked / allowed cases; completed session completes the booking |
| `ArtistControllerTest` | Artist search (partial name, wildcards, limit) and bookings list for the LWC |
| `SecurityModelTest` | Object access per profile, the Sales Manager permission set, Private Booking sharing + sharing rule |
| `ValidationRulesTest` | Every validation rule (negative and positive) and the data migration bypass |
