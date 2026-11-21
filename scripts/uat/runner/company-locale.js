// Setup > Company Information > Edit: Default Locale + Currency Locale = Indonesian (Indonesia), Time Zone = Asia/Jakarta.
// Usage: node company-locale.js <outDir> [--save]
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const MY = 'https://orgfarm-9c347d5537-dev-ed.develop.my.salesforce.com';
const ORG_ID = '00DgL00000j4Wc9';
const [outDir, mode] = process.argv.slice(2);

(async () => {
    const url = JSON.parse(execSync('sf org open --target-org amemi --url-only --json', { stdio: ['ignore', 'pipe', 'ignore'] }).toString()).result.url;
    const browser = await chromium.launch();
    const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000);
    await page.goto(`${MY}/${ORG_ID}/e`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000);
    const selects = await page.locator('select').evaluateAll((els) =>
        els.map((s) => ({ id: s.id, name: s.name, label: (document.querySelector(`label[for="${s.id}"]`) || {}).innerText, value: s.value, selected: s.options[s.selectedIndex] && s.options[s.selectedIndex].text }))
    );
    console.log(JSON.stringify(selects, null, 1));
    if (mode === '--save') {
        const set = async (id, opt) => page.selectOption(`select[id="${id}"]`, opt).then(() => console.log('set', id)).catch((e) => console.log('FAIL', id, e.message.split('\n')[0]));
        await set('Addresscountry', { label: 'Indonesia' });
        await set('DefaultLocaleSidKey', { label: 'Indonesian (Indonesia)' });
        const tz = (await page.locator('select#TimeZoneSidKey option').allInnerTexts()).find((t) => t.includes('Asia/Jakarta'));
        console.log('time zone option:', tz);
        if (tz) await set('TimeZoneSidKey', { label: tz });
        const cur = await page.locator('select#DefaultCurrencyIsoCode option').allInnerTexts();
        const idr = cur.find((t) => /^Indonesian \(Indonesia\).*IDR/.test(t)) || cur.find((t) => /Indonesia.*IDR/.test(t));
        console.log('currency option:', idr);
        if (idr) await set('DefaultCurrencyIsoCode', { label: idr });
        await page.screenshot({ path: outDir + '/company-edit.png', fullPage: true });
        // Changing the currency locale opens a browser confirm(); accept it (the user asked for IDR).
        page.on('dialog', async (d) => {
            console.log('dialog:', d.message().slice(0, 200));
            await d.accept();
        });
        await page.getByRole('button', { name: 'Save', exact: true }).first().click();
        await page.waitForTimeout(5000);
        await page.screenshot({ path: outDir + '/company-saved.png', fullPage: true });
        console.log('saved:', await page.title());
    }
    await browser.close();
})().catch((e) => {
    console.error('failed:', e.message.replace(/sid=[^&\s]+/g, 'sid=REDACTED'));
    process.exit(1);
});
