// Phase 3 (Milestones 13-20) and Phase 4 (Milestones 21-29) of the old document.
const ids = JSON.parse(require('fs').readFileSync(__dirname + '/org-ids.json', 'utf8').replace(/^﻿/, ''));
const MY = 'https://orgfarm-9c347d5537-dev-ed.develop.my.salesforce.com';
const layout = (obj, name) => `/lightning/setup/ObjectManager/${obj}/PageLayouts/${ids.layouts[name]}/view`;
const appBuilder = (name) => `${MY}/visualEditor/appBuilder.app?id=${ids.flexipages[name]}`;
const report = (name) => `/lightning/r/Report/${ids.reports[name]}/view`;
const reportEdit = (name) => `/lightning/r/Report/${ids.reports[name]}/edit`;
const profile = (name) => `/lightning/setup/EnhancedProfiles/page?address=%2F${ids.profiles[name]}`;
const role = (name) => `/lightning/setup/Roles/page?address=%2F${ids.roles[name]}`;
const pset = `/lightning/setup/PermSets/page?address=%2F${ids.permsets.Extra_Permission_For_Sales_Manager}`;

module.exports = [
    // ---------- Phase 3 ----------
    { no: 53, url: '/lightning/setup/NavigationMenus/home', note: 'App Manager (New Lightning App button, Amemi CRM listed)' },
    { no: 54, url: '/lightning/page/home', click: 'App Launcher', note: 'App Launcher with the Amemi CRM logo' },
    { no: 55, url: '/lightning/page/home', note: 'Amemi CRM navigation items' },
    { no: 56, url: '/lightning/setup/NavigationMenus/home', note: 'Amemi CRM app assigned (visible)' },
    { no: 57, url: layout('Account', 'Account Layout'), wait: 12000, note: 'Artist page layout sections' },
    { no: 58, url: layout('Song__c', 'Song Layout'), wait: 12000, note: 'Song page layout' },
    { no: 59, url: layout('Album__c', 'Album Layout'), wait: 12000, note: 'Album page layout' },
    { no: 60, url: layout('Booking__c', 'Booking Layout'), wait: 12000, note: 'Booking page layout (Schedule, Studio, Payment)' },
    { no: 61, url: layout('Recording_Session__c', 'Recording Session Layout'), wait: 12000, note: 'Recording Session layout (Engineer Notes section)' },
    { no: 62, url: appBuilder('Booking_Record_Page'), wait: 20000, note: 'Booking record page with Dynamic Forms in App Builder' },
    { no: 63, url: appBuilder('Booking_Record_Page'), wait: 20000, canvasClick: 'Payment Amount', note: 'Payment Amount visibility rule (hidden when Cancelled)' },
    { no: 64, url: '/lightning/setup/ManageUsers/home', note: 'Users: Hana (Studio), Dion (Sales), Lea (A&R)' },
    { no: 65, url: '/lightning/o/Report/home?queryScope=allFolders', note: 'Report folders incl. Revenue & Studio Reports' },
    { no: 66, url: `/lightning/r/Folder/${ids.folders.Revenue_Studio_Reports}/view`, note: 'Revenue & Studio Reports folder' },
    { no: 67, url: `/lightning/r/Folder/${ids.folders.Revenue_Studio_Reports}/view`, note: 'Folder shared with Amemi roles' },
    { no: 68, url: reportEdit('Monthly_Booking_Revenue_Report'), wait: 15000, note: 'Report builder: Bookings report type' },
    { no: 69, url: reportEdit('Monthly_Booking_Revenue_Report'), wait: 15000, click: 'Filters', note: 'Filters: status not Cancelled, this and next month' },
    { no: 70, url: report('Monthly_Booking_Revenue_Report'), wait: 15000, note: 'Report result' },
    { no: 71, url: reportEdit('Monthly_Booking_Revenue_Report'), wait: 15000, note: 'Revenue Category bucket grouping' },
    { no: 72, url: report('Monthly_Booking_Revenue_Report'), wait: 15000, note: 'Donut chart' },
    { no: 73, url: report('Top_Genres'), wait: 15000, note: 'Top Genres report' },
    { no: 74, url: report('Artist_Status_Breakdown'), wait: 15000, note: 'Artist Status Breakdown matrix' },
    { no: 75, url: `/lightning/r/Dashboard/${ids.dashboard}/view`, wait: 20000, click: 'Refresh', afterClick: 15000, note: 'CRM Main Dashboard' },
    { no: 78, url: '/lightning/page/home', click: 'Setup', afterClick: 2500, note: 'Home > gear > Edit Page' },
    { no: 79, url: appBuilder('Amemi_Home_Page'), wait: 20000, note: 'Home page in App Builder with artistFinder' },
    // ---------- Phase 4 ----------
    { no: 81, url: '/lightning/setup/ObjectManager/Booking__c/FieldsAndRelationships/view', click: 'Set History Tracking', afterClick: 8000, note: 'Booking field history tracking' },
    { no: 82, url: '/lightning/setup/ObjectManager/Booking__c/FieldsAndRelationships/view', click: 'Set History Tracking', afterClick: 8000, frameScroll: 'Studio Date', note: 'Booking Status, Payment Amount, Studio Date tracked' },
    { no: 83, url: '/lightning/setup/ObjectManager/Account/FieldsAndRelationships/view', click: 'Set History Tracking', afterClick: 8000, frameScroll: 'Genre', note: 'Artist Status and Genre tracked' },
    { no: 84, url: '/lightning/setup/MatchingRules/home', note: 'Matching rule: Unique Email and Phone Combination' },
    { no: 85, url: `/lightning/setup/DuplicateRules/page?address=%2F${ids.duplicateRule}`, note: 'Duplicate rule: Unique Artist Email and Phone' },
    { no: 86, url: profile('Studio Manager'), note: 'Studio Manager profile' },
    { no: 87, url: profile('Studio Manager'), frameScroll: 'Custom App Settings', note: 'Amemi CRM as default app' },
    { no: 88, url: profile('Studio Manager'), frameScroll: 'Custom Object Permissions', note: 'Studio Manager object permissions' },
    { no: 89, url: profile('Studio Manager'), frameScroll: 'Session Settings', note: 'Session timeout 2 hours / password policy' },
    { no: 90, url: profile('A&R Manager'), frameScroll: 'Custom Object Permissions', note: 'A&R Manager object permissions' },
    { no: 91, url: profile('Sales Manager'), frameScroll: 'Custom Object Permissions', note: 'Sales Manager object permissions' },
    { no: 92, url: role('CEO'), note: 'CEO / Label Owner role' },
    { no: 93, url: role('Studio_Manager'), note: 'Studio Manager role' },
    { no: 94, url: role('AR_Manager'), note: 'A&R Manager role' },
    { no: 95, url: pset, note: 'Permission set: Extra Permission For Sales Manager' },
    { no: 96, url: pset, frameClick: 'Object Settings', note: 'Object Settings' },
    { no: 97, url: pset, frameClick: 'Object Settings', note: 'Recording Session: Read/Create/Edit/Delete' },
    { no: 98, url: pset, frameClick: 'Manage Assignments', note: 'Manage Assignments' },
    { no: 99, url: pset, frameClick: 'Manage Assignments', note: 'Assignment list' },
    { no: 100, url: pset, frameClick: 'Manage Assignments', note: 'Assigned to Dion Pratama (Sales Manager)' },
    { no: 101, url: '/lightning/setup/SecuritySharing/home', frameScroll: 'Booking', note: 'Booking OWD Private' },
    { no: 102, url: '/lightning/setup/SecuritySharing/home', frameScroll: 'Booking Sharing Rules', note: 'Booking sharing rule' },
    { no: 103, url: '/lightning/setup/SecuritySharing/home', frameScroll: 'Booking Sharing Rules', note: 'Shared with A&R Manager: Read Only' },
    { no: 104, url: '/lightning/setup/ApexTestQueue/home', note: 'Apex test run results' },
];
