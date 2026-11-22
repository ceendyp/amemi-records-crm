// Fourth pass: dependency matrices for custom objects (need the object Id in the URL) and report builder shots.
const ids = JSON.parse(require('fs').readFileSync(__dirname + '/org-ids.json', 'utf8').replace(/^\uFEFF/, ''));
const objId = (api) => Object.keys(ids.objects).find((k) => ids.objects[k] === api);
const fieldsById = (api) => `/lightning/setup/ObjectManager/${objId(api)}/FieldsAndRelationships/view`;
const report = (n) => `/lightning/r/Report/${ids.reports[n]}/view`;
const reportEdit = (n) => `/lightning/r/Report/${ids.reports[n]}/edit`;
module.exports = [
    { no: 22, url: `/lightning/setup/ObjectManager/Song__c/FieldsAndRelationships/${ids.fields['Song__c.Genre__c']}/view`, wait: 10000, frameSelectorClick: 'tr:has-text("Sub-Genre") a:text-is("Edit")', note: 'Song: Genre -> Sub-Genre matrix' },
    { no: 23, url: `/lightning/setup/ObjectManager/Booking__c/FieldsAndRelationships/${ids.fields['Booking__c.Session_Type__c']}/view`, wait: 10000, frameSelectorClick: 'tr:has-text("Required Room") a:text-is("Edit")', note: 'Session Type -> Required Room matrix' },
    { no: 68, url: reportEdit('Monthly_Booking_Revenue_Report'), wait: 15000, note: 'Report builder: Bookings report' },
    { no: 69, url: report('Monthly_Booking_Revenue_Report'), wait: 15000, mouseClick: [1731, 188], afterClick: 4000, note: 'Filters: status not Cancelled, this and next month' },
    { no: 71, url: reportEdit('Monthly_Booking_Revenue_Report'), wait: 15000, note: 'Revenue Category bucket in Group Rows' },
    { no: 72, url: report('Monthly_Booking_Revenue_Report'), wait: 15000, note: 'Donut chart' },
];
