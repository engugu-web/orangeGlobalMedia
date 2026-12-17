<template>
  <div class="services-upper">
    <section id="influencer-row" class="service-card influencer-card" aria-labelledby="influencer-title">
      <div class="service-columns">
        <div class="poster influencer-poster">
          <img :src="influencerPoster" alt="Influencer and KOL partnerships — connecting games with global creators and audiences" loading="lazy" decoding="async" />
        </div>
        <div class="service-copy influencer-copy">
          <span class="service-number">01 / 07</span>
          <h2 id="influencer-title">INFLUENCER &amp; KOL<br />PARTNERSHIPS</h2>
          <p class="service-summary">Provides one-stop global influencer cooperation services covering<br class="desktop-break" /> 27 regional languages and 100+ countries/regions, from planning to execution and effect tracking.</p>
          <p class="advantages-label">3 Key Advantages</p>
          <div class="advantages">
            <div v-for="(advantage, index) in advantages" :key="advantage.title" class="advantage">
              <h3>{{ advantage.title }}</h3>
              <p>{{ advantage.text }}</p>
              <img v-if="index < 2" class="advantage-divider" :src="advantageLine" alt="" aria-hidden="true" />
            </div>
          </div>
          <p class="influencer-note">Extensive global influencers resources for game marketing covering key markets in Europe, The Americas, Japan, Korea &amp; Southeast Asia.</p>
          <img class="copy-rule" :src="darkRule" alt="" aria-hidden="true" />
        </div>
      </div>

      <div class="global-reach">
        <h3>GLOBAL REACH</h3>
        <p>Standardized workflow for high-quality content production, tailored projects for each game, with end-to-end localization.</p>
      </div>
      <ol class="kol-workflow" aria-label="Influencer campaign workflow">
        <li v-for="step in workflow" :key="step.number" :class="{ 'publishing-step': step.number === '04' }">
          <template v-if="step.number === '04'">
            <div class="publishing-image" aria-hidden="true"><img :src="publishingImage" alt="" loading="lazy" /></div>
            <span class="step-number">{{ step.number }}</span>
            <h4>{{ step.title }}</h4>
          </template>
          <template v-else>
            <span class="step-number">{{ step.number }}</span>
            <h4>{{ step.title }}</h4>
            <img class="step-rule" :src="step.number === '03' ? middleStepRule : stepRule" alt="" aria-hidden="true" />
            <p class="step-duration"><img :src="calendarIcon" alt="" aria-hidden="true" />{{ step.duration }} BUSINESS DAYS</p>
          </template>
        </li>
      </ol>
      <div class="kol-gallery" aria-label="Influencer campaign examples">
        <div class="kol-gallery-track">
          <button v-for="preview in kolPreviews" :key="preview.src" type="button" class="kol-preview" :aria-label="`Enlarge ${preview.alt}`">
            <span class="kol-preview-artwork"><img :src="preview.src" :alt="preview.alt" loading="lazy" decoding="async" /></span>
          </button>
        </div>
      </div>
    </section>

    <section id="community-row" class="service-card community-card" aria-labelledby="community-title">
      <div class="community-background" aria-hidden="true"><img :src="communityBackground" alt="" loading="lazy" /></div>
      <div class="service-columns">
        <div class="poster community-poster"><img :src="communityPoster" alt="Player ecosystem building with localized player communities" loading="lazy" decoding="async" /></div>
        <div class="service-copy community-copy">
          <span class="service-number">02 / 07</span>
          <h2 id="community-title">PLAYER ECOSYSTEM<br />BUILDING</h2>
          <p class="service-summary">A STANDARDIZED SOP TO BUILD PLAYER ECOSYSTEMS FROM <strong>0</strong> TO <strong>N</strong></p>
          <ol class="ecosystem-steps" aria-label="Player ecosystem development">
            <li v-for="(step, index) in ecosystem" :key="step.title">
              <img class="ecosystem-icon" :src="step.icon" alt="" aria-hidden="true" />
              <h3>{{ step.title }}<br />{{ step.subtitle }}</h3>
              <img v-if="index < ecosystem.length - 1" class="ecosystem-divider" :src="ecosystemLine" alt="" aria-hidden="true" />
            </li>
          </ol>
          <p class="community-note">BRIDGING PRODUCTS AND PLAYERS</p>
          <img class="copy-rule" :src="lightRule" alt="" aria-hidden="true" />
        </div>
      </div>
    </section>

    <section id="music-row" class="service-card music-card" aria-labelledby="music-title">
      <div class="service-columns">
        <div class="poster music-poster"><img :src="musicPoster" alt="Original game music and audio production" loading="lazy" decoding="async" /></div>
        <div class="service-copy music-copy">
          <span class="service-number">03 / 07</span>
          <h2 id="music-title">AUDIO IDENTITY:<br />MUSIC ECOSYSTEM DEVELOPMENT</h2>
          <p class="service-summary">ONE-STOP MUSIC SERVICES FOR GLOBAL GAME PUBLISHERS</p>
          <ul class="music-services">
            <li v-for="(service, index) in musicServices" :key="service.title">
              <div class="music-service-image" :class="{ 'lyric-image': index === 1 }"><img :src="service.image" :alt="service.alt" loading="lazy" decoding="async" /></div>
              <h3>{{ service.title }}<br />{{ service.subtitle }}</h3>
              <img v-if="index < 2" class="music-divider" :src="musicLine" alt="" aria-hidden="true" />
            </li>
          </ul>
          <p class="music-note">Bringing together world-class music resources to meet diverse creative and production needs, transforming game worlds into distinctive audio experiences.</p>
          <div class="music-rule"><img class="copy-rule" :src="darkRule" alt="" aria-hidden="true" /><span class="waveform" aria-hidden="true"><img :src="waveform" alt="" /></span></div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import influencerPoster from "../../assets/services/figma/imgRectangle34.webp";
