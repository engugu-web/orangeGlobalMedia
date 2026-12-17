import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseCarouselManifest } from '../src/data/carousel.js';

const origin = 'https://engugu-web.github.io/orangeGlobalMedia-images/';
const directory = new URL('../src/assets/carousel/', import.meta.url);
const snapshot = new URL('../src/data/carouselSnapshot.json', import.meta.url);
async function download(path) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(new URL(path, origin), { cache: 'no-store', signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error(`Carousel download failed (${response.status})`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) { lastError = error; }
  }
  throw lastError;
}
const manifest = JSON.parse((await download(`manifest.json?v=${Date.now()}`)).toString('utf8'));
parseCarouselManifest(manifest);
const files = [...new Set(manifest.images.map(({ src }) => src.slice('images/'.length)))];
await mkdir(directory, { recursive: true });
// Validate every image before replacing the snapshot, so a failed sync keeps the previous set usable.
for (const name of files) {
  const destination = new URL(name, directory);
  let bytes;
  try { bytes = await readFile(destination); } catch {}
  if (!bytes || createHash('sha256').update(bytes).digest('hex') !== name.split('.')[0]) bytes = await download(`images/${name}`);
  if (!bytes.length || bytes.length > 8 * 1024 * 1024 || createHash('sha256').update(bytes).digest('hex') !== name.split('.')[0]) {
    throw new Error(`Invalid published carousel image: ${name}`);
  }
  await writeFile(destination, bytes);
}
await writeFile(snapshot, JSON.stringify({ version: 1, images: manifest.images.map(({ src }) => ({ src })) }, null, 2) + '\n');
// Remove only validated content-addressed image files in this dedicated directory.
for (const entry of await readdir(directory, { withFileTypes: true })) {
  if (entry.isFile() && /^[a-f0-9]{64}\.(png|jpe?g|webp|avif)$/.test(entry.name) && !files.includes(entry.name)) {
    await unlink(new URL(entry.name, directory));
  }
}
console.log(`Bundled ${manifest.images.length} published carousel images in ${fileURLToPath(directory)}.`);
