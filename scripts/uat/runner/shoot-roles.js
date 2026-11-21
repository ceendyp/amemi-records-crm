// Roles page: click "Set Up Roles", then "Expand All", then screenshot (1920x1080).
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const LIGHTNING = 'https://orgfarm-9c347d5537-dev-ed.develop.lightning.force.com';
const out = process.argv[2];

(async () => {
    const url = JSON.parse(execSync('sf org open --target-org amemi --url-only --json', { stdio: ['ignore', 'pipe', 'ignore'] }).toString()).result.url;
    const browser = await chromium.launch();
    const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000);
    await page.goto(LIGHTNING + '/lightning/setup/Roles/home', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(9000);
    const frame = page.frameLocator('iframe').first();
    await frame.locator('input[value="Set Up Roles"]').click();
    await page.waitForTimeout(6000);
    await frame.locator('a:has-text("Expand All")').first().click().catch(() => {});
    await page.waitForTimeout(5000);
    await page.screenshot({ path: out });
    console.log('saved roles');
    await browser.close();
})().catch((e) => {
    console.error('failed:', e.message.replace(/sid=[^&\s]+/g, 'sid=REDACTED'));
    process.exit(1);
});