import communityPoster from "../../assets/services/figma/imgRectangle27.webp";
import musicPoster from "../../assets/services/figma/imgRectangle28.webp";
import publishingImage from "../../assets/services/figma/imgImage53.webp";
import kol1 from "../../assets/services/figma/imgImage55.webp";
import kol2 from "../../assets/services/figma/imgImage59.webp";
import kol3 from "../../assets/services/figma/imgImage56.webp";
import kol4 from "../../assets/services/figma/imgImage57.webp";
import kol5 from "../../assets/services/figma/imgImage58.webp";
import communityBackground from "../../assets/services/figma/imgImgV302S6A59Fb7350F7B47Ec9F8F2D709F94Affg2.webp";
import engageIcon from "../../assets/services/figma/imgGroup72.svg";
import onboardingIcon from "../../assets/services/figma/imgGroup71.svg";
import growthIcon from "../../assets/services/figma/imgGroup73.svg";
import coreIcon from "../../assets/services/figma/imgGroup75.svg";
import communitiesIcon from "../../assets/services/figma/imgGroup74.svg";
import musicProduction from "../../assets/services/figma/imgRectangle103.webp";
import lyricWriting from "../../assets/services/figma/imgRectangle104.webp";
import vocalPerformance from "../../assets/services/figma/imgRectangle105.webp";
import waveform from "../../assets/services/figma/imgImage60.webp";
import calendarIcon from "../../assets/services/figma/img1921.svg";
import advantageLine from "../../assets/services/figma/imgLine12.svg";
import darkRule from "../../assets/services/figma/imgLine14.svg";
import lightRule from "../../assets/services/figma/imgLine17.svg";
import stepRule from "../../assets/services/figma/imgLine15.svg";
import middleStepRule from "../../assets/services/figma/imgLine16.svg";
import ecosystemLine from "../../assets/services/figma/imgLine13.svg";
import musicLine from "../../assets/services/figma/imgLine18.svg";

