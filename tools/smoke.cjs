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

// A deterministic Spotify controller covers blocked loading and autoplay,
// automatic and manual photo changes, pause intent and the main score hand-off.
async function checkGallery(page) {
  let rejectScript = true;
  await page.route("https://open.spotify.com/embed/iframe-api/v1", route => {
    if (rejectScript) {
      rejectScript = false;
      return route.abort();
    }
    return route.fulfill({ contentType: "application/javascript", body: `
      let blockFirstPlay = true;
      window.onSpotifyIframeApiReady({ createController(slot, options, callback) {
        const events = {};
        const frame = document.createElement("iframe");
        frame.dataset.uri = options.uri;
        slot.replaceWith(frame);
        function update(position, isPaused) {
          events.playback_update({ data: { isPaused, isBuffering: false, position, duration: 30000 } });
        }
        function start() {
          if (blockFirstPlay) {
            blockFirstPlay = false;
            return Promise.reject(new Error("Autoplay denied"));
          }
          events.playback_started();
          update(7500, false);
        }
        window.finishPreview = (paused = false) => update(30000, paused);
        callback({
          play: start, resume: start,
          pause() { update(7500, true) },
          destroy() { frame.remove() },
          addListener(name, fn) { events[name] = fn; if (name === "ready") requestAnimationFrame(fn) }
        });
      }});
    ` });
  });

  await page.goto(site + "/#gallery");
  const viewer = page.locator(".viewer[open]");
  const status = value => viewer.locator(`[data-status="${value}"]`).waitFor();
  const player = viewer.locator(".spotify-embed iframe");
  const track = () => player.getAttribute("data-uri");
  const cover = scope => scope.locator(".vinyl-label").evaluate(label => label.style.backgroundImage);
  const toggle = () => viewer.locator(".vinyl-toggle").click();
  const mainPlaying = () => page.waitForFunction(() => {
    const audio = document.querySelector("audio");
    return !audio.paused && audio.volume === 1;
  });
  await page.locator("[data-score-toggle]").first().click();
  await mainPlaying();
  await page.locator(".still").tap();
  await status("unavailable");
  await toggle();
  await status("blocked");
  const initial = await track();
  await page.evaluate(() => window.finishPreview());
  await status("blocked");
  assert.equal(await track(), initial);
  await toggle();
  await status("playing");
  await page.waitForFunction(() => document.querySelector("audio").paused);
  assert.equal(await viewer.locator("progress").evaluate(p => p.position), .25);
  await toggle();
  await status("paused");
  await page.evaluate(() => window.finishPreview(true));
  await status("paused");
  assert.equal(await track(), initial);
  await page.keyboard.press("ArrowRight");
  await status("paused");
  assert.notEqual(await track(), initial);
  await page.context().setOffline(true);
  await status("offline");
  await page.context().setOffline(false);
  await toggle();
  await status("paused");
  await toggle();
  await status("playing");

  // Run the whole reel, including the wrap from photograph six to one.
  const tracks = new Set();
  const covers = new Set();
  const first = await track();
  for (let i = 0; i < 6; i++) {
    const uri = await track();
    tracks.add(uri);
    const art = await cover(viewer);
    assert.match(art, /https:\/\/image-cdn-\w+\.spotifycdn\.com\/image\//);
    assert.equal(await cover(page.locator(".needle-link")), art);
    covers.add(art);
    assert((await viewer.locator(".record-link").getAttribute("href")).endsWith(uri.split(":").pop()));
    assert.equal(await player.evaluate(f => f.parentElement.inert), true);
    const number = Number((await viewer.locator(".frame-count").textContent()).split("/")[0]);
    await page.evaluate(paused => {
      window.previousEnd = window.finishPreview;
      window.previousEnd(paused);
      window.previousEnd(paused);
    }, i % 2 === 0);
    await viewer.getByText(String(number % 6 + 1).padStart(2, "0") + " / 06", { exact: true }).waitFor();
    await status("playing");
    await page.evaluate(() => window.previousEnd());
    assert(await page.locator("audio").evaluate(audio => audio.paused));
    assert(await viewer.locator(".vinyl-toggle").evaluate(button => button === document.activeElement));
  }
  assert.equal(tracks.size, 6);
  assert.equal(covers.size, 6);
  assert.equal(await track(), first);
  await viewer.getByRole("button", { name: "Next frame" }).click();
  await status("playing");
  assert.notEqual(await track(), first);
  await page.keyboard.press("Escape");
  await page.locator(".viewer-audio").waitFor({ state: "detached" });
  await mainPlaying();
  await page.evaluate(() => window.finishPreview());
  assert.equal(await viewer.count(), 0);
  await page.locator("[data-score-toggle]").first().click();
  await page.locator(".needle-link").click();
  await status("playing");
  await viewer.locator(".close-study").click();
  await page.locator(".viewer-audio").waitFor({ state: "detached" });
  assert(await page.locator("audio").evaluate(audio => audio.paused));
}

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

  await page.goto(site + "/?source=smoke");
  const intro = await result(".horizon .copy p");
  assert.match(intro, /signals on a wire/);
  assert.doesNotMatch(intro, /INSAT|I study/);
  assert.match(await result("#about"), /INSAT/);
  await button("Menu").click();
  await page.locator("#contents a:focus").waitFor();
  await page.keyboard.press("Control+k");
  await page.getByRole("dialog", { name: "Command terminal" }).waitFor();
  await page.keyboard.press("Escape");
  await page.locator(".menu:focus").waitFor();

  await page.locator(".solid").click();
  await page.waitForURL(site + "/?source=smoke#work");
  await page.evaluate(() => window.scrollTo(0, 0));
  await button("Menu").click();
  await page.locator("#contents a").first().click();
  await page.waitForFunction(() => document.getElementById("work").getBoundingClientRect().top < 120);
  await page.locator(".work-line a").click();
  await page.waitForURL(site + "/?source=smoke#directory");
  await button("Systems").click();
  const filtered = await page.locator(".index-project").evaluateAll(links => links.map(a => a.pathname));
  await page.locator(".index-project").first().click();
  assert.equal(await page.locator(".turn-page").getAttribute("href"), filtered[1]);
  await page.goBack();
  await page.locator("#directory").waitFor();
  assert.equal(await result(".filters [aria-pressed=true]"), "Systems");
  await page.goForward();
  await page.locator(".breadcrumb a").click();
  await page.locator(".filters [aria-pressed=true]").waitFor();
  assert.equal(await result(".filters [aria-pressed=true]"), "Systems");

  await button("Security").click();
  await page.locator(".index-studies .audito").click();
  await page.locator(".breadcrumb a").click();
  await page.locator("#directory").waitFor();
  await page.goBack();
  assert.match(await result(".breadcrumb"), /Security/);
  assert.equal(await page.locator(".turn-page").count(), 0);
  await page.goForward();
  await page.locator(".case-link.audito").click();
  await page.locator(".jump-example").click();
  await page.waitForURL(site + "/work/audito/#example");
  await page.locator(".turn-page").click();
  await page.locator("article.qrail").waitFor();
  await page.goBack();
  await page.locator("article.audito #example").waitFor();
  assert.equal(new URL(page.url()).hash, "#example");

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
  assert.match(await result("#example output"), /Fake.*90%/);
  await button("Words only").click();
  assert.match(await result("#example output"), /Suspicious.*55%/);
  await page.locator("#example input[type=range]").fill("20");
  assert.match(await result("#example output"), /Verified/);

  const example = () => result("#example output");
  await project("logz-fraudec");
  assert.match(await example(), /Low risk · 41 points/);
  await page.getByRole("slider", { name: "Tampering score" }).fill("90");
  assert.match(await example(), /High risk · 90 points/);
  await button("Check the clocks").click();
  await button("Clocks aligned").click();
  assert.match(await example(), /three minutes after/);

  await project("cr3m3-brul33");
  await page.getByRole("slider", { name: /Pulse width/ }).fill("6");
  assert.match(await example(), /75%/);

  await project("tutoring-manager");
  assert.match(await example(), /16:00–17:00/);
  await page.getByRole("slider", { name: "Lesson duration" }).fill("90");
  await button("Link payment").click();
  assert.match(await example(), /16:00–17:30.*Payment 07/);

  await project("sockets-tp");
  const elapsed = page.getByRole("slider", { name: "Elapsed time" });
  for (const [time, text] of [["7", /hasn’t joined/], ["8", /Both clients are receiving/], ["60", /still streaming/], ["68", /full minute/]]) {
    await elapsed.fill(time);
    assert.match(await example(), text);
  }
  await button("Message boundaries").click();
  await button("TCP split").click();
  assert.match(await example(), /middle read/);
  await button("UDP").click();
  assert.match(await example(), /datagram/);

  await project("driveguard-ai");
  assert.match(await example(), /84 .* Medium risk/);
  await page.getByRole("slider", { name: "New safety score" }).fill("85");
  assert.match(await example(), /Low risk/);
  await button("Replay a drive").click();
  assert.match(await example(), /34 to 40/);
  await page.getByRole("slider", { name: /Time into drive/ }).fill("10");
  assert.match(await example(), /46 to 40/);

  await project("pharmacy-management");
  for (const [choice, counts] of [["On time", "1 late, 1 cancelled"], ["Late", "2 late, 1 cancelled"], ["Cancelled", "1 late, 2 cancelled"]]) {
    await button(choice).click();
    assert((await page.locator("#example svg").getAttribute("aria-label")).includes(counts));
  }

  await project("devify");
  for (const [setting, lead] of [["Rating only", "Amal"], ["Weight 1", "Yassine"], ["Weight 2", "Rim"]]) {
    await button(setting).click();
    assert((await example()).startsWith(lead));
  }

  await project("drose");
  await page.locator(".choices").getByText("Stop on error").click();
  assert.match(await example(), /never start/);
  await button("dRose").click();
  assert.match(await example(), /five of the six/);

  await project("campus-connect");
  await button("You first").click();
  assert.match(await example(), /0\.50 DT/);
  await button("Other rider first").click();
  assert.match(await example(), /timer keeps running/);

  await checkGallery(page);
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
    console.log("Mobile navigation, all 13 project demonstrations, photo playback and bilingual course search passed.");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
