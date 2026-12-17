import snapshot from './carouselSnapshot.json';
import { parseCarouselManifest } from './carousel';

const assets = import.meta.glob('../assets/carousel/*', { eager: true, query: '?url', import: 'default' });
const localUrls = new Map(Object.entries(assets).map(([path, url]) => [`/carousel/images/${path.split('/').pop()}`, url]));
const snapshotKey = snapshot.images.map(({ src }) => src).join('|');
const storageKey = 'ogm-carousel-manifest-v1';
let latestManifest;

export function resolveCarouselSlides(manifest) {
  return parseCarouselManifest(manifest).map(slide => ({ ...slide, src: localUrls.get(slide.src) || slide.src }));
}

export function initialCarouselSlides() {
  if (!latestManifest) {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved?.snapshot === snapshotKey) {
        parseCarouselManifest(saved.manifest);
        latestManifest = saved.manifest;
      }
    } catch { /* Storage can be disabled; the bundled images remain available. */ }
  }
  return resolveCarouselSlides(latestManifest || snapshot);
}

export function rememberCarouselManifest(manifest) {
  parseCarouselManifest(manifest);
  latestManifest = manifest;
  try { localStorage.setItem(storageKey, JSON.stringify({ snapshot: snapshotKey, manifest })); } catch {}
}
