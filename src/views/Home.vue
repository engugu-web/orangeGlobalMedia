<template>
  <Header centered-navigation show-our-work />
  <main class="home-page">
    <section class="hero shell">
      <p>Guarantee Creativity To Reality</p>
      <h1>ORANGE GLOBAL<br />MEDIA</h1>
      <h2>
        No game is too hard to market, make the<br class="desktop-break" />
        game marketing easy.
      </h2>
      <router-link class="start-button" to="/services"
        >GO START <img class="start-arrow" :src="a.imgSubtract" alt="" /><img
          class="start-glass"
          :src="startGlass"
          alt=""
      /></router-link>
    </section>
    <section
      id="our-work"
      ref="workSection"
      class="work-section"
      aria-label="Our work"
    >
      <GameArtwork :playing="carouselRunning" />
      <h2 class="mission">
        <span class="mission-line">
          <span class="mission-first">FOUNDED TO HELP CHINESE</span>
          <span class="games-word"><PixelGames /></span>
        </span>
        <span class="mission-second">REACH GLOBAL AUDIENCES.</span>
      </h2>
    </section>
    <section
      id="our-services-row"
      class="services-panel shell"
      @pointerenter="trackGlass"
      @pointermove="trackGlass"
      @pointerleave="glassPointer = null"
      @pointercancel="glassPointer = null"
    >
      <svg class="service-effect-defs" width="0" height="0" aria-hidden="true">
        <defs>
          <filter id="service-icon-rim" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB">
            <!-- Normalize the faint source alpha before extracting a continuous contour. -->
            <feComponentTransfer in="SourceAlpha" result="glass-shape">
              <feFuncA type="linear" slope="16" intercept="-0.35" />
            </feComponentTransfer>
            <feMorphology in="glass-shape" operator="erode" radius="0.007" result="glass-inner" />
            <feComposite in="glass-shape" in2="glass-inner" operator="arithmetic" k2="1" k3="-1" result="glass-edge" />
            <feComponentTransfer in="glass-edge" result="bright-edge">
              <feFuncA type="linear" slope="1.8" />
            </feComponentTransfer>
            <feFlood flood-color="#fff4e3" />
            <feComposite in2="bright-edge" operator="in" />
          </filter>
        </defs>
      </svg>
      <div class="service-background" aria-hidden="true">
        <img :src="a.img5" alt="" />
      </div>
      <router-link
        class="service-panel-link"
        to="/services"
        aria-label="View all services"
      />
      <span
        v-if="glassPointer"
        class="pointer-glass"
        aria-hidden="true"
        :style="{ left: glassPointer.x + 'px', top: glassPointer.y + 'px' }"
      ><img :src="a.img" alt="" /></span>
      <h2>7 CORE SERVICES</h2>
      <div class="service-grid">
        <div class="service-intro">
          <h3>END-TO-END<br />MARKETING<br />SOLUTIONS</h3>
          <p>
            Global marketing solutions powered by local insights, strategic
            planning,<br />creative execution, and resource integration.
          </p>
        </div>
        <router-link
          v-for="(service, index) in services"
          :key="service.id"
          :to="`/services#${service.id}`"
          class="service-item"
          :style="servicePosition(index)"
          ><div class="service-icon">
            <img
              :src="serviceIcons[index]"
              alt=""
              :class="`service-icon-base service-icon-${index}`"
            />
            <img class="service-icon-glass" :src="glassServiceIcons[index]" alt="" />
            <img class="service-icon-rim" :src="glassServiceIcons[index]" alt="" aria-hidden="true" />
          </div>
          <h3>
            <template
              v-for="(line, lineIndex) in serviceLines[index]"
              :key="line"
              ><br v-if="lineIndex" />{{ line }}</template
            >
          </h3>
          <p>{{ service.text }}</p></router-link
        >
      </div>
    </section>
    <OurClients />
    <section
      id="about-row"
      class="about-grid shell"
      aria-label="About Orange Global Media"
    >
      <article v-for="(item, i) in stats" :key="item.title" class="stat-card" :class="{ 'stat-card-map': i === 1 }">
        <h2>{{ item.title }}</h2>
        <strong>{{ item.value }}<span>+</span></strong>
        <div class="stat-copy">
          <p>{{ item.text }}</p>
          <p>{{ item.detail }}</p>
        </div>
        <StatArtwork :index="i" />
      </article>
    </section>
    <section class="partner-section shell">
      <div class="partner-rating" aria-label="Five stars">
        <div class="partner-portraits">
          <img
            v-for="(src, i) in portraits"
            :key="src"
            :src="src"
            alt=""
            :class="{ 'is-flipped': i === 0 || i === 4 }"
          />
        </div>
        <img class="partner-stars" :src="a.imgGroup29" alt="" />
      </div>
      <h2 class="section-title">
        ALL-AROUND PARTNER<br />PROFESSIONAL EXPERTISE, POWERING<br
          class="desktop-break"
        />
        GAME BRANDS.
      </h2>
      <p>
        INFLUENCER MARKETING<br />SOCIAL STRATEGY<br />CONTENT PRODUCTION<br />COMMUNITY
        MARKETING & DISTRIBUTION
      </p>
    </section>
  </main>
  <Footer />
