/* eslint-disable @typescript-eslint/no-require-imports */
// Optional browser pass on a fresh export. All requests stay in the fixture.
// No running preview server, Google session or Spotify account is used.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../out");
const site = "https://portfolio.test";
const errors = [];

async function check(page) {
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(8000);
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== site) return route.abort();
    const pathname = decodeURIComponent(url.pathname);
    const file = path.resolve(root, "." + pathname, pathname.endsWith("/") ? "index.html" : "");
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      errors.push("Missing " + pathname);
      return route.fulfill({ status: 404, body: "Missing" });
    }
    return route.fulfill({ path: file });
  });

  const button = name => page.getByRole("button", { name, exact: true });
  const result = selector => page.locator(selector).textContent();
  const project = async name => {
    await page.goto(site + "/work/" + name + "/");
    await page.locator(".jump-example").click();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name);
  };

  await page.goto(site + "/");
  const intro = await result(".horizon .copy p");
  assert.match(intro, /signals on a wire/);
  assert.doesNotMatch(intro, /INSAT|I study/);
  assert.match(await result("#about"), /INSAT/);
  await page.locator(".solid").click();
  await page.locator(".work-line a").click();
  await button("Systems").click();
  const filtered = await page.locator(".index-project").evaluateAll(links => links.map(a => a.pathname));
  await page.locator(".index-project").first().click();
  assert.equal(await page.locator(".turn-page").getAttribute("href"), filtered[1]);
  await page.locator(".breadcrumb a").click();
  await page.locator(".filters [aria-pressed=true]").waitFor();
  assert.equal(await result(".filters [aria-pressed=true]"), "Systems");

  await project("audito");
  assert.match(await result(".audit-verdict"), /57%.*8 of 14.*19 findings open/);
  await button("After fixes").click();
  assert.match(await result(".audit-verdict"), /100%.*14 of 14.*19 findings resolved/);
  await button("Before fixes").click();
  assert.equal(await page.locator(".audit-runs").getAttribute("open"), null);
  await page.locator(".audit-runs summary").click();
  assert.match(await result(".audit-difference"), /215\.728/);
  await page.locator(".audit-modes label").first().click();
  assert.match(await result(".audit-difference"), /-96/);

  await project("qrail");
  assert.match(await result(".dispatch-reading"), /waits 3 minutes/);
  await button("+30 min").click();
  assert.match(await result(".dispatch-reading"), /Both connections leave late/);
  await page.getByLabel("Replay time").press("End");
  await button("Restart").click();
  await button("On time").click();
  assert.match(await result(".dispatch-reading"), /Both connections run on time/);

  await project("insativity");
  for (const [stage, outcome] of [["Submit", "Pending approval"], ["Publish", "On the calendar"], ["Review", "Ready for review"], ["Archive", "In club history"]]) {
    await button(stage).click();
    assert.equal(await result(".club-event output strong"), outcome);
  }
  for (const [role, permissions] of [["Student", [false, false]], ["Moderator", [true, false]], ["Admin", [true, true]]]) {
    await page.locator("table label").filter({ hasText: role }).click();
    for (const [i, club] of ["Own club", "Another club"].entries()) {
      await button(club).click();
      assert.equal(await page.locator(".edit-result").getAttribute("data-allowed"), String(permissions[i]));
    }
  }

  await project("lumen");
  await button("Words only").click();
  await page.locator("#example input[type=range]").fill("20");
  assert.match(await result("#example output"), /Verified/);

  await page.goto(site + "/archive/");
  const input = page.getByRole("searchbox");
  for (const [term, count] of [["algebra", 3], ["analysis", 3], ["programming", 3], ["réseaux", 1], ["", 43]]) {
    await input.fill(term);
    await page.waitForFunction(n => document.querySelectorAll(".course-link").length === n, count);
  }
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", hasTouch: true });
    await check(page);
    console.log("Mobile navigation, four project demonstrations and bilingual course search passed.");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
