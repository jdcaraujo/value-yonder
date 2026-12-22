// Writes the phone (/small/, 800px) and grid (/mini/, 320px) versions of every gallery
// photo from its /thumb/ file. Run after adding photos: node scripts/make-photo-sizes.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.join(process.cwd(), "public", "seeing");
const TIERS = { small: { width: 800, quality: 62 }, mini: { width: 320, quality: 65 } };

for (const gallery of fs.readdirSync(ROOT)) {
  const thumbs = path.join(ROOT, gallery, "thumb");
  if (!fs.existsSync(thumbs)) continue;
  for (const [tier, { width, quality }] of Object.entries(TIERS)) {
    const dir = path.join(ROOT, gallery, tier);
    fs.mkdirSync(dir, { recursive: true });
    let bytes = 0;
    for (const file of fs.readdirSync(thumbs)) {
      const { size } = await sharp(path.join(thumbs, file)).resize({ width, withoutEnlargement: true }).webp({ quality }).toFile(path.join(dir, file));
      bytes += size;
    }
    console.log(`${gallery}/${tier}: ${Math.round(bytes / 1024)} KB`);
  }
}
