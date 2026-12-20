// Keep the private original outside the repository. The crop is registered
// to the existing hand-traced silhouette in the engraving worker.
import sharp from "sharp";

const input = process.argv[2];
if (!input) throw new Error("Provide the path to the original portrait outside the site.");
const side = 862;
const disc = Buffer.from(`<svg width="${side}" height="${side}" xmlns="http://www.w3.org/2000/svg">
  <circle cx="431" cy="431" r="431" fill="white"/>
</svg>`);

await sharp(input)
  .extract({ left: 257, top: 394, width: side, height: side })
  .composite([{ input: disc, blend: "dest-in" }])
  .webp({ quality: 94, alphaQuality: 100, effort: 6 })
  .toFile("components/portrait.webp");
