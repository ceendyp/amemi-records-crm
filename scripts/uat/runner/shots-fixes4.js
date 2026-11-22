// Fifth pass: custom-object Setup pages need the object Id in the URL; popups covered a few shots.
const ids = JSON.parse(require('fs').readFileSync(__dirname + '/org-ids.json', 'utf8').replace(/^﻿/, ''));
const MY = 'https://orgfarm-9c347d5537-dev-ed.develop.my.salesforce.com';
const objId = (api) => Object.keys(ids.objects).find((k) => ids.objects[k] === api);
const layout = (api, name) => `/lightning/setup/ObjectManager/${objId(api)}/PageLayouts/${ids.layouts[name]}/view`;
const fieldsById = (api) => `/lightning/setup/ObjectManager/${objId(api)}/FieldsAndRelationships/view`;
const appBuilder = (name) => `${MY}/visualEditor/appBuilder.app?id=${ids.flexipages[name]}`;
const reportEdit = (n) => `/lightning/r/Report/${ids.reports[n]}/edit`;
const ps = ids.permsets.Extra_Permission_For_Sales_Manager;

module.exports = [
    { no: 58, url: layout('Song__c', 'Song Layout'), wait: 12000, frameScroll: 'Song Information', note: 'Song page layout' },
    { no: 59, url: layout('Album__c', 'Album Layout'), wait: 12000, frameScroll: 'Album Information', note: 'Album page layout' },
    { no: 60, url: layout('Booking__c', 'Booking Layout'), wait: 12000, frameScroll: 'Booking Information', note: 'Booking layout (Schedule, Studio, Payment)' },
    { no: 61, url: layout('Recording_Session__c', 'Recording Session Layout'), wait: 12000, frameScroll: 'Session Information', note: 'Recording Session layout (Engineer Notes section)' },
    { no: 62, url: appBuilder('Booking_Record_Page'), wait: 22000, note: 'Booking record page with Dynamic Forms' },
    { no: 68, url: reportEdit('Monthly_Booking_Revenue_Report'), wait: 15000, note: 'Report builder' },
    { no: 71, url: reportEdit('Monthly_Booking_Revenue_Report'), wait: 15000, note: 'Revenue Category bucket' },
    { no: 81, url: fieldsById('Booking__c'), wait: 12000, click: 'Set History Tracking', afterClick: 9000, note: 'Booking field history tracking' },
    { no: 82, url: fieldsById('Booking__c'), wait: 12000, click: 'Set History Tracking', afterClick: 9000, frameScroll: 'Studio Date', note: 'Booking Status, Payment Amount, Studio Date tracked' },
    { no: 97, url: `/lightning/setup/PermSets/page?address=%2F${ps}%3Fs%3DEntityPermissions%26o%3D${objId('Recording_Session__c')}`, wait: 10000, note: 'Recording Session: Read/Create/Edit/Delete' },
    { no: 104, url: '/lightning/setup/ApexTestQueue/home', wait: 10000, note: 'Apex test run results' },
];
