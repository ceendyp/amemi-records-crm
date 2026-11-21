// Open a Lightning dashboard, press Refresh, wait, screenshot (1920x1080). Then the reports.
// Usage: node shoot-dashboard.js <outDir> <dashboardId> [name=reportId ...]
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const LIGHTNING = 'https://orgfarm-9c347d5537-dev-ed.develop.lightning.force.com';
const [outDir, dashId, ...reports] = process.argv.slice(2);

async function clickInAnyFrame(page, selector) {
    for (const f of page.frames()) {
        const el = f.locator(selector).first();
        if (await el.count()) {
            await el.click().catch(() => {});
            return true;
        }
    }
    return false;
}

(async () => {
    const url = JSON.parse(execSync('sf org open --target-org amemi --url-only --json', { stdio: ['ignore', 'pipe', 'ignore'] }).toString()).result.url;
    const browser = await chromium.launch();
    const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000);
    await page.goto(LIGHTNING + '/lightning/app/c__Amemi_CRM', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(6000);

    await page.goto(`${LIGHTNING}/lightning/r/Dashboard/${dashId}/view`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(15000);
    const clicked = await clickInAnyFrame(page, 'button:has-text("Refresh")');
    console.log('refresh clicked:', clicked);
    await page.waitForTimeout(15000);
    await page.screenshot({ path: `${outDir}/dashboard.png` });
    console.log('saved dashboard');

    for (const r of reports) {
        const [name, id] = r.split('=');
        await page.goto(`${LIGHTNING}/lightning/r/Report/${id}/view`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(15000);
        await page.screenshot({ path: `${outDir}/${name}.png` });
        console.log('saved', name);
    }
    await browser.close();
})().catch((e) => {
    console.error('failed:', e.message.replace(/sid=[^&\s]+/g, 'sid=REDACTED'));
    process.exit(1);
});
