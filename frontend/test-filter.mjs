import { chromium } from "playwright-core";

const browser = await chromium.launch({
  executablePath: "/nix/store/j5jzyirg5xsmiikjy2bpnwhnn2l78dby-chromium-158.0.8127.36/bin/chromium",
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
const logs = [];
page.on("console", (m) => logs.push(`[console:${m.type()}] ${m.text()}`));
page.on("pageerror", (e) => logs.push(`[pageerror] ${e.stack || e.message}`));

await page.goto("http://127.0.0.1:4799/github-links", { waitUntil: "networkidle" });

const rowsBefore = await page.$$eval("#github-links-table tbody tr", (rows) => rows.length);

await page.click('[data-island="filter"] input');
await page.keyboard.type("alpha", { delay: 20 });
await page.waitForTimeout(300);

const hiddenAfter = await page.$$eval("#github-links-table tbody tr.hidden", (rows) => rows.length);
const shownText = await page.$eval('[data-island="filter"] span', (el) => el.textContent);
const visibleTexts = await page.$$eval(
  "#github-links-table tbody tr:not(.hidden)",
  (rows) => rows.map((r) => r.dataset.search)
);

console.log(JSON.stringify({ rowsBefore, hiddenAfter, shownText, visibleTexts, logs }, null, 2));
await browser.close();
