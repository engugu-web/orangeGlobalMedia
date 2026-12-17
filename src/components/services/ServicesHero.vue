<template>
  <section class="services-hero" aria-labelledby="services-title">
    <h1 id="services-title">7 CORE SERVICES</h1>
    <p class="hero-description">Global marketing solutions powered<br />by local insights,<br />strategic planning, creative execution, and resource integration.</p>
    <div ref="carousel" class="poster-carousel" role="region" aria-roledescription="carousel" aria-label="Our seven core services"
      :data-active-index="active" :data-moving="moving"
      @mouseenter="pointerOver = true" @mouseleave="pointerOver = false" @focusin="pauseForKeyboard" @focusout="resumeAfterFocus"
      @pointerdown="focusWithin = false"
      @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)"
      @touchstart.passive="touchStart = $event.touches[0].clientX" @touchend.passive="swipe">
      <div class="poster-stage">
        <a v-for="(poster, index) in posters" :key="poster.id" :href="`#${poster.id}`" class="service-poster"
          :style="posterStyle(index)"
          :tabindex="Math.abs(offset(index)) > 2.5 ? -1 : 0" :aria-hidden="Math.abs(offset(index)) > 2.5 || undefined"
          :aria-label="poster.title">
          <img :src="poster.image" :alt="poster.title" width="1140" height="1150" decoding="async" :fetchpriority="index === active ? 'high' : 'auto'" />
        </a>
      </div>
      <div class="carousel-controls">
        <button type="button" aria-label="Previous service" @click="step(-1)"><img :src="previousArrow" alt="" /></button>
        <button type="button" aria-label="Next service" @click="step(1)"><img :src="nextArrow" alt="" /></button>
      </div>
      <p class="sr-only" aria-live="polite">{{ announcement }}</p>
    </div>
  </section>
