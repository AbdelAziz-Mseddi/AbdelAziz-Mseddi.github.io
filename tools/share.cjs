/* eslint-disable @typescript-eslint/no-require-imports */
// Offline card renderer. The published JPEGs are checked in. Regeneration
// needs Playwright with Chromium, independently of the Next production build.
const { chromium } = require("playwright");
const { mkdirSync, readFileSync } = require("node:fs");
const { projects } = require("../content/projects.json");

const subject = {
  audito: "TuniHack winner · Security audits",
  qrail: "Rail dispatch · Top 11 of 85",
  insativity: "Club events and feedback",
  "logz-fraudec": "Reviewing cyber claims",
  "cr3m3-brul33": "Securinets · Hardware CTF winner",
  "tutoring-manager": "Backend for tutors",
  lumen: "Voice and content verification",
  "sockets-tp": "Concurrent servers in C",
  "driveguard-ai": "Top 10 · Live driving dashboard",
  "pharmacy-management": "Stock and supplier reports",
  devify: "Matching reviewers to pull requests",
  drose: "Offline playlists · CLI v1.2.0",
  "campus-connect": "Campus bike sharing",
};
const asset = (file, type) =>
  "data:" + type + ";base64," + readFileSync("public/" + file).toString("base64");
const style = `
  @font-face{font-family:Geist;src:url(${asset("type/sans.woff2","font/woff2")});font-weight:100 900}
  @font-face{font-family:Jet;src:url(${asset("type/mono.woff2","font/woff2")})}
  body{margin:0;background:#08090b;color:#faf6ec;font-family:Geist;overflow:hidden}
  main{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding-left:72px}
  header,footer{position:absolute;left:76px;text-transform:uppercase;font:19px Jet;letter-spacing:.12em}
  header{top:58px;display:flex;align-items:center;gap:31px}
  header img{width:80px}
  footer{bottom:60px;color:#efae7d}
  .art{position:absolute;top:50%;width:700px;left:533px;transform:translateY(-50%);mask-image:linear-gradient(90deg,transparent,#000 15%)}
  .home .art{width:1170px;left:308px;transform:translateY(-50%) rotate(-13deg);mask-image:linear-gradient(90deg,transparent 4%,black 29%)}
  h1{font-weight:535;font-size:102px;max-width:525px;line-height:.98;letter-spacing:-.067em;margin:0;text-wrap:balance}
  h1 b{color:#ffac70;font-weight:inherit}
  .home h1{font-size:118px}
  .driveguard-ai h1{font-size:92px}
  .sockets-tp h1{font-size:80px;text-wrap:wrap}
  .archive{background:#f0e8d8;color:#1a1714}
  .archive footer,.archive b{color:#a23f19}
  .archive header img{filter:brightness(.22)}
  svg{position:absolute;right:22px;top:37px;width:555px;color:#bd4d25}
`;
const books = '<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width=".6">' +
  Array.from({length:36}, (_,i)=>`<ellipse cx="100" cy="100" rx="39" ry="91" transform="rotate(${i*5} 100 100)"/>`).join("") +
  '<circle cx="100" cy="100" r="97" stroke-dasharray="1 3"/><path d="M95 100h10m-5-5v10"/></svg>';
const pages = [
  { id:"home", title:"AbdelAziz Mseddi", image:"orbit-6.webp", label:"AI engineer · Tunis" },
  { id:"archive", title:"Course archive", label:"INSAT · MPI & GL" },
  ...projects.map(({id,title,tier})=>({
    id, title, label:subject[id], image:(tier==="featured" ? "" : "plates/")+id+".webp"
  }))
];

async function render() {
  mkdirSync("public/share", { recursive:true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width:1200,height:630 } });
    for (const {id, title, label, image} of pages) {
      const art = image ? `<img class="art" src="${asset(image,"image/webp")}">` : books;
      await page.setContent(`<style>${style}</style><body class="${id}">${art}<main>
        <header><img src="${asset("mark.svg","image/svg+xml")}">${id==="home"?"Portfolio":"AbdelAziz Mseddi"}</header>
        <h1></h1><footer></footer></main></body>`);
      await page.evaluate(async ({title,label}) => {
        const heading = document.querySelector("h1");
        heading.textContent = title;
        heading.appendChild(document.createElement("b")).textContent = ".";
        document.querySelector("footer").textContent = label;
        await document.fonts.ready;
        let size = parseFloat(getComputedStyle(heading).fontSize);
        while ((heading.scrollWidth>530 || heading.offsetHeight>303) && size>54) heading.style.fontSize = --size+"px";
      }, {title,label});
      await page.screenshot({path:"public/share/"+id+".jpg",quality:90});
    }
  } finally { await browser.close(); }
}
render().catch(error=>{ console.error(error); process.exitCode=1; });
