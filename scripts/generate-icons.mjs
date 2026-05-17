/**
 * Genera tutte le icone PWA dalla sorgente.
 *
 * Setup:
 *   1. Assicurati che public/icons/ccefoto.jpg esista
 *   2. Esegui: npm run generate-icons
 */

import sharp from "sharp";
import { existsSync, mkdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const dest = resolve(root, "public", "icons");

// Cerca la sorgente: prima ccefoto.jpg, poi icon-source.png
const candidates = ["ccefoto.jpg", "icon-source.png"].map((f) =>
  resolve(root, "public", "icons", f)
);
const src = candidates.find(existsSync);

if (!src) {
  console.error(
    "\n❌  Immagine sorgente non trovata.\n" +
      "    Salva il logo CCE in:  public/icons/ccefoto.jpg\n" +
      "    Poi riesegui:          npm run generate-icons\n"
  );
  process.exit(1);
}

if (!existsSync(dest)) mkdirSync(dest, { recursive: true });

const icons = [
  { file: "icon-72.png", size: 72 },
  { file: "icon-96.png", size: 96 },
  { file: "icon-128.png", size: 128 },
  { file: "icon-144.png", size: 144 },
  { file: "icon-152.png", size: 152 },
  { file: "apple-touch-icon.png", size: 180 },
  { file: "icon-192.png", size: 192 },
  { file: "icon-384.png", size: 384 },
  { file: "icon-512.png", size: 512 },
];

console.log("\n🔄  Generazione icone in corso...\n");

for (const { file, size } of icons) {
  await sharp(src)
    .resize(size, size, {
      fit: "contain",
      background: { r: 255, g: 255, b: 255, alpha: 0 },
    })
    .png()
    .toFile(resolve(dest, file));

  console.log(`  ✅  ${file.padEnd(22)} ${size}×${size}px`);
}

console.log("\n🎉  Icone generate con successo!\n");
