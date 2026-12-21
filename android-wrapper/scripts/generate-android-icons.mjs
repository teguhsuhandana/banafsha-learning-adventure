import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const source = path.resolve(root, "../public/banafsha-owl.webp");
const res = path.resolve(root, "android/app/src/main/res");
await fs.access(source);

const legacySizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [density, size] of Object.entries(legacySizes)) {
  const dir = path.join(res, `mipmap-${density}`);
  await fs.mkdir(dir, { recursive: true });
  const png = await sharp(source).resize(size, size, { fit: "contain", background: { r: 16, g: 20, b: 28, alpha: 1 } }).png().toBuffer();
  await fs.writeFile(path.join(dir, "ic_launcher.png"), png);
  await fs.writeFile(path.join(dir, "ic_launcher_round.png"), png);
}

const foregroundDir = path.join(res, "drawable");
await fs.mkdir(foregroundDir, { recursive: true });
const foreground = await sharp(source)
  .resize(344, 344, { fit: "contain" })
  .extend({ top: 44, bottom: 44, left: 44, right: 44, background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();
await fs.writeFile(path.join(foregroundDir, "ic_launcher_foreground.png"), foreground);

const valuesDir = path.join(res, "values");
await fs.mkdir(valuesDir, { recursive: true });
await fs.writeFile(path.join(valuesDir, "ic_launcher_background.xml"),
  '<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#10141C</color></resources>\n');

const adaptiveDir = path.join(res, "mipmap-anydpi-v26");
await fs.mkdir(adaptiveDir, { recursive: true });
const adaptive = `<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@drawable/ic_launcher_foreground"/></adaptive-icon>\n`;
await fs.writeFile(path.join(adaptiveDir, "ic_launcher.xml"), adaptive);
await fs.writeFile(path.join(adaptiveDir, "ic_launcher_round.xml"), adaptive);
console.log("Generated BANAFSHA owl launcher icons from public/banafsha-owl.webp");
