import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
for (const file of ['public/social/en.png', 'public/social/vi.png', 'src/app/apple-icon.png']) {
  const filename = path.join(root, file);
  const original = await fs.readFile(filename);
  const before = await sharp(original).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let encoder = sharp(original);
  const stats = await encoder.stats();
  if (stats.isOpaque) encoder = encoder.removeAlpha();
  const optimized = await encoder.png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();
  const after = await sharp(optimized).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (before.info.width !== after.info.width || before.info.height !== after.info.height || !before.data.equals(after.data)) throw new Error(`Pixels changed: ${file}`);
  if (optimized.length < original.length) await fs.writeFile(filename, optimized);
  console.log(`${file}: ${original.length} → ${Math.min(original.length, optimized.length)} bytes; identical decoded pixels`);
}