const advantages = [
  { title: "Experience", text: "8+ Years of expertise in Game KOL Marketing." },
  { title: "Resources", text: "Extensive media resources, with Strong Independent Creator & MCN Networks." },
  { title: "Networks", text: "From user acquisition to brand marketing and content creation, with extensive ACG & Gaming Resources." },
];
const workflow = [
  { number: "01", title: "CUSTOMIZED KOL STRATEGY & RESOURCE MATCHING", duration: "1-4" },
  { number: "02", title: "CREATIVE SCRIPT DEVELOPMENT", duration: "1-3" },
  { number: "03", title: "SCRIPT APPROVAL & VIDEO PRODUCTION", duration: "5-8" },
  { number: "04", title: "VIDEO APPROVAL & PUBLISHING" },
  { number: "05", title: "INFLUENCER CONTENT OPTIMIZED FOR USER ACQUISITION", duration: "1-3" },
];
const kolPreviews = [
  { src: kol1, alt: "Gaming creator campaign" },
  { src: kol2, alt: "Mahjong Soul creator campaign" },
  { src: kol3, alt: "Exilium Dawnforged creator campaign" },
  { src: kol4, alt: "Dark fantasy game creator campaign" },
  { src: kol5, alt: "Punishing Gray Raven creator campaign" },
];
const ecosystem = [
  { icon: engageIcon, title: "ENGAGE", subtitle: "PLAYERS" },
  { icon: onboardingIcon, title: "PRODUCT", subtitle: "ON BOARDING" },
  { icon: growthIcon, title: "ECOSYSTEM", subtitle: "GROWTH" },
  { icon: coreIcon, title: "CORE", subtitle: "PLAYERS" },
  { icon: communitiesIcon, title: "PLAYER", subtitle: "COMMUNITIES" },
];
const musicServices = [
  { image: musicProduction, title: "MUSIC PRODUCTION", subtitle: "& ARRANGEMENT", alt: "Guitar recording and arrangement" },
  { image: lyricWriting, title: "LYRIC", subtitle: "WRITING", alt: "Writing original lyrics" },
  { image: vocalPerformance, title: "VOCAL", subtitle: "PERFORMANCE", alt: "Studio vocal microphone" },
];
</script>