</template>
<script setup>
import { ref } from "vue";
import { figmaAssets as a } from "../data/figmaAssets";
import startGlass from "../assets/figma/start-glass-smooth.svg";
import glassIcon1 from "../assets/image/icon1.png";
import glassIcon2 from "../assets/image/icon2.png";
import glassIcon3 from "../assets/image/icon3.png";
import glassIcon4 from "../assets/image/icon4.png";
import glassIcon5 from "../assets/image/icon5.png";
import glassIcon6 from "../assets/image/icon6.png";
import glassIcon7 from "../assets/image/icon7.png";
import GameArtwork from "../components/GameArtwork.vue";
import PixelGames from "../components/PixelGames.vue";
import StatArtwork from "../components/StatArtwork.vue";
import Header from "../components/Header.vue";
import Footer from "../components/Footer.vue";
import OurClients from "../components/OurClinets.vue";
import { useHomeMotion } from "../composables/useHomeMotion";
const { workSection, carouselRunning } = useHomeMotion();
import { services } from "../data/services";
const portraits = [
  a.imgEllipse5,
  a.imgEllipse6,
  a.imgEllipse7,
  a.imgEllipse8,
  a.imgEllipse9,
];
const serviceIcons = [
  a.imgIcon1,
  a.imgIcon2,
  a.imgIcon3,
  a.img331,
  a.imgGroup34,
  a.imgIcon6,
  a.imgIcon7,
];
const glassServiceIcons = [glassIcon1, glassIcon2, glassIcon3, glassIcon4, glassIcon5, glassIcon6, glassIcon7];
const serviceLines = [
  ["INFLUENCER &", "KOL PARTNERSHIPS"],
  ["MANAGEMENT", "COMMUNITY ECOSYSTEM"],
  ["MUSIC PRODUCTION", "SERVICES"],
  ["OOH", "ADVERTISING"],
  ["GAMING MEDIA", "PR"],
  ["ENDORSEMENTS", "CELEBRITY", "& INFLUENCER"],
  ["CROSS-INDUSTRY", "PARTNERSHIPS"],
];
const serviceCoordinates = [
  [513, 252, 220],
  [865, 252, 283],
  [1223, 252, 248],
  [173, 567, 220],
  [513, 567, 220],
  [865, 567, 296],
  [1223, 567, 248],
];
const servicePosition = (i) => ({
  "--service-x": serviceCoordinates[i][0],
  "--service-y": serviceCoordinates[i][1],
  "--title-width": serviceCoordinates[i][2],
});
const glassPointer = ref(null);
function trackGlass(event) {
  if (event.pointerType === "touch") {
    glassPointer.value = null;
    return;
  }
  const rect = event.currentTarget.getBoundingClientRect();
  glassPointer.value = { x: event.clientX - rect.left, y: event.clientY - rect.top };
}
const stats = [
  {
    title: "CLIENTS SERVED",
    value: "40",
    text: "Founded in 2021, we are a global marketing and advertising agency dedicated to the gaming industry.",
    detail: "We empower Chinese games to reach players and markets worldwide.",
  },
  {
    title: "MARKETS COVERED",
    value: "110",
    text: "We create waves through resources, strategy, diversified services, and localized creativity—empowering game publishers to market smarter and scale globally.",
    detail:
      "We help game publishers reduce the time and resources spent on marketing, so they can focus on what matters most—their products and players.",
  },
  {
    title: "INTERNATIONAL STAFF",
    value: "108",
    text: "Every game expanding globally is like a rising ADC, with Orange Spirit as its all-round team captain.",
    detail:
      "With tank-like stability and support-style care, we guide each game through every stage of its global journey.",
  },
];
</script>
<style scoped>
/* Desktop coordinates are measured against Figma's 1920 × 6375 landing page.
   --du scales the desktop canvas while the mobile layout remains in flow. */
