// Amemi CRM screenshot helper.
// Usage: node shoot.js <outDir> <name>=<path> [<name>=<path> ...]
// Logs in with the sf CLI session (frontdoor URL). The URL holds a session token,
// so it is never printed or written to disk.
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ORG = 'amemi';
const LIGHTNING = 'https://orgfarm-9c347d5537-dev-ed.develop.lightning.force.com';

function frontdoorUrl() {
    const raw = execSync(`sf org open --target-org ${ORG} --url-only --json`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    return JSON.parse(raw).result.url;
}

async function settle(page, extraMs) {
    await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(extraMs);
}

(async () => {
    const [outDir, ...targets] = process.argv.slice(2);
    fs.mkdirSync(outDir, { recursive: true });
    const browser = await chromium.launch();
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(frontdoorUrl(), { waitUntil: 'domcontentloaded' });
    await settle(page, 4000);
    await page.goto(LIGHTNING + '/lightning/app/c__Amemi_CRM', { waitUntil: 'domcontentloaded' });
    await settle(page, 6000);

    for (const t of targets) {
        const i = t.indexOf('=');
        const name = t.slice(0, i);
        const target = t.slice(i + 1);
        await page.goto(LIGHTNING + target, { waitUntil: 'domcontentloaded' });
        await settle(page, 7000);
        const file = path.join(outDir, name + '.png');
        await page.screenshot({ path: file });
        console.log('saved', name);
    }
    await browser.close();
})().catch((e) => {
    console.error('screenshot failed:', e.message.replace(/sid=[^&\s]+/g, 'sid=REDACTED'));
    process.exit(1);
});
