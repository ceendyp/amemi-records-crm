// Phase 2 (Milestones 1-10) of the old document: what each new screenshot shows in the Amemi org.
const ids = JSON.parse(require('fs').readFileSync(__dirname + '/org-ids.json', 'utf8').replace(/^﻿/, ''));
const F = (k) => ids.fields[k];
const VR = (k) => ids.validationRules[k];
const MY = 'https://orgfarm-9c347d5537-dev-ed.develop.my.salesforce.com';
const fieldPage = (obj, key) => `/lightning/setup/ObjectManager/${obj}/FieldsAndRelationships/${F(key)}/view`;
const vrPage = (obj, key) => `/lightning/setup/ObjectManager/${obj}/ValidationRules/${VR(key)}/view`;
const approval = `/lightning/setup/ApprovalProcesses/page?address=%2F${ids.approvals.Studio_Booking_Approval}`;
const flowBuilder = (name) => `${MY}/builder_platform_interaction/flowBuilder.app?flowId=${ids.flows[name].active}`;

module.exports = [
    { no: 4, url: '/lightning/setup/SetupOneHome/home', note: 'Setup home after signing in' },
    { no: 5, url: '/lightning/setup/ObjectManager/home', note: 'Object Manager with the Amemi custom objects' },
    { no: 6, url: '/lightning/setup/ObjectManager/Album__c/Details/view', note: 'Album object details (Record Name = Text)' },
    { no: 7, url: '/lightning/setup/ObjectManager/Song__c/Details/view', note: 'Song object details' },
    { no: 8, url: '/lightning/setup/CustomTabs/home', note: 'Custom Object Tabs list' },
    { no: 9, url: '/lightning/setup/CustomTabs/home', frameScroll: 'Custom Object Tabs', note: 'Tabs for the 5 custom objects' },
    { no: 10, url: fieldPage('Account', 'Account.Email__c'), note: 'Artist Email field (Email type)' },
    { no: 11, url: fieldPage('Account', 'Account.Email__c'), frameScroll: 'Field Label', note: 'Email field label' },
    { no: 12, url: '/lightning/setup/ObjectManager/Account/FieldsAndRelationships/view', note: 'Artist fields list' },
    { no: 13, url: `/lightning/setup/Picklists/page?address=%2F${ids.globalValueSets.Genre}`, note: 'Genre global value set (Indie, Pop, Rock, Metal)' },
    { no: 14, url: fieldPage('Account', 'Account.Genre__c'), note: 'Genre field using the global value set' },
    { no: 15, url: fieldPage('Album__c', 'Album__c.Artist__c'), note: 'Album > Artist lookup relationship' },
    { no: 16, url: fieldPage('Booking__c', 'Booking__c.Artist__c'), note: 'Booking > Artist lookup' },
    { no: 17, url: fieldPage('Booking__c', 'Booking__c.Booking_Status__c'), frameScroll: 'Values', note: 'Booking Status values' },
    { no: 18, url: fieldPage('Booking__c', 'Booking__c.Duration_Hours__c'), note: 'Duration (Hours) formula (End - Start) / 3600000' },
    { no: 19, url: '/lightning/setup/ObjectManager/Account/FieldsAndRelationships/view', click: 'Field Dependencies', note: 'Field Dependencies page' },
    { no: 20, url: fieldPage('Account', 'Account.Sub_Genre__c'), frameScroll: 'Controlling', note: 'Sub-Genre controlled by Genre' },
    { no: 21, url: fieldPage('Account', 'Account.Sub_Genre__c'), frameScroll: 'Values', note: 'Sub-Genre values (Metal -> Alternative Metal, Metalcore)' },
    { no: 22, url: fieldPage('Song__c', 'Song__c.Sub_Genre__c'), frameScroll: 'Controlling', note: 'Song Sub-Genre dependency (same matrix)' },
    { no: 23, url: fieldPage('Booking__c', 'Booking__c.Required_Room__c'), frameScroll: 'Controlling', note: 'Required Room controlled by Session Type' },
    { no: 24, url: vrPage('Account', 'Account.Phone_Number_Must_Be_12_Digits'), note: 'Phone 12-digit validation rule' },
    { no: 25, url: vrPage('Account', 'Account.Prevent_Future_Contract_Start'), note: 'Contract Start not in the future' },
    { no: 26, url: vrPage('Account', 'Account.Contract_End_After_Start'), note: 'Contract End after Start (new)' },
    { no: 27, url: vrPage('Booking__c', 'Booking__c.Prevent_Past_Studio_Date'), note: 'Studio Date not in the past' },
    { no: 28, url: '/lightning/setup/CommunicationTemplatesEmail/home', note: 'Classic Email Templates' },
    { no: 29, url: `/lightning/setup/CommunicationTemplatesEmail/page?address=%2F${ids.emailTemplates.Booking_Approval_Request}`, note: 'Booking Approval Request template (text)' },
    { no: 30, url: `/lightning/setup/CommunicationTemplatesEmail/page?address=%2F${ids.emailTemplates.Booking_Approved}`, note: 'Booking Approved template' },
    { no: 31, url: '/lightning/setup/ApprovalProcesses/home', note: 'Approval Processes list (Booking)' },
    { no: 32, url: approval, note: 'Studio Booking Approval: details' },
    { no: 33, url: approval, frameScroll: 'Entry Criteria', note: 'Entry criteria: Booking Status = Pending' },
    { no: 34, url: approval, frameScroll: 'Approval Page Fields', note: 'Approval page fields' },
    { no: 35, url: approval, frameScroll: 'Allowed Submitters', note: 'Allowed submitters: owner' },
    { no: 36, url: approval, frameScroll: 'Approval Assignment Email Template', note: 'Request email template' },
    { no: 37, url: approval, frameScroll: 'Record Editability', note: 'Record editability / lock settings' },
    { no: 38, url: approval, frameScroll: 'Initial Submission Actions', note: 'Initial submission actions' },
    { no: 39, url: approval, frameScroll: 'Final Approval Actions', note: 'Final approval: field update Approved + email alert' },
    { no: 40, url: approval, frameScroll: 'Final Rejection Actions', note: 'Final rejection: Cancelled + email alert to owner' },
    { no: 41, url: approval, frameScroll: 'Approval Steps', note: 'Approval step: Studio Managers queue' },
    { no: 42, url: '/lightning/setup/Flows/home', note: 'Flows list' },
    { no: 43, url: flowBuilder('Prevent_Double_Booking'), wait: 15000, note: 'Prevent Double Booking (before save) in Flow Builder' },
    { no: 44, url: flowBuilder('Prevent_Double_Booking'), wait: 15000, canvasClick: 'Get Conflicting Booking', note: 'Get Records: same date + room, overlapping time' },
    { no: 45, url: flowBuilder('Prevent_Double_Booking'), wait: 15000, canvasClick: 'Get Conflicting Booking', note: 'Filter conditions incl. Id != $Record.Id' },
    { no: 46, url: flowBuilder('Prevent_Double_Booking'), wait: 15000, canvasClick: 'Is There A Conflict?', note: 'Decision: conflict found' },
    { no: 47, url: flowBuilder('Prevent_Double_Booking'), wait: 15000, canvasClick: 'Show Double Booking Error', note: 'Custom error message' },
    { no: 48, url: '/lightning/setup/Flows/home', note: 'Flows active' },
    { no: 49, url: `/lightning/setup/ApexClasses/page?address=%2F${ids.classes.RecordingSessionHandler}`, note: 'RecordingSessionHandler class' },
];