.home-page {
  position: relative;
  width: 100%;
  max-width: 1920px;
  height: calc(5194.41 * var(--du));
  margin-inline: auto;
}
.hero {
  z-index: 2;
  position: absolute;
  inset: 0 0 auto;
  width: 100%;
  height: calc(653 * var(--du));
  text-align: center;
}
.hero > p {
  position: absolute;
  top: calc(144 * var(--du));
  left: 50%;
  transform: translateX(-50%);
  width: calc(547 * var(--du));
  height: calc(30 * var(--du));
  font: 500 calc(28 * var(--du))/1.26 var(--font-body);
  letter-spacing: 0;
}
.hero h1 {
  position: absolute;
  top: calc(222 * var(--du));
  left: 50%;
  transform: translateX(-50%);
  width: calc(836 * var(--du));
  height: calc(204 * var(--du));
  font: 500 calc(102 * var(--du))/1 var(--font-display);
  letter-spacing: 0;
  white-space: nowrap;
}
.hero h2 {
  position: absolute;
  top: calc(450 * var(--du));
  left: 50%;
  transform: translateX(-50%);
  width: calc(667 * var(--du));
  height: calc(77 * var(--du));
  font: 500 calc(28 * var(--du))/1 var(--font-display);
  letter-spacing: 0;
}
.start-button {
  position: absolute;
  top: calc(576 * var(--du));
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: calc(28 * var(--du));
  width: calc(270 * var(--du));
  height: calc(77 * var(--du));
  border-radius: calc(40 * var(--du));
  box-shadow: 0 4px 7.4px #00000017;
  border: 1px solid #ffffffc2;
  background: linear-gradient(135deg, #ffffffb8, #ffffff4d);
  backdrop-filter: blur(18px) saturate(1.5);
  font-family: var(--font-display);
  font-size: calc(24 * var(--du));
  font-weight: 500; /* MADE Okine Sans Medium */
  line-height: 1;
}
.start-button:hover {
  box-shadow: 0 4px 7.4px rgb(0 0 0 / 9%);
}
.work-section {
  position: absolute;
  top: calc(380 * var(--du));
  left: 0;
  width: 100%;
  height: calc(1623 * var(--du));
  overflow: hidden;
  isolation: isolate;
}
.mission {
  white-space: nowrap;
  position: absolute;
  top: calc(1080 * var(--du));
  left: 50%;
  transform: translateX(-50%);
  width: calc(1148 * var(--du));
  height: auto;
  text-align: center;
  font: 500 calc(70 * var(--du))/1.2 var(--font-display);
  letter-spacing: 0;
}
.games-word {
  position: relative;
  display: inline-block;
  color: var(--ink);
}
.games-word {
  font-family: "Micro 5", monospace;
  font-size: calc(110 * var(--du));
  line-height: 1.2;
  vertical-align: middle;
}
.services-panel {
  position: absolute;
  top: calc(1844 * var(--du));
  left: calc(165 * var(--du));
  width: calc(1589 * var(--du));
  height: calc(943 * var(--du));
  border-radius: calc(40 * var(--du));
  background: linear-gradient(110deg, #ed3e13, #f07e51);
  color: white;
}
.service-panel-link {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  cursor: pointer;
}
.service-panel-link:focus-visible { outline-offset: -4px; }
.services-panel > h2 {
  z-index: 2;
  pointer-events: none;
  position: absolute;
  top: calc(89 * var(--du));
  left: calc(553 * var(--du));
  width: calc(461 * var(--du));
  height: calc(70 * var(--du));
  text-align: center;
  font: 500 calc(58 * var(--du))/1.2 var(--font-display);
  letter-spacing: 0;
  white-space: nowrap;
}
.service-grid {
  z-index: 2;
  pointer-events: none;
  position: absolute;
  top: calc(251 * var(--du));
  left: calc(175 * var(--du));
  display: grid;
  grid-template-columns: repeat(4, calc(269 * var(--du)));
  grid-auto-rows: calc(254 * var(--du));
  column-gap: calc(80 * var(--du));
  row-gap: calc(62 * var(--du));
}
.service-grid h3 {
  width: calc(220 * var(--du));
  min-height: calc(58 * var(--du));
  text-transform: uppercase;
  font: 500 calc(24 * var(--du))/1.2 var(--font-display);
  letter-spacing: 0;
}
.service-grid p {
  width: calc(212 * var(--du));
  margin-top: calc(17 * var(--du));
  font: 400 clamp(10px, calc(14 * var(--du)), 14px)/1.2 var(--font-body);
  letter-spacing: 0;
}
.service-intro h3 {
  width: calc(269 * var(--du));
  height: calc(114 * var(--du));
  font-size: calc(32 * var(--du));
}
.service-intro p {
  margin-top: calc(44 * var(--du));
}
.service-item {
  pointer-events: auto;
  background: transparent;
}

.stat-card {
  transition:
    box-shadow 200ms,
    border-color 200ms;
}
.stat-card:hover {
  border-color: #ff9868;
  box-shadow: 0 0 22px #ff552640;
}
.service-item:nth-child(-n + 4)::after {
  content: "";
  display: block;
  width: calc(215 * var(--du));
  margin-top: calc(38 * var(--du));
  border-bottom: 1px solid #ffffff3a;
}
.about-grid {
  position: absolute;
  top: calc(3651 * var(--du));
  left: calc(166 * var(--du));
  width: calc(1589 * var(--du));
  height: calc(577.41 * var(--du));
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: calc(18.13 * var(--du));
}
.stat-card {
  position: relative;
  overflow: hidden;
  height: 100%;
  border-radius: calc(12.69 * var(--du));
  border: calc(1.81 * var(--du)) solid #717171;
  background: linear-gradient(#191919, #000);
  color: white;
}
.stat-card h2 {
  position: absolute;
  top: calc(55.3 * var(--du));
  left: calc(58.01 * var(--du));
  width: calc(398.84 * var(--du));
  height: calc(33 * var(--du));
  font: 400 calc(27.19 * var(--du))/1.2 var(--font-display);
  letter-spacing: 0;
  white-space: nowrap;
}
.stat-card-map {
  /* The map starts at 59.65% + 16.73% of its 40.35%-high artwork slot. */
  --map-image-top: 66.4%;
  background: linear-gradient(
    to bottom,
    #191919 0%,
    #101010 calc(var(--map-image-top) - 24%),
    #161616 var(--map-image-top),
    #161616 100%
  );
}
.stat-card strong {
  position: absolute;
  top: calc(87.93 * var(--du));
  left: calc(58.01 * var(--du));
  color: #ff5526;
  font: 400 calc(58.01 * var(--du))/1.2 var(--font-display);
  letter-spacing: 0;
}
.stat-card strong span {
  font: inherit;
}
.stat-copy {
  position: absolute;
  top: calc(197.61 * var(--du));
  left: calc(58.01 * var(--du));
  width: calc(398.84 * var(--du));
  color: var(--text-muted);
  font: 400 calc(18.13 * var(--du))/1.2 var(--font-body);
  letter-spacing: 0;
}
.stat-copy p + p {
  margin-top: calc(21.756 * var(--du));
}
.partner-section {
  position: absolute;
  top: calc(4488.41 * var(--du));
  left: calc(438 * var(--du));
  width: calc(1045 * var(--du));
  height: calc(446 * var(--du));
  text-align: center;
}
.partner-rating {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: calc(24 * var(--du));
  height: calc(60 * var(--du));
  margin-bottom: calc(24 * var(--du));
}

.partner-section .section-title {
  white-space: nowrap;
  font: 500 calc(58 * var(--du))/1.2 var(--font-display);
  letter-spacing: 0;
}
.partner-section > p {
  margin-top: calc(30 * var(--du));
  color: var(--text-muted);
  font: 400 calc(16 * var(--du))/2 var(--font-display);
}
@media (max-width: 1023px) {
  .home-page {
    height: auto;
  }
  .hero,
  .work-section,
  .services-panel,
  .about-grid,
  .partner-section {
    position: relative;
    top: auto;
    left: auto;
    transform: none;
  }
  .hero {
    height: auto;
    padding: 60px 20px 10px;
  }
  .hero > p,
  .hero h1,
  .hero h2,
  .start-button {
    position: static;
    transform: none;
    width: auto;
    height: auto;
  }
  .hero > p {
    font-size: 20px;
    margin-bottom: 30px;
  }
  .hero h1 {
    font-size: clamp(42px, 7vw, 76px);
    line-height: 1;
  }
  .hero h2 {
    font-size: 22px;
    line-height: 1.2;
    margin: 24px auto 40px;
    max-width: 600px;
  }
  .start-button {
    min-width: 210px;
    min-height: 60px;
    padding: 15px 28px;
    gap: 28px;
    border-radius: 40px;
    font-size: 18px;
  }
  .work-section {
    width: 100%;
    height: 620px;
  }

  .mission {
    white-space: normal;
    top: 445px;
    width: 90%;
    height: auto;
    font-size: 32px;
  }
  .services-panel {
    width: calc(100% - 40px);
    height: auto;
    margin: 0 auto;
    border-radius: 24px;
    padding: 45px 32px;
  }
  .services-panel > h2 {
    position: static;
    width: auto;
    height: auto;
    font-size: 38px;
    margin-bottom: 48px;
  }
  .service-grid {
    position: static;
    width: auto;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: auto;
    gap: 44px 30px;
  }
  .service-grid h3,
  .service-grid p,
  .service-intro h3 {
    width: auto;
    height: auto;
    min-height: 0;
  }
  .service-grid h3 {
    font-size: 22px;
  }
  .service-grid p,
  .service-intro p {
    font-size: 14px;
    line-height: 1.4;
    margin-top: 18px;
  }
  .service-intro h3 {
    font-size: 28px;
  }

  .service-item:nth-child(-n + 4)::after {
    display: none;
  }
  .about-grid {
    width: calc(100% - 40px);
    height: auto;
    margin: 0 auto;
    grid-template-columns: 1fr;
    gap: 18px;
  }
  .stat-card {
    height: auto;
    min-height: 440px;
    padding: 40px 32px 150px;
    border-radius: 12.69px;
    border-width: 1.81px;
  }
  .stat-card h2,
  .stat-card strong,
  .stat-copy {
    position: static;
    width: auto;
    height: auto;
  }
  .stat-card-map {
    /* Mobile artwork is 150px high, with the image inset by 16.73%. */
    --map-image-top: calc(100% - 124.905px);
  }
  .stat-card h2 {
    font-size: 24px;
  }
  .stat-card strong {
    display: block;
    font-size: 52px;
    margin: 10px 0 28px;
  }
  .stat-copy {
    max-width: 520px;
    font-size: 16px;
  }
  .stat-copy p + p {
    margin-top: 20px;
  }

  .partner-section {
    width: calc(100% - 40px);
    height: auto;
    margin: 0 auto;
    padding: 100px 0 120px;
  }
  .partner-rating {
    height: 50px;
    gap: 18px;
    margin-bottom: 26px;
  }

  .partner-section .section-title {
    white-space: normal;
    font-size: 38px;
  }
  .partner-section > p {
    font-size: 12px;
    line-height: 2;
    margin-top: 25px;
  }
}
@media (max-width: 500px) {
  .hero {
    padding-top: 45px;
  }
  .hero > p {
    font-size: 17px;
  }
  .hero h1 {
    font-size: clamp(32px, 9.2vw, 46px);
  }
  .hero h2 {
    font-size: 18px;
  }
  .work-section {
    height: 450px;
  }

  .mission {
    top: 320px;
    font-size: 23px;
  }
  .services-panel {
    padding: 35px 24px;
  }
  .services-panel > h2 {
    font-size: 28px;
  }
  .service-grid {
    gap: 34px 22px;
  }
  .service-grid h3 {
    font-size: 17px;
  }
  .service-grid p {
    font-size: 13px;
  }
  .service-intro h3 {
    font-size: 22px;
  }
  .stat-card {
    padding: 32px 24px 130px;
  }
  .stat-card h2 {
    font-size: 22px;
  }
  .stat-copy {
    font-size: 15px;
  }
  .partner-section .section-title {
    font-size: 27px;
  }
  .desktop-break {
    display: none;
  }
}

/* Exact slots from Figma 157:4. Original SVG files are used without rewriting their contents. */
.start-button {
  top: calc(573 * var(--du));
  height: calc(80 * var(--du));
  border: 0;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
}
.start-arrow {
  transform: translateY(calc(1.5 * var(--du)));
  width: calc(21 * var(--du));
  height: calc(17 * var(--du));
}
.start-glass {
  position: absolute;
  left: calc(-7.9 * var(--du));
  top: calc(-3.9 * var(--du));
  width: calc(285.8 * var(--du));
  height: calc(95.8 * var(--du));
  max-width: none;
  z-index: -1;
}
.services-panel {
  background: #ff5526;
  overflow: hidden;
}
.service-background {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  mask-image: url("../assets/figma/36c88.svg");
  mask-size: 100% 100%;
  pointer-events: none;
}
.service-background img {
  position: absolute;
  left: -46.3%;
  top: -167.94%;
  width: 188.28%;
  height: 370.17%;
  max-width: none;
  object-fit: cover;
}
.service-grid {
  inset: 0;
  display: block;
}
.service-intro {
  position: absolute;
  left: calc(175 * var(--du));
  top: calc(251 * var(--du));
  height: calc(256 * var(--du));
}
.service-intro p {
  width: calc(260 * var(--du));
  font: 400 calc(16 * var(--du))/1.2 var(--font-display);
  margin-top: 0;
  position: absolute;
  bottom: 0;
}
.service-item {
  position: absolute;
  left: calc(var(--service-x) * var(--du));
  top: calc(var(--service-y) * var(--du));
  width: calc(300 * var(--du));
  height: calc(255 * var(--du));
}
.service-item h3 {
  position: absolute;
  left: calc(3 * var(--du));
  top: calc(85 * var(--du));
  width: calc(var(--title-width) * var(--du));
  white-space: nowrap;
}
.service-item p {
  position: absolute;
  top: calc(160 * var(--du));
  left: calc(5 * var(--du));
  margin: 0;
}
.service-item:nth-child(2) p {
  width: calc(164 * var(--du));
}
.service-item:nth-child(7) p {
  top: calc(194 * var(--du));
}
.service-item:nth-child(-n + 4)::after {
  position: absolute;
  left: calc(3 * var(--du));
  top: calc(255 * var(--du));
  margin: 0;
  width: calc(214 * var(--du));
  border: 0;
  height: calc(1 * var(--du));
  background: url("../assets/figma/64119.svg") center/100% 100%;
}
.service-icon {
  position: relative;
  width: calc(50 * var(--du));
  height: calc(50 * var(--du));
  transition:
    transform 150ms,
    filter 150ms;
}
.service-icon img {
  width: calc(50 * var(--du));
  height: auto;
  transition: opacity 180ms ease;
}
.service-icon .service-icon-glass,
.service-icon .service-icon-rim {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  opacity: 0;
}
.service-effect-defs {
  position: absolute;
  pointer-events: none;
}
.service-icon .service-icon-rim {
  pointer-events: none;
  filter: url("#service-icon-rim");
  /* Fixed reflections on two small areas, with the rest of the rim unlit. */
  -webkit-mask-image:
    radial-gradient(ellipse 35% 25% at 32% 19%, #fff 0%, #fff9 35%, transparent 80%),
    radial-gradient(ellipse 18% 30% at 81% 74%, #fff7 0%, #fff3 30%, transparent 80%);
  mask-image:
    radial-gradient(ellipse 35% 25% at 32% 19%, #fff 0%, #fff9 35%, transparent 80%),
    radial-gradient(ellipse 18% 30% at 81% 74%, #fff7 0%, #fff3 30%, transparent 80%);
}
.service-icon-3 {
  position: absolute;
  left: 14%;
  top: 12%;
  width: calc(40 * var(--du)) !important;
}
.service-icon-4 {
  position: absolute;
  left: 14%;
  top: 10%;
  width: calc(37.5827 * var(--du)) !important;
}
.service-icon:hover .service-icon-base,
.service-item:focus-visible .service-icon-base {
  opacity: 0;
}
.service-icon:hover .service-icon-glass,
.service-item:focus-visible .service-icon-glass {
  opacity: 1;
}
.service-icon:hover .service-icon-rim,
.service-item:focus-visible .service-icon-rim {
  opacity: 0.55;
}
.service-item:active .service-icon {
  transform: scale(0.95);
}
.pointer-glass {
  position: absolute;
  width: calc(15 * var(--du));
  height: calc(15 * var(--du));
  pointer-events: none;
  z-index: 3;
  transform: translate(-50%, -50%);
  /* Follow the latest pointer position directly, without easing or copies. */
  transition: none;
  animation: none;
}
.pointer-glass img {
  /* The original 15px glass shape has 7.4px side / 3.4px top shadow padding. */
  position: absolute;
  left: calc(-7.4 * var(--du));
  top: calc(-3.4 * var(--du));
  width: calc(29.8 * var(--du));
  height: calc(29.8 * var(--du));
  max-width: none;
}
.partner-portraits {
  position: relative;
  width: calc(260 * var(--du));
  height: calc(60 * var(--du));
}
.partner-portraits img {
  position: absolute;
  top: calc(-1 * var(--du));
  left: calc(-1 * var(--du));
  width: calc(62 * var(--du));
  height: calc(62 * var(--du));
  max-width: none;
  margin-right: calc(-12 * var(--du));
}
.partner-portraits img:nth-child(2) {
  left: calc(49 * var(--du));
}
.partner-portraits img:nth-child(3) {
  left: calc(99 * var(--du));
}
.partner-portraits img:nth-child(4) {
  left: calc(149 * var(--du));
}
.partner-portraits img:nth-child(5) {
  left: calc(199 * var(--du));
}
.partner-rating {
  transform: translateX(calc(15 * var(--du)));
}
.partner-portraits .is-flipped {
  transform: scaleX(-1);
}
.partner-stars {
  width: calc(174 * var(--du));
  height: calc(30 * var(--du));
}
@media (max-width: 1023px) {
  .start-button {
    top: auto;
    height: auto;
    background: #fff7;
    backdrop-filter: blur(18px);
    box-shadow: 0 4px 7.4px rgb(0 0 0 / 9%);
  }
  .start-glass {
    display: none;
  }
  .start-arrow {
    width: 21px;
    height: 17px;
  }
  .games-word {
    font-size: 52px;
  }
  .service-grid {
    position: relative;
    display: grid;
    inset: auto;
  }
  .service-intro,
  .service-item {
    position: relative;
    inset: auto;
    width: auto;
    height: auto;
  }
  .service-intro p {
    width: auto;
    font-size: 14px;
    position: static;
    margin-top: 18px;
  }
  .service-item h3,
  .service-item p {
    position: static;
    width: auto;
    margin-top: 17px;
  }
  .service-item:nth-child(2) p {
    width: auto;
  }
  .service-icon {
    width: 44px;
    height: 44px;
    margin-bottom: 30px;
  }
  .service-icon img {
    width: 44px;
  }
  .service-icon .service-icon-3 {
    width: 35px !important;
  }
  .service-icon .service-icon-4 {
    width: 33px !important;
  }
  .service-item::after {
    display: none;
  }
  .partner-portraits img {
    width: 42px;
    height: 42px;
    margin-right: -9px;
  }
  .partner-portraits {
    width: 178px;
    height: 40px;
  }
  .partner-portraits img:nth-child(1) {
    left: -1px;
  }
  .partner-portraits img:nth-child(2) {
    left: 33px;
  }
  .partner-portraits img:nth-child(3) {
    left: 67px;
  }
  .partner-portraits img:nth-child(4) {
    left: 101px;
  }
  .partner-portraits img:nth-child(5) {
    left: 135px;
  }
  .partner-stars {
    width: 122px;
    height: auto;
  }
}

.mission-line {
  display: flex;
  justify-content: center;
  align-items: baseline;
  gap: calc(20 * var(--du));
}
.mission-first {
  white-space: nowrap;
}
.mission-line > .games-word {
  flex: 0 0 calc(220 * var(--du));
  width: calc(220 * var(--du));
}
.mission-second {
  display: block;
}
@media (max-width: 1023px) {
  .work-section {
    --mobile-orbit-unit: calc(78vw / 1040);
    --mobile-gallery-top: clamp(200px, 56.4vw, 240px);
    height: auto;
    min-height: 620px;
    padding: max(445px, calc(var(--mobile-gallery-top) + 336 * var(--mobile-orbit-unit) + 64px)) 0 80px;
  }
  .mission {
    position: relative;
    top: auto;
    left: auto;
    transform: none;
    margin: 0 auto;
  }
  .services-panel > h2 {
    position: relative;
    top: auto;
    left: auto;
    transform: none;
    z-index: 1;
    font-size: clamp(24px, 6vw, 38px);
  }
  .mission-line {
    flex-direction: column;
    align-items: center;
    gap: 0;
  }
  .mission-first {
    display: block;
    white-space: normal;
  }
  .mission-second {
    white-space: normal;
  }
  .mission-line > .games-word {
    flex: none;
    width: 104px;
    margin: 6px 0;
  }
  .service-item h3 {
    white-space: normal;
  }
}
</style>
