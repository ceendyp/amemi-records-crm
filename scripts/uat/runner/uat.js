// Amemi CRM UAT runner: drives the Lightning UI like a user, screenshots each result (1920x1080),
// and writes a results JSON. Usage: node uat.js <outDir> [testId ...]
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const L = 'https://orgfarm-9c347d5537-dev-ed.develop.lightning.force.com';
const [outDir, ...only] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const resultsFile = path.join(outDir, 'uat-results.json');
const results = fs.existsSync(resultsFile) ? JSON.parse(fs.readFileSync(resultsFile, 'utf8')) : {};

function iso(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d;
}
function usDate(days) {
    const d = iso(days);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`; // Indonesian locale: dd/mm/yyyy
}
function apex(code) {
    const f = path.join(outDir, '_tmp.apex');
    fs.writeFileSync(f, code);
    const out = execSync(`sf apex run --target-org amemi --file "${f}"`, { stdio: ['ignore', 'pipe', 'pipe'] }).toString();
    const m = out.match(/USER_DEBUG\|\[\d+\]\|DEBUG\|(.*)/g);
    return m ? m.map((x) => x.replace(/.*DEBUG\|/, '')).join('\n') : '';
}

let page;
const wait = (ms) => page.waitForTimeout(ms);
async function go(p, ms = 7000) {
    await page.goto(L + p, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await wait(ms);
}
// The record form dialog (the date picker popup is also a "dialog", so pick the one with a Save button).
const modal = () => page.getByRole('dialog').filter({ has: page.getByRole('button', { name: 'Save', exact: true }) }).last();
const rx = (label) => new RegExp('^\\*?\\s*' + label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$');
async function fill(label, value) {
    const candidates = [
        modal().getByLabel(rx(label)).first(),
        modal().getByRole('textbox', { name: new RegExp(label) }).first(),
        modal().getByRole('combobox', { name: new RegExp(label) }).first(),
        modal().locator(`lightning-input:has(label:has-text("${label}")) input, lightning-datepicker:has(label:has-text("${label}")) input, lightning-timepicker:has(label:has-text("${label}")) input`).first(),
    ];
    for (const box of candidates) {
        if (await box.count()) {
            try {
                await box.click({ timeout: 4000 });
                await box.fill(String(value), { timeout: 4000 });
                return;
            } catch (e) {
                /* try the next way of finding the field */
            }
        }
    }
    throw new Error('field not found: ' + label);
}
async function pick(label, option) {
    const combo = modal().getByRole('combobox', { name: rx(label) }).first();
    await combo.click();
    await wait(600);
    await page.getByRole('option', { name: option, exact: true }).first().click();
    await wait(400);
}
async function lookup(label, text) {
    const box = modal().getByRole('combobox', { name: rx(label) }).first();
    await box.click();
    await box.fill(text);
    await wait(2500);
    // Pick the record row, not the "Show more results for ..." row.
    // Record rows carry the record Id in data-value (e.g. 001... for Artists).
    await page
        .locator('lightning-base-combobox-item[data-value^="0"], lightning-base-combobox-item[data-value^="a"]')
        .filter({ hasText: text })
        .first()
        .click({ timeout: 10000 });
    await wait(800);
    const adv = page.getByRole('dialog').filter({ hasText: 'Advanced Search' });
    if (await adv.count()) {
        await adv.locator('tr', { hasText: text }).locator('input[type=radio], .slds-radio').first().click();
        await adv.getByRole('button', { name: 'Select', exact: true }).click();
        await wait(800);
    }
}
async function save() {
    await modal().getByRole('button', { name: 'Save', exact: true }).click();
    await wait(5000);
}
async function shot(name) {
    const file = path.join(outDir, name + '.png');
    await page.screenshot({ path: file });
    return path.basename(file);
}
async function errorText() {
    const t = await page
        .locator('.pageLevelErrors, records-record-edit-error, .slds-form-element__help, [data-name="errors"], .forceFormPageError')
        .allInnerTexts()
        .catch(() => []);
    return t.join(' | ').replace(/\s+/g, ' ').trim();
}
async function toast() {
    return (await page.locator('.toastMessage, .forceToastMessage').allInnerTexts().catch(() => [])).join(' | ');
}

function soql(q) {
    return JSON.parse(execSync(`sf data query --target-org amemi --json --query "${q}"`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString()).result.records;
}
function grab(text, re) {
    const m = (text || '').match(re);
    return m ? m[0] : (text || '').slice(0, 200);
}
async function pageText() {
    return (await page.locator('body').innerText()).replace(/\s+/g, ' ');
}
async function cancelModal() {
    await modal().getByRole('button', { name: 'Cancel', exact: true }).click().catch(() => {});
    await wait(1500);
}
async function fillApi(apiName, value) {
    const box = modal().locator(`input[name="${apiName}"], textarea[name="${apiName}"]`).first();
    await box.click();
    await box.fill(String(value));
    await page.keyboard.press('Tab');
    await wait(400);
}
async function newBooking({ artist, date, start, end, type, room, status }) {
    await go('/lightning/o/Booking__c/new');
    await lookup('Artist', artist);
    if (status) await pick('Booking Status', status);
    await fillApi('Studio_Date__c', date);
    await fillApi('Start_Time__c', start);
    await fillApi('End_Time__c', end);
    await pick('Session Type', type);
    await pick('Required Room', room);
    await save();
}

// ---------------- test cases ----------------
const TESTS = {
    async 'UAT-01'() {
        await go('/lightning/o/Account/new');
        await fill('Artist Name', 'Aoi Parade');
        await pick('Artist Type', 'Solo');
        await pick('Genre', 'Pop');
        await pick('Sub-Genre', 'Alt Pop');
        await fill('Email', 'aoi.parade@example.com');
        await fill('Phone', '081234560199');
        await save();
        const t = await toast();
        return { shot: await shot('UAT-01'), actual: t || (await page.title()), pass: /created|was created/i.test(t) };
    },
    async 'UAT-02'() {
        await go('/lightning/o/Account/new');
        await fill('Artist Name', 'Short Phone Test');
        await fill('Email', 'short.phone@example.com');
        await fill('Phone', '08123456789');
        await save();
        const e = await errorText();
        const s = await shot('UAT-02');
        await cancelModal();
        return { shot: s, actual: grab(e, /Phone Number must[^|]*/), pass: /12 digits/i.test(e) };
    },
    async 'UAT-03'() {
        await go('/lightning/o/Account/new');
        await fill('Artist Name', 'No Email Test');
        await save();
        const e = await errorText();
        const s = await shot('UAT-03');
        await cancelModal();
        return { shot: s, actual: grab(e, /Active artists must[^|]*/), pass: /email address/i.test(e) };
    },
    async 'UAT-04'() {
        await go('/lightning/o/Account/new');
        await fill('Artist Name', 'Mirai Velvet Duplicate');
        await fill('Email', 'mirai.velvet@example.com');
        await fill('Phone', '081234560101');
        await save();
        const t = await pageText();
        const s = await shot('UAT-04');
        await cancelModal();
        return { shot: s, actual: grab(t, /This Email and Phone combination[^.]*\.|[^.]*duplicate[^.]*\./i), pass: /already exists|duplicate/i.test(t) };
    },
    async 'UAT-05'() {
        await go('/lightning/o/Account/new');
        await pick('Genre', 'Metal');
        const combo = modal().getByRole('combobox', { name: rx('Sub-Genre') }).first();
        await combo.click();
        await wait(800);
        const opts = (await page.getByRole('option').allInnerTexts()).map((x) => x.trim()).filter((x) => x && x !== '--None--');
        const s = await shot('UAT-05');
        await page.keyboard.press('Escape');
        await cancelModal();
        const want = ['Alternative Metal', 'Metalcore'];
        return { shot: s, actual: 'Sub-Genre options: ' + opts.join(', '), pass: want.every((w) => opts.includes(w)) && !opts.includes('Bedroom Pop') };
    },
    async 'UAT-06'() {
        await newBooking({ artist: 'Glasshour', date: usDate(-1), start: '10.00', end: '12.00', type: 'Recording', room: 'Vocal Booth' });
        const e = await errorText();
        const s = await shot('UAT-06');
        await cancelModal();
        return { shot: s, actual: grab(e, /Studio booking date[^|]*/), pass: /cannot be in the past/i.test(e) };
    },
    async 'UAT-07'() {
        await newBooking({ artist: 'Glasshour', date: '29/12/2026', start: '10.00', end: '12.00', type: 'Recording', room: 'Vocal Booth', status: 'Approved' });
        const e = await errorText();
        const s = await shot('UAT-07');
        await cancelModal();
        return { shot: s, actual: grab(e, /Booking Status must[^|]*/), pass: /must be 'Pending'/i.test(e) };
    },
    async 'UAT-08'() {
        // F1 in the demo data: Kirei Static, Live Room, 24 Nov 2026, 10:00-13:00
        await newBooking({ artist: 'Neko Lantern', date: '24/11/2026', start: '11.00', end: '12.00', type: 'Recording', room: 'Live Room' });
        const t = await pageText();
        const s = await shot('UAT-08');
        await cancelModal();
        return { shot: s, actual: grab(t, /Double booking:[^.]*\.[^.]*\./), pass: /Double booking/i.test(t) };
    },
    async 'UAT-09'() {
        await newBooking({ artist: 'End Time Test', date: '29/12/2026', start: '15.00', end: '13.00', type: 'Recording', room: 'Vocal Booth' }).catch(() => {});
        return { skip: true };
    },
    async 'UAT-10'() {
        await newBooking({ artist: 'Plum Radio', date: '30/12/2026', start: '15.00', end: '17.00', type: 'Recording', room: 'Vocal Booth' });
        const t = await toast();
        await wait(3000);
        const s = await shot('UAT-10');
        return { shot: s, actual: grab(t, /Booking "[^"]+" was created\./), pass: /was created/i.test(t), recordUrl: page.url() };
    },
};
TESTS['UAT-11'] = async () => {
    // Submit the UAT-10 booking for approval, then approve it as the Studio Manager queue member (CEO).
    const b = soql("SELECT Id, Name FROM Booking__c WHERE Artist__r.Name = 'Plum Radio' AND Studio_Date__c = 2026-12-30 ORDER BY CreatedDate DESC LIMIT 1")[0];
    await go(`/lightning/r/Booking__c/${b.Id}/view`);
    let btn = page.getByRole('button', { name: 'Submit for Approval', exact: true });
    if (!(await btn.count())) {
        await page.getByRole('button', { name: /Show more actions/i }).first().click();
        await wait(800);
        btn = page.getByRole('menuitem', { name: 'Submit for Approval' });
    }
    await btn.first().click();
    await wait(2000);
    const dlg = page.getByRole('dialog').last();
    await dlg.locator('textarea').first().fill('Need the Vocal Booth for the Plum Radio lead vocals.').catch(() => {});
    await shot('UAT-11a-submit');
    await dlg.getByRole('button', { name: 'Submit', exact: true }).click();
    await wait(5000);
    const wi = soql(`SELECT Id FROM ProcessInstanceWorkitem WHERE ProcessInstance.TargetObjectId = '${b.Id}'`)[0];
    await go(`/lightning/r/ProcessInstanceWorkitem/${wi.Id}/view`);
    await shot('UAT-11b-request');
    await page.getByRole('button', { name: 'Approve', exact: true }).first().click();
    await wait(2000);
    const dlg2 = page.getByRole('dialog').last();
    await dlg2.locator('textarea').first().fill('Vocal Booth is free on that date. Approved.').catch(() => {});
    await dlg2.getByRole('button', { name: 'Approve', exact: true }).click();
    await wait(5000);
    await go(`/lightning/r/Booking__c/${b.Id}/view`);
    const status = soql(`SELECT Booking_Status__c FROM Booking__c WHERE Id = '${b.Id}'`)[0].Booking_Status__c;
    return { shot: await shot('UAT-11'), actual: `${b.Name} status after approval: ${status}`, pass: status === 'Approved' };
};
TESTS['UAT-12'] = async () => {
    const cancelled = soql("SELECT Id, Name FROM Booking__c WHERE Booking_Status__c = 'Cancelled' LIMIT 1")[0];
    // Count the Payment Amount field in the record form only (not the field-history list on the right).
    const paymentLabels = () => page.locator('[data-target-selection-name$="Payment_Amount__c"]').filter({ visible: true }).count();
    await go(`/lightning/r/Booking__c/${cancelled.Id}/view`, 9000);
    const hidden = (await paymentLabels()) === 0;
    const s1 = await shot('UAT-12');
    const approved = soql("SELECT Id, Name FROM Booking__c WHERE Booking_Status__c = 'Approved' LIMIT 1")[0];
    await go(`/lightning/r/Booking__c/${approved.Id}/view`, 9000);
    const shown = (await paymentLabels()) > 0;
    await shot('UAT-12b-approved-shows-payment');
    return { shot: s1, actual: `Cancelled ${cancelled.Name}: Payment Amount ${hidden ? 'hidden' : 'visible'}; Approved ${approved.Name}: ${shown ? 'visible' : 'hidden'}`, pass: hidden && shown };
};
TESTS['UAT-13'] = async () => {
    const rs = soql("SELECT Id, Name, Song__c, Song__r.Name, Booking__c, Booking__r.Name FROM Recording_Session__c WHERE Song__r.Name = 'Clearwater Riot' LIMIT 1")[0];
    await go(`/lightning/r/Recording_Session__c/${rs.Id}/view`);
    await page.getByRole('button', { name: 'Edit', exact: true }).first().click();
    await wait(4000);
    await pick('Session Status', 'Completed');
    await save();
    await wait(4000);
    const song = soql(`SELECT Recording_Status__c FROM Song__c WHERE Id = '${rs.Song__c}'`)[0].Recording_Status__c;
    const booking = soql(`SELECT Booking_Status__c FROM Booking__c WHERE Id = '${rs.Booking__c}'`)[0].Booking_Status__c;
    await shot('UAT-13a-session');
    await go(`/lightning/r/Song__c/${rs.Song__c}/view`);
    const s = await shot('UAT-13');
    await go(`/lightning/r/Booking__c/${rs.Booking__c}/view`);
    await shot('UAT-13b-booking');
    return { shot: s, actual: `${rs.Name} Completed -> song "${rs.Song__r.Name}" = ${song}, booking ${rs.Booking__r.Name} = ${booking}`, pass: song === 'Ready' && booking === 'Completed' };
};
TESTS['UAT-14'] = async () => {
    await go('/lightning/o/Recording_Session__c/new');
    await lookup('Song', 'Blur Postcard');
    await fillApi('Session_Date__c', '2/12/2026');
    await fillApi('Session_Duration__c', '0');
    await save();
    const e = await errorText();
    const s = await shot('UAT-14');
    await cancelModal();
    return { shot: s, actual: grab(e, /Session duration must[^|]*/), pass: /greater than 0/i.test(e) };
};
TESTS['UAT-15'] = async () => {
    await go('/lightning/page/home', 9000);
    const box = page.locator('c-artist-finder input[type="search"]').first();
    await box.fill('Kirei');
    await box.press('Enter');
    await wait(4000);
    await page.locator('c-artist-finder button.artist-item').first().click();
    await wait(4000);
    const t = await page.locator('c-artist-finder').innerText();
    const s = await shot('UAT-15');
    return { shot: s, actual: grab(t.replace(/\s+/g, ' '), /Studio bookings for [^B]*BK-\d+/), pass: /Studio bookings for Kirei Static/.test(t) && /BK-\d+/.test(t) };
};
TESTS['UAT-16'] = async () => {
    await go('/lightning/page/home', 9000);
    const box = page.locator('c-artist-finder input[type="search"]').first();
    await box.fill('Zebra Quartz');
    await box.press('Enter');
    await wait(4000);
    const t = await page.locator('c-artist-finder').innerText();
    const s = await shot('UAT-16');
    return { shot: s, actual: grab(t.replace(/\s+/g, ' '), /No artist found[^.]*\./), pass: /No artist found/.test(t) };
};
delete TESTS['UAT-09'];
TESTS['UAT-09'] = async () => {
    await newBooking({ artist: 'Plum Radio', date: '29/12/2026', start: '15.00', end: '13.00', type: 'Recording', room: 'Vocal Booth' });
    const e = await errorText();
    const s = await shot('UAT-09');
    await cancelModal();
    return { shot: s, actual: grab(e, /End Time must[^|]*/), pass: /End Time must be later/i.test(e) };
};

(async () => {
    const url = JSON.parse(execSync('sf org open --target-org amemi --url-only --json', { stdio: ['ignore', 'pipe', 'ignore'] }).toString()).result.url;
    const browser = await chromium.launch();
    page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await wait(5000);
    await go('/lightning/app/c__Amemi_CRM', 5000);
    for (const [id, fn] of Object.entries(TESTS)) {
        if (only.length && !only.includes(id)) continue;
        try {
            const r = await fn();
            results[id] = { ...r, ranAt: new Date().toISOString() };
            console.log(id, r.pass ? 'PASS' : 'FAIL', '-', (r.actual || '').slice(0, 160));
        } catch (e) {
            const s = await shot(id + '-error').catch(() => '');
            results[id] = { pass: false, actual: 'runner error: ' + e.message.split('\n')[0], shot: s };
            console.log(id, 'ERROR', e.message.split('\n')[0].slice(0, 200));
        }
        fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2));
    }
    await browser.close();
})().catch((e) => {
    console.error('failed:', e.message.replace(/sid=[^&\s]+/g, 'sid=REDACTED'));
    process.exit(1);
});
