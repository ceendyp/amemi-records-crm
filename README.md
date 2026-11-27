<img src="assets/logo/amemi-logo-F3-two-tone-transparent-128.png" alt="Amemi Records logo" width="96">

# Amemi CRM

**Music Label Management System on the Salesforce Platform**

Amemi CRM is a Salesforce app for Amemi Records, a fictional independent music label that also runs its own
recording studio. It keeps artists, albums, songs, studio bookings, recording sessions and music deals in one place.
The core of the app is studio booking: the system blocks double bookings, routes each booking to the Studio Manager
for approval, and updates the song and the booking by itself when a recording session is finished.

- **Demo video:** [youtu.be/WUhNWxlHCaU](https://youtu.be/WUhNWxlHCaU) (3:43, English and Indonesian captions)
- **Copyright:** registered with DJKI (Indonesian Directorate General of Intellectual Property) as a computer program,
  Nomor Pencatatan **001661040**, 27 November 2026

All data in this project is fictional.

## Built With

| Area | What it uses |
|---|---|
| Data model | Account (Artist), Album, Song, Booking, Recording Session, Music Deal |
| Data quality | Validation rules, dependent picklists, duplicate and matching rules |
| Automation | Flow (Prevent Double Booking, Complete Booking After Session), approval process, Apex triggers |
| UI | Lightning app, Lightning record pages, Artist Booking Finder (Lightning Web Component) |
| Security | Profiles, roles, permission sets, sharing rules, queue |
| Reporting | Reports and the CRM Main Dashboard |
| Tests | Apex unit tests and 16 UAT cases ([UAT results](docs/uat/UAT-Results.md)) |

## Documentation

| Document | File |
|---|---|
| Business analysis | [docs/ba/Amemi-CRM-Business-Analysis.docx](docs/ba/Amemi-CRM-Business-Analysis.docx) |
| User manual | [docs/manual/Amemi-CRM-User-Manual.docx](docs/manual/Amemi-CRM-User-Manual.docx) |
| Copyright deposit (cover, manual and source code) | [docs/haki/Amemi CRM_Doc.pdf](<docs/haki/Amemi CRM_Doc.pdf>) |

## Project Structure

```
force-app/main/default   Salesforce metadata (objects, flows, Apex, LWC, reports, security)
data/                    Fictional demo data (CSV)
docs/                    Business analysis, user manual, UAT results, copyright deposit
assets/logo/             Amemi Records logo
```

## Deploy

You need the [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli) and a Developer Edition org.
The user manual (Chapter 10) has the full steps.

```bash
sf org login web --alias amemi
sf project deploy start --target-org amemi
sf apex run test --target-org amemi --wait 10
```

## Author

Cindy Amelia Putri
