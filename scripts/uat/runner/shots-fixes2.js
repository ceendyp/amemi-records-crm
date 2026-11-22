// Third pass: shots that still failed after the first fixes run.
const ids = JSON.parse(require('fs').readFileSync(__dirname + '/org-ids.json', 'utf8').replace(/^﻿/, ''));
const fieldsList = (obj) => `/lightning/setup/ObjectManager/${obj}/FieldsAndRelationships/view`;

module.exports = [
    { no: 21, url: fieldsList('Account'), click: 'Field Dependencies', frameClick: 'Edit', note: 'Matrix incl. Metal -> Alternative Metal, Metalcore' },
    { no: 22, url: fieldsList('Song__c'), wait: 14000, click: 'Field Dependencies', frameClick: 'Edit', note: 'Song: Genre -> Sub-Genre matrix' },
    { no: 23, url: fieldsList('Booking__c'), wait: 14000, click: 'Field Dependencies', frameClick: 'Edit', note: 'Session Type -> Required Room matrix' },
    { no: 75, url: `/lightning/r/Dashboard/${ids.dashboard}/view`, wait: 20000, anyFrameClick: 'Refresh', note: 'CRM Main Dashboard' },
    { no: 78, url: '/lightning/page/home', mouseClick: [1796, 73], afterClick: 2500, note: 'Gear menu with Edit Page' },
    { no: 82, url: fieldsList('Booking__c'), click: 'Set History Tracking', afterClick: 9000, note: 'Booking history tracking (Booking Status, Payment Amount, Studio Date)' },
    { no: 83, url: fieldsList('Account'), click: 'Set History Tracking', afterClick: 9000, note: 'Artist history tracking (Status, Genre)' },
];
