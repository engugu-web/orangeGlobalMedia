<template>
  <div class="orbit-scene">
    <div class="original-orbit" aria-hidden="true">
      <div class="orbit-glow"><img :src="a.imgEllipse1" alt="" /></div>
      <img class="orbit-ring" :src="a.img13X2" alt="" />
    </div>
    <div
      class="game-window"
      role="img"
      aria-label="Game campaigns changing within fixed frames inside the star ring"
      :style="{
        '--ring-mask': ringMask,
      }"
    >
      <div class="game-mask">
        <div class="game-wall" aria-hidden="true">
          <div
            v-for="(s, i) in visibleSlides"
            :key="i"
            class="game-tile"
            :style="{ '--column': i % 6, '--row': Math.floor(i / 6) }"
          >
            <Transition name="game-change">
              <img :key="s.src" :src="s.src" :style="crop(s)" alt="" decoding="async" @error="hideFailedImage" />
            </Transition>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { figmaAssets as a } from "../data/figmaAssets";
import { preloadCarouselImages } from "../data/carousel";
import { initialCarouselSlides, rememberCarouselManifest, resolveCarouselSlides } from "../data/bundledCarousel";
// Production SVG data URLs contain parentheses; quote them for valid CSS urls.
const ringMask = `url("${a.imgRectangle6}")`;
const props = defineProps({ playing: { type: Boolean, default: false } });
// Start with the published images bundled into the website, or a newer loaded set.
const slides = shallowRef(initialCarouselSlides());
// All twelve fixed frames crossfade to their next image together; no tile moves.
const step = ref(0);
const visibleSlides = computed(() => Array.from({ length: 12 }, (_, index) =>
  slides.value[(index + step.value) % slides.value.length]));
// An unavailable image must never bring back a different or retired image set.
const hideFailedImage = (event) => { event.currentTarget.style.visibility = 'hidden'; };
let loadController;
onMounted(async () => {
  loadController = new AbortController();
  const { signal } = loadController;
  const deadline = setTimeout(() => loadController.abort(), 15000);
  try {
    // A fresh manifest avoids the asset host's shared manifest cache after image pushes.
    const response = await fetch(`/carousel/manifest.json?v=${Date.now()}`, { cache: 'no-store', signal });
    if (!response.ok) throw new Error('Carousel manifest unavailable');
    const manifest = await response.json();
    const updated = resolveCarouselSlides(manifest);
    const unchanged = updated.length === slides.value.length && updated.every((slide, index) => slide.src === slides.value[index].src);
    if (!unchanged) await preloadCarouselImages(updated, signal);
    if (!signal.aborted) {
      rememberCarouselManifest(manifest);
      if (!unchanged) { slides.value = updated; step.value = 0; }
    }
  } catch {
    // Keep the current published images during network or publication failures.
  } finally {
    clearTimeout(deadline);
  }
});
let timer;
watch(() => props.playing, (playing) => {
  clearInterval(timer);
  if (playing) timer = setInterval(() => {
    step.value = (step.value + 1) % slides.value.length;
  }, 2000);
}, { immediate: true });
onBeforeUnmount(() => { clearInterval(timer); loadController?.abort(); });
const crop = (s) => ({
  width: `${s.w}%`,
  height: `${s.h}%`,
  left: `${s.x}%`,
  top: `${s.y}%`,
});
</script>
<style scoped>
.orbit-scene {
  --orbit-unit: var(--du);
  position: absolute;
  top: 0;
  left: 0;
  width: calc(1920 * var(--orbit-unit));
  height: calc(1623 * var(--orbit-unit));
}
.original-orbit {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
}
.orbit-glow {
  position: absolute;
  left: calc(-400 * var(--orbit-unit));
  top: calc(174 * var(--orbit-unit));
  width: calc(2258.305 * var(--orbit-unit));
  height: calc(1294.01 * var(--orbit-unit));
  display: flex;
  align-items: center;
  justify-content: center;
}
.orbit-glow img {
  width: calc(2763.87 * var(--orbit-unit));
  height: calc(1056.31 * var(--orbit-unit));
  max-width: none;
  transform: rotate(-21.46deg);
  flex: none;
  /* Feather the source artwork's rectangular boundary (feedback 176:36). */
  mask-image: radial-gradient(ellipse closest-side, #000 48%, transparent 100%);
}
.orbit-ring {
  position: absolute;
  /* The supplied 3x export already clips the original 303px off-canvas left. */
  left: 0;
  top: calc(277 * var(--orbit-unit));
  width: calc(1763 * var(--orbit-unit));
  height: calc(950 * var(--orbit-unit));
  max-width: none;
  object-fit: contain;
}
.game-window {
  --gallery-unit: var(--orbit-unit);
  position: absolute;
  left: calc(440 * var(--orbit-unit));
  top: calc(517 * var(--orbit-unit));
  width: calc(1040 * var(--gallery-unit));
  height: calc(336 * var(--gallery-unit));
  pointer-events: none;
}
/* Keep the original alpha mask in its Figma coordinate system. The asset is
   unrotated; applying it to its rotated bounding box loses the ring's slope.
   These offsets include the SVG's 24px blur padding. */
.game-mask {
  position: absolute;
  left: calc(-617.603893 * var(--gallery-unit));
  top: calc(325.950144 * var(--gallery-unit));
  width: calc(1735.34 * var(--gallery-unit));
  height: calc(426.365 * var(--gallery-unit));
  transform: rotate(-21.585144deg);
  transform-origin: 0 0;
  mask-mode: alpha;
  mask-image: var(--ring-mask);
  mask-size: 100% 100%;
  mask-repeat: no-repeat;
}
.game-wall {
  position: absolute;
  left: calc(694.204187 * var(--gallery-unit));
  top: calc(-75.885619 * var(--gallery-unit));
  width: calc(1040 * var(--gallery-unit));
  height: calc(336 * var(--gallery-unit));
  transform: rotate(21.585144deg);
  transform-origin: 0 0;
  overflow: hidden;
}
.game-tile {
  width: calc(160 * var(--gallery-unit));
  height: calc(160 * var(--gallery-unit));
  position: absolute;
  top: calc(var(--row) * 176 * var(--gallery-unit));
  left: calc(var(--column) * 176 * var(--gallery-unit));
  border-radius: calc(14 * var(--gallery-unit));
  overflow: hidden;
}
.game-tile img {
  position: absolute;
  max-width: none;
  object-fit: cover;
}
.game-change-enter-active,
.game-change-leave-active { transition: opacity 650ms ease; }
.game-change-enter-from,
.game-change-leave-to { opacity: 0; }
@media (max-width: 1023px) {
  /* Scale and move the entire Figma canvas together. The ring, alpha mask and
     card belt must never use independent mobile dimensions or offsets. */
  .orbit-scene {
    --orbit-unit: var(--mobile-orbit-unit);
    left: calc(50% - 960 * var(--orbit-unit));
    top: calc(var(--mobile-gallery-top) - 517 * var(--orbit-unit));
  }
}
</style>
