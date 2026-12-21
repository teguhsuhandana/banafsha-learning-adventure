import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const source = path.resolve(root, "../public/banafsha-owl.webp");
const androidRoot = path.resolve(root, "android/app/src/main");
const res = path.join(androidRoot, "res");

await fs.access(source);
const sourceMeta = await sharp(source).metadata();
if (!sourceMeta.width || !sourceMeta.height) {
  throw new Error("BANAFSHA owl source image is invalid or unreadable.");
}

// Adaptive launcher masks crop the outside edge. Keep the owl in the safe area.
const canvasSize = 432;
const owlSafeSize = 270;
const owlPng = await sharp(source)
  .resize(owlSafeSize, owlSafeSize, { fit: "contain" })
  .png()
  .toBuffer();
const foreground = await sharp({
  create: {
    width: canvasSize,
    height: canvasSize,
    channels: 4,
    background: { r: 16, g: 20, b: 28, alpha: 0 },
  },
})
  .composite([{ input: owlPng, gravity: "centre" }])
  .png()
  .toBuffer();

const drawableDir = path.join(res, "drawable");
await fs.mkdir(drawableDir, { recursive: true });
await fs.writeFile(path.join(drawableDir, "ic_launcher_foreground.png"), foreground);

const legacySizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [density, size] of Object.entries(legacySizes)) {
  const dir = path.join(res, "mipmap-" + density);
  await fs.mkdir(dir, { recursive: true });
  const png = await sharp(source)
    .resize(size, size, { fit: "contain", background: { r: 16, g: 20, b: 28, alpha: 1 } })
    .flatten({ background: { r: 16, g: 20, b: 28 } })
    .png()
    .toBuffer();
  for (const name of ["ic_launcher.png", "ic_launcher_round.png"]) {
    const target = path.join(dir, name);
    await fs.writeFile(target, png);
    const meta = await sharp(target).metadata();
    if (meta.width !== size || meta.height !== size) throw new Error("Invalid launcher image: " + target);
  }
}

const valuesDir = path.join(res, "values");
await fs.mkdir(valuesDir, { recursive: true });
await fs.writeFile(
  path.join(valuesDir, "ic_launcher_background.xml"),
  '<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#10141C</color></resources>\n'
);

const adaptiveDir = path.join(res, "mipmap-anydpi-v26");
await fs.mkdir(adaptiveDir, { recursive: true });
const adaptive = '<?xml version="1.0" encoding="utf-8"?>\n' +
  '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">' +
  '<background android:drawable="@color/ic_launcher_background"/>' +
  '<foreground android:drawable="@drawable/ic_launcher_foreground"/>' +
  '</adaptive-icon>\n';
await fs.writeFile(path.join(adaptiveDir, "ic_launcher.xml"), adaptive);
await fs.writeFile(path.join(adaptiveDir, "ic_launcher_round.xml"), adaptive);

const manifestPath = path.join(androidRoot, "AndroidManifest.xml");
let manifest = await fs.readFile(manifestPath, "utf8");
const applicationMatch = manifest.match(/<application\b[^>]*>/);
if (!applicationMatch) throw new Error("AndroidManifest.xml has no application element.");
let application = applicationMatch[0];
application = application.replace(/\sandroid:icon="[^"]*"/, "");
application = application.replace(/\sandroid:roundIcon="[^"]*"/, "");
application = application.replace(/>$/, ' android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher_round">');
manifest = manifest.replace(applicationMatch[0], application);
await fs.writeFile(manifestPath, manifest);

if (!manifest.includes('android:icon="@mipmap/ic_launcher"') ||
    !manifest.includes('android:roundIcon="@mipmap/ic_launcher_round"')) {
  throw new Error("Android manifest does not reference the BANAFSHA launcher icons.");
}

for (const item of [
  "mipmap-mdpi/ic_launcher.png",
  "mipmap-hdpi/ic_launcher.png",
  "mipmap-xhdpi/ic_launcher.png",
  "mipmap-xxhdpi/ic_launcher.png",
  "mipmap-xxxhdpi/ic_launcher.png",
  "mipmap-anydpi-v26/ic_launcher.xml",
  "mipmap-anydpi-v26/ic_launcher_round.xml",
  "drawable/ic_launcher_foreground.png",
]) {
  await fs.access(path.join(res, item));
}

console.log("BANAFSHA owl launcher assets generated and verified.");
console.log("Source: " + sourceMeta.width + "x" + sourceMeta.height + "; adaptive foreground: " + canvasSize + "x" + canvasSize + ".");
console.log("AndroidManifest.xml explicitly selects the BANAFSHA launcher icons.");
