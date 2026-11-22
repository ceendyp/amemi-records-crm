// Data Import Wizard (old doc Milestone 29): import data/songs-import-wizard.csv into Songs,
// matching Artist and Album by name, with a screenshot after every step.
// Usage: node wizard.js <outDir> <csvPath> [--start]   (without --start it stops before "Start Import")
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const MY = 'https://orgfarm-9c347d5537-dev-ed.develop.my.salesforce.com';
const [outDir, csvPath, mode] = process.argv.slice(2);

let n = 0;
async function snap(page, label) {
    n += 1;
    const f = `${outDir}/wizard-${String(n).padStart(2, '0')}-${label}.png`;
    await page.screenshot({ path: f });
    console.log('shot', f.split('/').pop());
}

(async () => {
    const url = JSON.parse(execSync('sf org open --target-org amemi --url-only --json', { stdio: ['ignore', 'pipe', 'ignore'] }).toString()).result.url;
    const browser = await chromium.launch();
    const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
    page.on('dialog', (d) => d.accept());
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000);

    await page.goto(MY + '/lightning/setup/DataManagementDataImporter/home', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(15000);
    await snap(page, 'setup-page');

    await page.goto(MY + '/dataImporter/dataImporter.app', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(15000);
    await snap(page, 'wizard-start');

    // Step 1: object + action + matching + file
    await page.getByText('Custom objects', { exact: false }).first().click().catch(() => {});
    await page.waitForTimeout(2000);
    await page.getByText('Songs', { exact: true }).first().click();
    await page.waitForTimeout(2000);
    await page.getByText('Add new records', { exact: true }).first().click();
    await page.waitForTimeout(2000);
    await snap(page, 'choose-object');

    const selects = await page.locator('select').evaluateAll((els) => els.map((s) => ({ id: s.id, name: s.name, options: Array.from(s.options).map((o) => o.text) })));
    console.log(JSON.stringify(selects));
    // Only the Artist lookup and the Album master-detail are matched by name (as in the old doc).
    for (const s of selects) {
        const target = s.options.find((o) => o === 'Artist Name' || o === 'Album Name');
        if (target) {
            await page.locator(`select[id="${s.id}"]`).selectOption({ label: target });
            console.log('match', target);
        }
    }
    await page.waitForTimeout(1000);
    await page.getByText('CSV', { exact: true }).first().click();
    await page.waitForTimeout(2500);
    await snap(page, 'csv-panel');
    const fileInputs = page.locator('input[type=file]');
    console.log('file inputs:', await fileInputs.count());
    await fileInputs.first().setInputFiles(csvPath, { timeout: 15000 });
    await page.waitForTimeout(3000);
    const enc = page.locator('select').filter({ hasText: 'UTF-8' }).first();
    const utf = (await enc.locator('option').allInnerTexts()).find((t) => t.includes('UTF-8'));
    if (utf) await enc.selectOption({ label: utf });
    await page.waitForTimeout(2000);
    await snap(page, 'file-and-matching');
    await page.getByText('Next', { exact: true }).last().click();
    await page.waitForTimeout(8000);
    await snap(page, 'field-mapping');
    // Manual mapping for the columns the wizard could not auto-map (old doc: "manually verify and correct").
    const mapRow = async (header, fieldLabel) => {
        const row = page.locator('tr', { has: page.getByText(header, { exact: true }) }).first();
        await row.getByText(/^(Map|Change)$/).first().click({ timeout: 8000 }).catch(async (e) => { await snap(page, 'rowfail-' + header.replace(/ /g, '')); throw e; });
        await page.waitForTimeout(2500);
        if (header === 'Song Name') await snap(page, 'map-dialog');
        // Pick the field in the dialog list (same text can also appear in the mapping table behind it).
        const title = await page.getByText('Map your field', { exact: false }).filter({ visible: true }).last().boundingBox();
        const opts = page.getByText(fieldLabel, { exact: true }).filter({ visible: true });
        let picked = false;
        for (let i = 0; i < (await opts.count()); i++) {
            const box = await opts.nth(i).boundingBox();
            if (box && title && box.x >= title.x - 5 && box.x < title.x + 480 && box.y > title.y + 60) {
                await page.mouse.click(box.x + 10, box.y + box.height / 2);
                picked = true;
                break;
            }
        }
        if (!picked) {
            await snap(page, 'fail-' + header.replace(/ /g, ''));
            throw new Error('field not found in dialog: ' + fieldLabel);
        }
        await page.waitForTimeout(800);
        // The dialog's green "Map" button: the last visible element whose whole text is "Map".
        // Row links are also called "Map"; the dialog button is the one sitting right of the dialog's Cancel button.
        const candidates = page.locator('button, a, span, input').filter({ hasText: /^\s*Map\s*$/ }).filter({ visible: true });
        let clicked = false;
        for (let i = 0; i < (await candidates.count()); i++) {
            const box = await candidates.nth(i).boundingBox();
            // inside the dialog: right of its title, and below the field list
            if (box && title && box.x > title.x + 250 && box.x < title.x + 520 && box.y > title.y + 250 && box.y < title.y + 500) {
                await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
                clicked = true;
                break;
            }
        }
        if (!clicked) throw new Error('dialog Map button not found');
        await page.waitForTimeout(2500);
        console.log('mapped', header, '->', fieldLabel);
    };
    await mapRow('Song Name', 'Song Title');
    await mapRow('Artist Name', 'Artist');
    await mapRow('Album Name', 'Album');
    await snap(page, 'field-mapping-done');
    await page.getByText('Next', { exact: true }).last().click();
    await page.waitForTimeout(6000);
    await snap(page, 'review');
    if (mode === '--start') {
        await page.getByText('Start Import', { exact: true }).last().click();
        await page.waitForTimeout(6000);
        await snap(page, 'started');
        // Old doc step: Setup > Bulk Data Load Jobs to monitor the job.
        await page.waitForTimeout(30000);
        await page.goto(MY + '/lightning/setup/AsyncApiJobStatus/home', { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(15000);
        await snap(page, 'bulk-jobs');
        // Old doc step: the records were added (Songs list).
        await page.goto(MY.replace('.my.salesforce.com', '.lightning.force.com') + '/lightning/o/Song__c/list?filterName=Recent', { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(12000);
        await snap(page, 'songs-added');
    }
    await browser.close();
})().catch((e) => {
    console.error('failed:', e.message.replace(/sid=[^&\s]+/g, 'sid=REDACTED').split('\n')[0]);
    process.exit(1);
});
