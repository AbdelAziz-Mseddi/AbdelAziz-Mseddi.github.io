// Static export has no image optimization server. Keep full plates for 3D
// and print, and ship lighter copies for the three small homepage previews.
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

await mkdir("public/previews", { recursive: true });
for (const slug of ["audito", "qrail", "insativity"]) {
  for (const width of [384, 880]) {
    await sharp(`public/${slug}.webp`)
      .resize({ width }).webp({ quality: 87, effort: 5 })
      .toFile(`public/previews/${slug}-${width}.webp`);
  }
}