</template>
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import p1 from '../../assets/services/posters/service-1.webp';
import p2 from '../../assets/services/posters/service-2.webp';
import p3 from '../../assets/services/posters/service-3.webp';
import p4 from '../../assets/services/posters/service-4.webp';
import p5 from '../../assets/services/posters/service-5.webp';
import p6 from '../../assets/services/posters/service-6.webp';
import p7 from '../../assets/services/posters/service-7.webp';
import previousArrow from '../../assets/services/figma/imgGroup36.svg';
import nextArrow from '../../assets/services/figma/imgGroup35.svg';
// Order matches the five visible posters in the delivered curved reference.
const posters = [
  { id:'community-row', title:'Player ecosystem building', image:p2 },
  { id:'localized-row', title:'Gaming media PR partnerships', image:p5 },
  { id:'influencer-row', title:'Influencer & KOL partnerships', image:p1 },
  { id:'celebrity-row', title:'Celebrity endorsement partnerships', image:p6 },
  { id:'music-row', title:'Music ecosystem development', image:p3 },
  { id:'ooh-row', title:'OOH partnerships', image:p4 },
  { id:'partnership-row', title:'Cross-industry partnerships', image:p7 },
];
const active = ref(2), position = ref(2), moving = ref(false);
const pointerOver = ref(false), focusWithin = ref(false), carousel = ref(null), announcement = ref('');
const stepDuration = 900;
const pendingSteps = [];
let timer, frame, observer, visible = true, touchStart = 0, disposed = false;
const wrap = (value) => ((value % posters.length) + posters.length) % posters.length;
function offset(index) {
  // Recycling happens behind the clipped edges, never across the visible cards.
  return wrap(index - position.value + posters.length / 2) - posters.length / 2;
}
function posterStyle(index) {
  const distance = offset(index);
  const angle = distance * 25.5 * Math.PI / 180;
  // All posters have the same dimensions on a shared concave arc. Perspective
  // enlarges only the outer edges; adjacent inner edges stay level.
  return {
    '--slot': distance,
    '--poster-x': Math.sin(angle) * 858,
    '--poster-z': (1 - Math.cos(angle)) * 858,
    '--tilt': `${distance * -25.5}deg`,
  };
}
function step(direction, announce = true) {
  if (announce) restartTimer();
  if (pendingSteps.length < posters.length) pendingSteps.push({ direction, announce });
  if (!moving.value) animateNext();
}
function animateNext() {
  const next = pendingSteps.shift();
  if (!next || disposed) return;
  moving.value = true;
  const start = position.value;
  let elapsed = 0, previousTime;
  const tick = (time) => {
    // Keep the explicit smooth-carousel behavior independent of CSS transition
    // settings, and avoid jumping ahead when a background tab becomes visible.
    if (document.hidden) previousTime = undefined;
    else {
      if (previousTime !== undefined) elapsed += Math.min(time - previousTime, 64);
      previousTime = time;
      const progress = Math.min(elapsed / stepDuration, 1);
      const eased = (1 - Math.cos(progress * Math.PI)) / 2;
      position.value = start + next.direction * eased;
      if (progress === 1) {
        position.value = wrap(start + next.direction);
        active.value = position.value;
        moving.value = false;
        if (next.announce) announcement.value = posters[active.value].title;
        animateNext();
        return;
      }
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}
function restartTimer() {
  clearInterval(timer);
  timer = setInterval(() => { if (!moving.value && !pointerOver.value && !focusWithin.value && visible && !document.hidden) step(1, false); }, 4500);
}
// A mouse click on an arrow must not leave autoplay paused after the pointer leaves.
function pauseForKeyboard(event) { focusWithin.value = event.target.matches(':focus-visible'); }
function resumeAfterFocus(event) { if (!carousel.value?.contains(event.relatedTarget)) focusWithin.value = false; }
function swipe(event) { const delta = event.changedTouches[0].clientX - touchStart; if (Math.abs(delta) > 45) step(delta > 0 ? -1 : 1); }
onMounted(async () => {
  observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  observer.observe(carousel.value);
  await Promise.allSettled([...carousel.value.querySelectorAll('.service-poster img')].map(img => img.decode()));
  if (!disposed) restartTimer();
});
onBeforeUnmount(() => { disposed = true; clearInterval(timer); cancelAnimationFrame(frame); observer?.disconnect(); });
</script>
<style scoped>
.services-hero { padding-top: calc(94 * var(--du)); height: calc(910 * var(--du)); text-align: center; }
h1 { font: 500 calc(58 * var(--du))/1 var(--font-display); }
.hero-description { margin-top: calc(24 * var(--du)); font: 500 calc(16 * var(--du))/1.38 var(--font-display); }
.poster-carousel { position: relative; margin-top: calc(16 * var(--du)); }
.poster-stage { height: calc(589 * var(--du)); position: relative; overflow: hidden; perspective: calc(1340 * var(--du)); perspective-origin: 50% calc(267.5 * var(--du)); mask-image: linear-gradient(90deg, transparent, black 12%, black 88%, transparent); }
.service-poster { position: absolute; left: 50%; top: calc(100.5 * var(--du)); width: calc(380 * var(--du)); height: calc(383 * var(--du)); border-radius: calc(16 * var(--du)); transform: translate3d(calc(-50% + var(--poster-x) * var(--du)), 0, calc(var(--poster-z) * var(--du))) rotateY(var(--tilt)); will-change: transform; backface-visibility: hidden; overflow: hidden; }
.service-poster img { width: 100%; height: 100%; object-fit: cover; }
.service-poster:focus-visible { outline-offset: -5px; }
.carousel-controls { display: flex; align-items: center; justify-content: center; gap: calc(64 * var(--du)); margin-top: calc(-69 * var(--du)); position: relative; }
.carousel-controls button { display: grid; place-items: center; background: transparent; border: 0; padding: 0; width: calc(40 * var(--du)); height: calc(40 * var(--du)); border-radius: 50%; transition: background .2s; }
.carousel-controls button:hover { background: #f2f4ff; }
.carousel-controls img { width: calc(41 * var(--du)); height: auto; max-width: none; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (max-width: 1023px) {
  .services-hero { height: auto; padding-top: 54px; }
  h1 { font-size: clamp(30px, 5.8vw, 54px); }
  .hero-description { font-size: 13px; line-height: 1.5; padding: 0 20px; margin-top: 22px; }
  .poster-carousel { margin-top: 30px; }
  .poster-stage { --du: clamp(.48px, .09vw, .75px); height: calc(518 * var(--du)); mask-image: linear-gradient(90deg, transparent, black 7%, black 93%, transparent); }
  .carousel-controls { gap: 42px; margin-top: 15px; }
  .carousel-controls button { width: 44px; height: 44px; }
  .carousel-controls img { width: 40px; }
}
</style>
