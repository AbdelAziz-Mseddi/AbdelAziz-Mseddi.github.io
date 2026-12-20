// Inspect the exported files that Pages will receive, including public assets
// and client chunks which may never appear in the rendered page.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const read = file => readFileSync(join("out", file), "utf8");
const files = readdirSync("out", { recursive: true });
const pages = files.filter(path => path.endsWith("index.html") && !["404/index.html", "_not-found/index.html"].includes(path));
const paths = new Map(pages.map(path => ["/" + path.slice(0, -10), read(path)]));
const base = "https://abdelaziz-mseddi.github.io";
const sitemap = read("sitemap.xml");

for (const path of files) {
  assert(!/portrait\.(jpg|txt)$|nostalgic-old-piano-song|afterglow\.mp3/i.test(path), path);
  if (/\.(js|html|txt)$/.test(path)) {
    assert.doesNotMatch(read(path), /\bconfidential["']?:|GH_STATS_TOKEN|\/home\/dragoula\//, path);
  }
}
const cards = new Set();
for (const [path, html] of paths) {
  assert(html.includes(`rel="canonical" href="${base}${path}"`), path + " canonical");
  for (const field of ["og:image", "twitter:image"]) {
    const src = html.match(new RegExp(`(?:property|name)="${field}" content="([^"]+)"`))?.[1];
    assert(src?.startsWith(base + "/share/"), path + " " + field);
    assert(existsSync(join("out", new URL(src).pathname)), src);
    cards.add(src);
  }
  if (path === "/kenz/") {
    assert(html.includes('content="noindex'), path);
    assert(!sitemap.includes(base + path));
  } else {
    assert(sitemap.includes(`<loc>${base}${path}</loc>`), path);
  }
  for (const [, href] of html.matchAll(/\s(?:href|src)="([/#][^"]*)"/g)) {
    const url = new URL(href, base + path);
    const page = paths.get(url.pathname);
    assert(page || existsSync(join("out", url.pathname)), path + " → " + href);
    if (page && url.hash) assert(page.includes(`id="${url.hash.slice(1)}"`), path + " → " + href);
  }
}
assert(paths.has("/") && paths.has("/archive/") && paths.has("/kenz/"));
const { projects } = JSON.parse(readFileSync("content/projects.json", "utf8"));
for (const { id } of projects) assert(paths.has(`/work/${id}/`), id);
assert.equal(cards.size, projects.length + 2);
console.log(`Verified ${paths.size} pages, ${cards.size} share images, internal links and export exclusions.`);
