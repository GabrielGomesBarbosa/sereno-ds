/**
 * Step 3 of `npm run gen:banner`: makes the PNG lighter. The browser dithers the soft colours of the background, and
 * that noise makes the file about 1 MB; link previews like it well under. Rounding every channel to a multiple of 3
 * moves a value by 1 at most (of 255), which no eye can see, and halves the file. A 256-colour palette would be
 * smaller still, but it leaves visible stripes in the gradient of the logo. Uses the `sharp` that Next.js installs.
 */
import { statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const OUT = fileURLToPath(new URL('../../apps/docs/app/opengraph-image.png', import.meta.url));
const STEP = 3;

const { data, info } = await sharp(OUT).removeAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i++) data[i] = Math.min(255, Math.round(data[i] / STEP) * STEP);
writeFileSync(OUT, await sharp(data, { raw: info }).png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer());
console.log(`compressed to ${(statSync(OUT).size / 1024).toFixed(0)} KB`);
