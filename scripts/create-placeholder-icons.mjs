/**
 * Crea icone placeholder con il brand color CCE.
 * Da eseguire UNA SOLA VOLTA per avere icone funzionanti subito.
 * Poi sostituisci con generate-icons.mjs usando il logo vero.
 */

import sharp from "sharp";
import { mkdirSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dest = resolve(__dirname, "..", "public", "icons");
if (!existsSync(dest)) mkdirSync(dest, { recursive: true });

const sizes = [72, 96, 128, 144, 152, 180, 192, 384, 512];

// SVG dell'icona placeholder: cerchio verde brand con "CCE" bianco
function makeSvg(size) {
  const r = size / 2;
  const fontSize = Math.round(size * 0.28);
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      <circle cx="${r}" cy="${r}" r="${r}" fill="#1e6041"/>
      <text
        x="${r}" y="${r}"
        dominant-baseline="central"
        text-anchor="middle"
        font-family="Arial,sans-serif"
        font-weight="900"
        font-size="${fontSize}"
        fill="white"
        letter-spacing="-1"
      >CCE</text>
    </svg>`
  );
}

for (const size of sizes) {
  const filename = size === 180 ? "apple-touch-icon.png" : `icon-${size}.png`;
  await sharp(makeSvg(size))
    .resize(size, size)
    .png()
    .toFile(resolve(dest, filename));
  console.log(`  ✅  ${filename.padEnd(22)} ${size}×${size}px`);
}

console.log("\n🎉  Icone placeholder generate! Avvia npm run dev per testare.\n");
