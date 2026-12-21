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

const legacySizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [density, size] of Object.entries(legacySizes)) {
  const dir = path.join(res, "mipmap-" + density);
  await fs.mkdir(dir, { recursive: true });
  const png = await sharp(source)
    .resize(size, size, { fit: "contain", background: { r: 16, g: 20, b: 28, alpha: 1 } })
    .png()
    .toBuffer();
  for (const name of ["ic_launcher.png", "ic_launcher_round.png"]) {
    const target = path.join(dir, name);
    await fs.writeFile(target, png);
    const meta = await sharp(target).metadata();
    if (meta.width !== size || meta.height !== size) throw new Error("Invalid launcher image: " + target);
  }
}

const drawableDir = path.join(res, "drawable");
await fs.mkdir(drawableDir, { recursive: true });
const foreground = await sharp(source)
  .resize(344, 344, { fit: "contain" })
  .extend({ top: 44, bottom: 44, left: 44, right: 44, background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();
await fs.writeFile(path.join(drawableDir, "ic_launcher_foreground.png"), foreground);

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

// Explicitly point Android at the generated BANAFSHA launcher assets.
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

console.log("Generated and verified BANAFSHA owl launcher icons (" + sourceMeta.width + "x" + sourceMeta.height + " source).");
console.log("AndroidManifest.xml now explicitly references @mipmap/ic_launcher and @mipmap/ic_launcher_round.");