<style scoped>
.services-upper {
  width: calc(1440 * var(--du));
  margin-inline: auto;
  color: #000;
  font: 400 calc(16 * var(--du))/1.2 var(--font-body);
}
.service-card {
  position: relative;
  left: calc(6 * var(--du));
  border-radius: calc(40 * var(--du));
  padding: calc(69 * var(--du)) calc(58 * var(--du)) calc(69 * var(--du)) calc(56 * var(--du));
}
.service-columns {
  position: relative;
  display: grid;
  grid-template-columns: calc(562.275 * var(--du)) minmax(0, 1fr);
  gap: calc(89.725 * var(--du));
}
.poster {
  position: relative;
  height: calc(567 * var(--du));
  overflow: hidden;
  border-radius: calc(20 * var(--du));
  background: white;
  outline: calc(6 * var(--du)) solid #d6d6d6;
  outline-offset: calc(-6 * var(--du));
  isolation: isolate;
}
.poster::after {
  content: "";
  position: absolute;
  inset: 0;
  border: calc(6 * var(--du)) solid #d6d6d6;
  border-radius: inherit;
  pointer-events: none;
}
.poster > img { width: 100%; height: 100%; object-fit: cover; }
.service-copy { min-width: 0; }
.service-number {
  display: grid;
  place-items: center;
  width: calc(60 * var(--du));
  height: calc(26 * var(--du));
  border: 1px solid currentColor;
  border-radius: calc(6 * var(--du));
  font-size: calc(14 * var(--du));
}
.service-copy h2 {
  margin-top: calc(49 * var(--du));
  font: 500 calc(42 * var(--du))/1 var(--font-display);
  letter-spacing: 0;
}
.service-summary { margin-top: calc(24 * var(--du)); text-transform: uppercase; }
.copy-rule { display: block; width: calc(674 * var(--du)); height: auto; }
.influencer-card {
  left: calc(1 * var(--du));
  height: calc(1393 * var(--du));
  padding-top: calc(72 * var(--du));
  padding-bottom: calc(5 * var(--du));
  background: #f2f4ff;
}
.influencer-copy .service-summary { min-height: calc(58 * var(--du)); }
.advantages-label { margin-top: calc(49 * var(--du)); }
.advantages {
  display: grid;
  grid-template-columns: 205fr 228fr 241fr;
  height: calc(148 * var(--du));
  margin-top: calc(15 * var(--du));
  background: #bca1ec;
  border-radius: calc(14 * var(--du));
  color: white;
}
.advantage { position: relative; padding: calc(21 * var(--du)) calc(24 * var(--du)) 0 calc(32 * var(--du)); }
.advantage h3 { font: 400 calc(26 * var(--du))/1.2 var(--font-display); }
.advantage p { margin-top: calc(13 * var(--du)); font-size: calc(14 * var(--du)); line-height: 1.05; }
.advantage-divider {
  position: absolute;
  top: calc(25 * var(--du));
  left: 100%;
  width: calc(99 * var(--du));
  height: auto;
  max-width: none;
  transform-origin: left top;
  transform: rotate(90deg);
}
.influencer-note { margin-top: calc(24 * var(--du)); min-height: calc(38 * var(--du)); }
.influencer-copy .copy-rule { margin-top: calc(32 * var(--du)); }
.global-reach { margin-top: calc(85 * var(--du)); text-align: center; }
.global-reach h3 { font: 500 calc(42 * var(--du))/1 var(--font-display); }
.global-reach p { width: calc(595 * var(--du)); margin: calc(24 * var(--du)) auto 0; }
.kol-workflow {
  display: grid;
  grid-template-columns: repeat(5, calc(173 * var(--du)));
  justify-content: space-between;
  width: calc(1111 * var(--du));
  height: calc(151 * var(--du));
  margin: calc(50 * var(--du)) auto 0;
  padding: 0;
  list-style: none;
}
.kol-workflow li { position: relative; min-width: 0; }
.step-number { display: grid; place-items: center; width: calc(34 * var(--du)); height: calc(28 * var(--du)); border: 1px solid; border-radius: calc(6 * var(--du)); font-family: var(--font-display); }
.kol-workflow h4 { min-height: calc(58 * var(--du)); margin-top: calc(15 * var(--du)); font: 400 calc(16 * var(--du))/1.2 var(--font-display); }
.step-rule { width: calc(173 * var(--du)); height: auto; margin-top: calc(14 * var(--du)); }
.step-duration { display: flex; align-items: center; gap: calc(5 * var(--du)); margin-top: calc(10 * var(--du)); font-size: calc(12 * var(--du)); white-space: nowrap; }
.step-duration img { width: calc(24 * var(--du)); height: auto; margin-left: calc(-3 * var(--du)); }
.publishing-step { isolation: isolate; padding: calc(10 * var(--du)) calc(12 * var(--du)); color: white; }
.publishing-image { position: absolute; inset: 0; z-index: -1; overflow: hidden; border-radius: calc(10 * var(--du)); border: .6px solid white; }
.publishing-image::after { content: ""; position: absolute; inset: 0; background: linear-gradient(154deg, #000000c2 47.16%, transparent 82.63%); }
.publishing-image img { position: absolute; width: 135.74%; height: 109.9%; max-width: none; left: -3.3%; top: .02%; }
.publishing-step .step-number { display: block; height: auto; border: 0; }
.publishing-step h4 { margin-top: calc(12 * var(--du)); }
.kol-gallery {
  height: calc(352 * var(--du));
  margin-top: calc(7 * var(--du));
  mask: url("../../assets/services/figma/imgImage54.svg") center / 100% 100% no-repeat;
}
.kol-gallery-track { display: flex; gap: calc(10 * var(--du)); align-items: center; width: max-content; height: 100%; margin-left: calc(-97 * var(--du)); }
.kol-preview { --preview-unit: var(--du); flex: 0 0 calc(296 * var(--du)); position: relative; padding: 0; width: calc(296 * var(--du)); height: calc(190 * var(--du)); border: 0; border-radius: calc(10 * var(--du)); background: transparent; }
/* Keep the hit area still while the artwork tilts, including during its return. */
.kol-preview-artwork { display: block; position: relative; z-index: 0; width: 100%; height: 100%; border: calc(2 * var(--preview-unit)) solid #000; border-radius: inherit; background: #111; pointer-events: none; transform: scale(1) rotate(0deg); transition: transform 450ms cubic-bezier(.22,.61,.36,1), border-color 450ms cubic-bezier(.22,.61,.36,1), box-shadow 450ms cubic-bezier(.22,.61,.36,1), z-index 0s 450ms; }
.kol-preview-artwork::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(to top, #000c, transparent 42.4%); }
.kol-preview img { width: 100%; height: 100%; object-fit: cover; border-radius: inherit; }
/* Active cards stay above returning artwork, even when the next card is earlier in the DOM. */
.kol-preview:focus-visible { z-index: 2; outline: 2px solid #ea5a2e; outline-offset: 4px; }
.kol-preview:hover { z-index: 3; }
.kol-preview:hover .kol-preview-artwork, .kol-preview:focus-visible .kol-preview-artwork { z-index: 1; transition-delay: 0s; transform: scale(1.15826) rotate(-8deg); border-color: #ea5a2e; box-shadow: 0 0 0 calc(1 * var(--preview-unit)) #ea5a2e, calc(10 * var(--preview-unit)) calc(8 * var(--preview-unit)) calc(15.3 * var(--preview-unit)) #0000004a; }
.community-card {
  height: calc(705 * var(--du));
  margin-top: calc(166 * var(--du));
  overflow: hidden;
  isolation: isolate;
  color: white;
  background: #000;
}
.community-background { position: absolute; inset: 0; z-index: -1; mask: url("../../assets/services/figma/imgImgV302S6A59Fb7350F7B47Ec9F8F2D709F94Affg1.svg") center / 100% 100% no-repeat; }
.community-background img { position: absolute; width: calc(1511 * var(--du)); height: calc(1749 * var(--du)); max-width: none; left: calc(-21 * var(--du)); top: calc(-46 * var(--du)); object-fit: cover; opacity: .64; filter: blur(calc(18.5 * var(--du))); }
.ecosystem-steps {
  display: grid;
  grid-template-columns: 94fr 181fr 135fr 123fr 141fr;
  height: calc(89 * var(--du));
  padding: 0;
  margin: calc(136 * var(--du)) 0 0;
  list-style: none;
}
.ecosystem-steps li { position: relative; text-align: center; }
.ecosystem-icon { width: calc(42.6 * var(--du)); height: auto; margin: 0 auto; }
.ecosystem-steps h3 { margin-top: calc(11.4 * var(--du)); font: 400 calc(16 * var(--du))/1.2 var(--font-display); white-space: nowrap; }
.ecosystem-steps li:first-child { padding-right: calc(30 * var(--du)); }
.ecosystem-steps li:last-child { padding-left: calc(12 * var(--du)); }
.ecosystem-divider { position: absolute; width: calc(89 * var(--du)); height: auto; max-width: none; left: 100%; top: 0; transform-origin: left top; transform: rotate(90deg); }
.community-note { margin-top: calc(95 * var(--du)); font-size: calc(23.815 * var(--du)); }
.community-copy .copy-rule { margin-top: calc(15.4 * var(--du)); }
.music-card { height: calc(704 * var(--du)); margin-top: calc(88 * var(--du)); background: #eaeaea; }
.music-poster > img { position: absolute; width: 117.05%; height: 116.07%; left: -8.5%; top: -16.05%; max-width: none; }
.music-copy h2 { font-size: calc(42 * var(--du)); white-space: nowrap; }
.music-services { display: grid; grid-template-columns: repeat(3, calc(154 * var(--du))); justify-content: space-between; margin-top: calc(83 * var(--du)); }
.music-services li { position: relative; }
.music-service-image { position: relative; overflow: hidden; width: calc(154 * var(--du)); height: calc(89 * var(--du)); border-radius: calc(10 * var(--du)); }
.music-service-image img { width: 100%; height: 100%; object-fit: cover; }
.lyric-image img { position: absolute; width: 115.71%; height: 133.48%; max-width: none; left: -15.88%; top: -7.28%; }
.music-services h3 { margin-top: calc(16 * var(--du)); font: 400 calc(16 * var(--du))/1.2 var(--font-display); white-space: nowrap; }
.music-divider { position: absolute; width: calc(143 * var(--du)); height: auto; max-width: none; left: calc(205 * var(--du)); top: 0; transform-origin: left top; transform: rotate(90deg); }
.music-note { margin-top: calc(84 * var(--du)); }
.music-rule { position: relative; margin-top: calc(16 * var(--du)); }
.waveform { position: absolute; display: block; width: calc(46 * var(--du)); height: calc(22 * var(--du)); left: calc(598 * var(--du)); top: calc(-12 * var(--du)); overflow: hidden; }
.waveform img { position: absolute; width: 221.74%; height: 100.06%; max-width: none; top: -.03%; }

@media (max-width: 1023px) {
  .services-upper { width: calc(100% - 40px); max-width: 740px; font-size: 16px; line-height: 1.4; }
  .service-card { left: 0; height: auto; padding: 28px; border-radius: 24px; }
  .service-columns { grid-template-columns: minmax(0, 1fr); gap: 32px; }
  .poster { height: auto; aspect-ratio: 562.275 / 567; width: min(100%, 480px); margin-inline: auto; border-radius: 16px; outline-width: 4px; outline-offset: -4px; }
  .poster::after { border-width: 4px; }
  .poster > img { position: absolute; inset: 0; }
  .service-number { width: 60px; height: 26px; border-radius: 6px; font-size: 14px; }
  .service-copy h2 { margin-top: 24px; font-size: clamp(24px, 4.5vw, 38px); white-space: normal; }
  .service-summary { margin-top: 20px; }
  .desktop-break { display: none; }
  .copy-rule { width: 100%; }
  .influencer-copy .service-summary { min-height: 0; }
  .advantages-label { margin-top: 28px; }
  .advantages { margin-top: 12px; height: auto; grid-template-columns: repeat(3, 1fr); border-radius: 12px; }
  .advantage { padding: 20px 14px; }
  .advantage h3 { font-size: 20px; }
  .advantage p { margin-top: 12px; font-size: 14px; line-height: 1.3; }
  .advantage-divider { width: 99px; top: 24px; }
  .influencer-note { min-height: 0; margin-top: 24px; }
  .influencer-copy .copy-rule { margin-top: 24px; }
  .global-reach { margin-top: 48px; }
  .global-reach h3 { font-size: 30px; }
  .global-reach p { width: min(100%, 595px); margin-top: 20px; }
  .kol-workflow { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; width: 100%; height: auto; margin-top: 32px; }
  .kol-workflow li { min-height: 151px; }
  .step-number { width: 34px; height: 28px; border-radius: 6px; }
  .kol-workflow h4 { min-height: 58px; margin-top: 15px; font-size: 14px; }
  .step-rule { width: 100%; margin-top: 14px; }
  .step-duration { gap: 5px; margin-top: 10px; font-size: 12px; }
  .step-duration img { width: 24px; margin-left: -3px; }
  .publishing-step { padding: 12px; }
  .publishing-image { border-radius: 10px; }
  .publishing-step h4 { margin-top: 12px; }
  .kol-gallery { height: 255px; margin: 20px -12px 0; mask: linear-gradient(to right, transparent, #000 4%, #000 96%, transparent); overflow-x: auto; overscroll-behavior-inline: contain; }
  .kol-gallery-track { gap: 10px; margin-left: 0; padding-inline: 24px; }
  .kol-preview { --preview-unit: 1px; width: 230px; flex-basis: 230px; height: 148px; border-radius: 10px; }
  .community-card { margin-top: 64px; }
  .community-background img { width: 120%; height: 100%; left: -10%; top: 0; filter: blur(18.5px); }
  .ecosystem-steps { grid-template-columns: repeat(5, minmax(0, 1fr)); height: auto; gap: 12px; margin-top: 36px; }
  .ecosystem-steps li:first-child, .ecosystem-steps li:last-child { padding: 0; }
  .ecosystem-icon { width: 42.6px; }
  .ecosystem-steps h3 { margin-top: 12px; font-size: 12px; white-space: normal; }
  .ecosystem-divider { display: none; }
  .community-note { margin-top: 40px; font-size: 20px; }
  .community-copy .copy-rule { margin-top: 16px; }
  .music-card { margin-top: 48px; }
  .music-poster > img { inset: auto; left: -8.5%; top: -16.05%; }
  .music-services { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; margin-top: 36px; }
  .music-service-image { width: 100%; height: auto; aspect-ratio: 154 / 89; border-radius: 10px; }
  .music-service-image img { position: absolute; }
  .music-services h3 { margin-top: 14px; font-size: 14px; white-space: normal; }
  .music-divider { display: none; }
  .music-note { margin-top: 36px; }
  .music-rule { margin-top: 18px; }
  .waveform { width: 46px; height: 22px; left: auto; right: 20px; top: -12px; }
}
@media (max-width: 560px) {
  .service-card { padding: 24px 20px; }
  .advantages { grid-template-columns: 1fr; }
  .advantage { padding: 18px 20px; }
  .advantage + .advantage { border-top: 1px solid #ffffff80; }
  .advantage-divider { display: none; }
  .kol-workflow { grid-template-columns: 1fr; gap: 24px; }
  .kol-workflow li { min-height: 0; }
  .kol-workflow h4 { min-height: 0; }
  .publishing-step { min-height: 151px !important; }
  .kol-workflow .publishing-step h4 { max-width: 170px; }
  .ecosystem-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 16px; }
  .ecosystem-steps li:last-child { grid-column: 1 / -1; }
  .ecosystem-steps h3 { font-size: 13px; }
  .music-services { grid-template-columns: 1fr; gap: 24px; }
  .music-services li { display: grid; grid-template-columns: 44% minmax(0, 1fr); gap: 16px; align-items: center; }
  .music-services h3 { margin: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .kol-preview, .kol-preview-artwork { transition: none; }
}
</style>
