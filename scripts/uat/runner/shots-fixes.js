// Second pass for shots that were cut off or failed in the first capture run.
const ids = JSON.parse(require('fs').readFileSync(__dirname + '/org-ids.json', 'utf8').replace(/^﻿/, ''));
const F = (k) => ids.fields[k];
const fieldPage = (obj, key) => `/lightning/setup/ObjectManager/${obj}/FieldsAndRelationships/${F(key)}/view`;
const fieldsList = (obj) => `/lightning/setup/ObjectManager/${obj}/FieldsAndRelationships/view`;
const approval = `/lightning/setup/ApprovalProcesses/page?address=%2F${ids.approvals.Studio_Booking_Approval}`;
const layout = (obj, name) => `/lightning/setup/ObjectManager/${obj}/PageLayouts/${ids.layouts[name]}/view`;
const MY = 'https://orgfarm-9c347d5537-dev-ed.develop.my.salesforce.com';
const appBuilder = (name) => `${MY}/visualEditor/appBuilder.app?id=${ids.flexipages[name]}`;

module.exports = [
    { no: 17, url: fieldPage('Booking__c', 'Booking__c.Booking_Status__c'), frameScroll: 'Values Help', note: 'Booking Status values: Pending, Approved, Confirmed, Cancelled, Completed' },
    { no: 20, url: fieldsList('Account'), click: 'Field Dependencies', frameClick: 'Edit', note: 'Genre -> Sub-Genre dependency matrix' },
    { no: 21, url: fieldsList('Account'), click: 'Field Dependencies', frameClick: 'Edit', frameScroll: 'Metal', note: 'Metal column: Alternative Metal, Metalcore' },
    { no: 22, url: fieldsList('Song__c'), click: 'Field Dependencies', frameClick: 'Edit', note: 'Song: same Genre -> Sub-Genre matrix' },
    { no: 23, url: fieldsList('Booking__c'), click: 'Field Dependencies', frameClick: 'Edit', note: 'Session Type -> Required Room (Mastering -> Control Room A)' },
    { no: 34, url: approval, frameScroll: 'Final Approval Actions', note: 'Approval process: approval and rejection actions' },
    { no: 35, url: approval, frameScroll: 'Recall Actions', note: 'Recall actions and approval page fields' },
    { no: 57, url: layout('Account', 'Account Layout'), wait: 12000, frameScroll: 'Artist Information', note: 'Artist layout sections' },
    { no: 63, url: appBuilder('Booking_Record_Page'), wait: 25000, note: 'Dynamic Forms: Payment section (visibility rule on Payment Amount)' },
    { no: 69, url: `/lightning/r/Report/${ids.reports.Monthly_Booking_Revenue_Report}/edit`, wait: 20000, note: 'Report builder: filters and bucket' },
];
