// Amemi CRM document screenshots: replaces the old doc's screenshots one by one (1920x1080).
// Usage: node capture.js <shots.js> <outDir> [no ...]
// Each shot: { no, url, wait, frameScroll, click, frameClick, dblclickCanvas, note }
//   url: path on the Lightning domain ("/lightning/...") or a full URL
//   frameScroll: text inside the Setup iframe to scroll into view before the shot
//   click / frameClick: text to click first (page / inside the Setup iframe)
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const L = 'https://orgfarm-9c347d5537-dev-ed.develop.lightning.force.com';
const [shotsFile, outDir, ...only] = process.argv.slice(2);
const shots = require(path.resolve(shotsFile));
fs.mkdirSync(outDir, { recursive: true });

function frontdoor() {
    return JSON.parse(execSync('sf org open --target-org amemi --url-only --json', { stdio: ['ignore', 'pipe', 'ignore'] }).toString()).result.url;
}

async function setupFrame(page) {
    for (let i = 0; i < 20; i++) {
        const f = page.frames().find((fr) => /salesforce-setup\.com|my\.salesforce\.com|force\.com/.test(fr.url()) && fr !== page.mainFrame() && !/sessionserver|login\./.test(fr.url()));
        if (f) return f;
        await page.waitForTimeout(500);
    }
    return null;
}

(async () => {
    const browser = await chromium.launch();
    const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
    // Flow Builder asks "Leave page?" (beforeunload) when navigating away: accept that one, dismiss others.
    page.on('dialog', (d) => (d.type() === 'beforeunload' ? d.accept() : d.dismiss()));
    await page.goto(frontdoor(), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000);
    await page.goto(L + '/lightning/app/c__Amemi_CRM', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(6000);
    const log = [];
    for (const s of shots) {
        if (only.length && !only.includes(String(s.no))) continue;
        try {
            const url = s.url.startsWith('http') ? s.url : L + s.url;
            await page.goto(url, { waitUntil: 'domcontentloaded' });
            await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
            await page.waitForTimeout(s.wait || 7000);
            if (s.frameSelectorClick) {
                let ok = false;
                for (let tries = 0; tries < 10 && !ok; tries++) {
                    for (const fr of page.frames()) {
                        const el = fr.locator(s.frameSelectorClick).filter({ visible: true }).first();
                        if (await el.count().catch(() => 0)) {
                            await el.click({ timeout: 10000 });
                            ok = true;
                            break;
                        }
                    }
                    if (!ok) await page.waitForTimeout(1500);
                }
                if (!ok) throw new Error('frameSelectorClick not found: ' + s.frameSelectorClick);
                await page.waitForTimeout(s.afterClick || 6000);
            }
            if (s.mouseClick) {
                await page.mouse.click(s.mouseClick[0], s.mouseClick[1]);
                await page.waitForTimeout(s.afterClick || 2500);
            }
            if (s.selectorClick) {
                await page.locator(s.selectorClick).filter({ visible: true }).first().click({ timeout: 10000 });
                await page.waitForTimeout(s.afterClick || 3000);
            }
            if (s.anyFrameClick) {
                let done = false;
                for (const fr of page.frames()) {
                    const el = fr.getByText(s.anyFrameClick, { exact: true }).first();
                    if (await el.count()) {
                        await el.click({ timeout: 10000 }).catch(() => {});
                        done = true;
                        break;
                    }
                }
                console.log('anyFrameClick', s.anyFrameClick, done);
                await page.waitForTimeout(s.afterClick || 15000);
            }
            if (s.click) {
                await page.getByText(s.click, { exact: true }).filter({ visible: true }).first().click({ timeout: 10000 });
                await page.waitForTimeout(s.afterClick || 5000);
            }
            if (s.frameClick || s.frameScroll) {
                const f = await setupFrame(page);
                if (s.frameClick) {
                    // Click the first visible match in any frame (Setup pages can keep stale iframes around).
                    let clicked = false;
                    for (let tries = 0; tries < 10 && !clicked; tries++) {
                        for (const fr of page.frames()) {
                            const el = fr.getByText(s.frameClick, { exact: true }).filter({ visible: true }).first();
                            if (await el.count().catch(() => 0)) {
                                await el.click({ timeout: 10000 });
                                clicked = true;
                                break;
                            }
                        }
                        if (!clicked) await page.waitForTimeout(1500);
                    }
                    if (!clicked) throw new Error('frameClick not found: ' + s.frameClick);
                    await page.waitForTimeout(s.afterClick || 6000);
                }
                const f2 = (await setupFrame(page)) || f;
                if (f2 && s.frameScroll) {
                    await f2.getByText(s.frameScroll, { exact: false }).first().evaluate((el) => el.scrollIntoView({ block: 'start' }));
                    await page.waitForTimeout(1500);
                }
            }
            // Close first-run popovers (e.g. "Customize Your Flow Builder Experience").
            for (const t of ['Customize Your Flow Builder', 'Welcome to']) {
                const pop = page.locator('section, div[role="dialog"]').filter({ hasText: t }).filter({ visible: true }).last();
                if (await pop.count()) {
                    await pop.locator('button[title="Close"], button[aria-label*="Close"], button:has-text("Close")').first().click({ timeout: 3000 }).catch(() => {});
                    await page.waitForTimeout(800);
                }
            }
            // Einstein / feature tips with a "Got It" button.
            const gotIt = page.getByRole('button', { name: 'Got It', exact: true }).filter({ visible: true });
            if (await gotIt.count()) {
                await gotIt.first().click({ timeout: 3000 }).catch(() => {});
                await page.waitForTimeout(800);
            }
            if (s.canvasClick) {
                await page.getByText(s.canvasClick, { exact: true }).filter({ visible: true }).first().click({ timeout: 10000 });
                await page.waitForTimeout(3000);
            }
            // Tips and tours that pop up late: dismiss them right before the shot (any frame).
            await page.waitForTimeout(1500);
            for (const fr of page.frames()) {
                for (const label of ['Got It', 'No Thanks', 'Maybe Later', 'Dismiss', 'Not Now']) {
                    const b = fr.getByRole('button', { name: label, exact: true }).filter({ visible: true });
                    if (await b.count().catch(() => 0)) {
                        await b.first().click({ timeout: 3000 }).catch(() => {});
                        await page.waitForTimeout(700);
                    }
                }
                const tip = fr.locator('section[role="dialog"], div[role="dialog"], .slds-popover').filter({ hasText: /Unlock new flexibility|quick tour|Ask Einstein/i }).filter({ visible: true });
                if (await tip.count().catch(() => 0)) {
                    await tip.first().locator('button[title*="Close"], button[aria-label*="Close"], button.slds-popover__close').first().click({ timeout: 3000 }).catch(() => {});
                    await page.waitForTimeout(700);
                }
            }
            const file = path.join(outDir, `doc-${String(s.no).padStart(3, '0')}.png`);
            await page.screenshot({ path: file });
            log.push({ no: s.no, file: path.basename(file), note: s.note || '' });
            console.log('ok', s.no, s.note || '');
        } catch (e) {
            console.log('FAIL', s.no, e.message.split('\n')[0].slice(0, 160));
            log.push({ no: s.no, error: e.message.split('\n')[0] });
        }
    }
    fs.writeFileSync(path.join(outDir, `capture-log-${Date.now()}.json`), JSON.stringify(log, null, 1));
    await browser.close();
})().catch((e) => {
    console.error('failed:', e.message.replace(/sid=[^&\s]+/g, 'sid=REDACTED'));
    process.exit(1);
});
