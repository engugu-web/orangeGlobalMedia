<template>
  <div class="services-lower">
    <section id="ooh-row" class="ooh-section service-section" aria-labelledby="ooh-title">
      <span class="section-number number-orange">04 / 07</span>
      <h2 id="ooh-title">OOH PARTNERSHIPS</h2>
      <p class="ooh-tagline">COST-EFFECTIVE OOH MEDIA SOLUTIONS FOR GLOBAL GAME PUBLISHERS</p>
      <p class="ooh-description">With screen media resources across the U.S., Thailand, and other key markets,<br class="desktop-break" /> we cover iconic landmarks, major commercial districts, exhibition venues, and transportation hubs.<br class="desktop-break" /> Competitive pricing helps game publishers maximize visual impact and event exposure</p>
      <div class="ooh-gallery">
        <figure v-for="(image, index) in oohImages" :key="image" class="ooh-card" tabindex="0" :aria-label="oohLabels[index]">
          <span class="ooh-card-artwork"><img :src="image" :alt="oohLabels[index]" width="907" height="907" loading="lazy" decoding="async" /></span>
        </figure>
      </div>
      <div class="ooh-workflow">
        <div class="workflow-decoration" aria-hidden="true">
          <div class="workflow-grid">
            <img class="grid-horizontal" :src="gridHorizontal" alt="" />
            <img class="grid-vertical" :src="gridVertical" alt="" />
          </div>
          <img class="glow-blue" :src="glowBlue" alt="" />
          <img class="glow-orange" :src="glowOrange" alt="" />
          <img class="glow-yellow" :src="glowYellow" alt="" />
        </div>
        <h3>STANDARDIZED OOH PARTNERSHIP<br />WORKFLOW</h3>
        <div class="workflow-scroll" tabindex="0" aria-label="OOH partnership workflow. Scroll horizontally on small screens to read all seven stages.">
          <img class="workflow-image" :src="oohWorkflow" alt="OOH workflow: partnership preparation, quotation and scheduling, contract and payment, creative asset preparation, campaign launch, campaign monitoring, and campaign wrap-up." width="4580" height="1028" loading="lazy" decoding="async" />
        </div>
      </div>
    </section>

    <section id="localized-row" class="pr-section service-section" aria-labelledby="pr-title">
      <div class="pr-copy">
        <span class="section-number number-orange">05 / 07</span>
        <p class="pr-kicker">REPUTATION MANAGEMENT:</p>
        <h2 id="pr-title">PR PARTNERSHIPS</h2>
        <p class="pr-description">Boosting game visibility through targeted media relations and coverage.</p>
        <dl class="pr-statistics">
          <div><dt>2000+</dt><dd>Gaming Media<br />Partnerships</dd></div>
          <div><dt>100+</dt><dd>Deep Partnerships with<br />Top- and Mid-Tier Media</dd></div>
        </dl>
      </div>
      <div class="media-mosaic" aria-label="Global gaming media partners">
        <figure v-for="logo in mediaLogos" :key="logo.id" class="media-logo" tabindex="0" :aria-label="logo.name" :style="{ '--logo-x': logo.x, '--logo-y': logo.y }">
          <img :src="logo.src" :alt="logo.name" width="160" height="160" loading="lazy" decoding="async" />
        </figure>
      </div>
    </section>

    <section id="celebrity-row" class="celebrity-section service-section" aria-labelledby="celebrity-title">
      <span class="section-number">06 / 07</span>
      <div class="celebrity-gallery">
        <figure v-for="(person, index) in celebrities" :key="person.name" class="celebrity-card" tabindex="0" :aria-label="person.name" :aria-describedby="`celebrity-name-${index}`" :style="{ '--portrait-x': person.x, '--portrait-y': person.y, '--portrait-angle': person.angle + 'deg', '--portrait-layer': 4 - Math.abs(index - 3) }">
          <div class="portrait-crop"><img :src="person.src" :alt="person.name" :style="person.crop" loading="lazy" decoding="async" /></div>
          <figcaption :id="`celebrity-name-${index}`" class="celebrity-name" :class="{ 'female-name': person.gender === 'female' }"><span>{{ person.name }}</span></figcaption>
        </figure>
      </div>
      <p class="celebrity-kicker">STAR POWER</p>
      <h2 id="celebrity-title">CELEBRITY ENDORSEMENT<br />PARTNERSHIPS</h2>
      <p class="celebrity-description">Exclusive Collaborations with<br />Top Southeast Asian Celebrities and Artists</p>
    </section>

    <section id="partnership-row" class="partnership-section" aria-labelledby="partnership-title">
      <span class="section-number">07 / 07</span>
      <p class="partnership-kicker">CROSS-INDUSTRY EMPOWERMENT</p>
      <h2 id="partnership-title">PARTNERSHIPS</h2>
      <p class="partnership-description">Creating global collaborations to drive brand growth and user acquisition.</p>
      <div class="partnership-gallery">
        <figure v-for="partnership in partnerships" :key="partnership.src" class="partnership-card">
          <img :src="partnership.src" :alt="partnership.alt" :style="partnership.crop" loading="lazy" decoding="async" />
        </figure>
      </div>
    </section>
  </div>
</template>

<script setup>
import gridHorizontal from '../../assets/services/figma/imgGroup63.svg';
import gridVertical from '../../assets/services/figma/imgGroup61.svg';
import glowBlue from '../../assets/services/figma/imgEllipse24.svg';
import glowOrange from '../../assets/services/figma/imgEllipse23.svg';
import glowYellow from '../../assets/services/figma/imgEllipse25.svg';
import baifern from '../../assets/services/figma/imgRectangle131.webp';
import mai from '../../assets/services/figma/imgRectangle144.webp';
import buakaw from '../../assets/services/figma/imgRectangle146.webp';
import mario from '../../assets/services/figma/imgRectangle148.webp';
import treechada from '../../assets/services/figma/imgRectangle147.webp';
import bie from '../../assets/services/figma/imgRectangle145.webp';
import prang from '../../assets/services/figma/imgRectangle140.webp';
import partnership159 from '../../assets/services/figma/imgRectangle159.webp';
import partnership155 from '../../assets/services/figma/imgRectangle155.webp';
import partnership154 from '../../assets/services/figma/imgRectangle154.webp';
import partnership157 from '../../assets/services/figma/imgRectangle157.webp';
import partnership158 from '../../assets/services/figma/imgRectangle158.webp';
import ooh1 from '../../assets/services/delivery/ooh-1.webp';
import ooh2 from '../../assets/services/delivery/ooh-2.webp';
import ooh3 from '../../assets/services/delivery/ooh-3.webp';
import ooh4 from '../../assets/services/delivery/ooh-4.webp';
import ooh5 from '../../assets/services/delivery/ooh-5.webp';
import oohWorkflow from '../../assets/services/delivery/ooh-workflow.webp';

const oohImages = [ooh1, ooh2, ooh3, ooh4, ooh5];
const oohLabels = ['Love and Deepspace billboard at Times Square', 'Punishing: Gray Raven billboard at Times Square', 'Infinity Nikki billboard at Times Square', 'Love and Deepspace outdoor campaign', 'Infinity Nikki outdoor campaign'];
const logoAssets = import.meta.glob('../../assets/services/delivery/pr-*.webp', { eager: true, import: 'default' });
// Positions preserve the staggered media constellation in the Figma artwork.
const logoPositions = [
  [107,102,0], [114,306,0], [134,510,100], [109,612,452], [115,204,53],
  [121,408,53], [135,714,300], [108,102,100], [116,306,100], [136,510,0],
  [112,102,200], [117,306,200], [137,510,200], [113,102,300], [124,102,400],
  [129,102,500], [118,306,300], [138,510,300], [125,306,400], [139,510,400],
  [130,306,500], [110,0,253], [119,204,153], [122,408,153], [141,612,153],
  [111,0,153], [126,0,353], [120,204,253], [127,204,353], [132,204,453],
  [123,408,253], [142,612,253], [128,408,353], [143,612,353], [133,408,453],
];
const logoNames = {
  107: 'Pocket Gamer', 108: 'IGN', 110: 'Game Informer', 111: 'GameTrailers',
  109: 'Pocket Tactics', 112: 'GamesRadar+', 113: '148Apps', 115: "Tom's Guide", 116: 'Must Play', 117: 'The Verge', 118: 'VentureBeat', 119: 'DualShockers', 122: 'PlayNoMore', 123: 'Gamezebo',
  124: 'Shacknews', 126: 'BlueStacks', 127: 'New Game Plus', 128: 'Kotaku',
  129: 'This Is Game', 130: 'Game Rant', 132: 'Rock Paper Shotgun', 133: 'Polygon',
  134: 'Xbox', 136: 'PC Gamer', 137: 'Tecnogaming', 138: 'Eurogamer', 139: 'PC Master Race',
  141: 'GameRevolution', 142: 'GameSpot', 143: 'AppAdvice',
};
const mediaLogos = logoPositions.map(([id, x, y]) => ({ id, x, y, name: logoNames[id] || 'Gaming media partner', src: logoAssets[`../../assets/services/delivery/pr-${id}.webp`] }));
const celebrities = [
  { name: 'Baifern', gender: 'female', src: baifern, x: 89.61, y: 61.98, angle: -12, crop: { width: '100%', height: '125%', left: '.44%', top: '-2.86%' } },
  { name: 'Mai Davika', gender: 'female', src: mai, x: 262.94, y: 26.11, angle: -8 },
  { name: 'Buakaw', gender: 'male', src: buakaw, x: 447.73, y: 6.73, angle: -4 },
  { name: 'Mario Maurer', gender: 'male', src: mario, x: 619, y: 0, angle: 0, crop: { width: '100%', height: '149.96%', left: '-.04%', top: '-4.11%' } },
  { name: 'Treechada Petcharat', gender: 'female', src: treechada, x: 791.78, y: 7.68, angle: 4, crop: { width: '100%', height: '150%', left: '1.1%', top: '-9.23%' } },
  { name: 'Bie Thassapak Hsu', gender: 'male', src: bie, x: 977.11, y: 25.94, angle: 8, crop: { width: '100%', height: '156.32%', left: '2.62%', top: '-9.49%' } },
  { name: 'Prang Kannarun', gender: 'female', src: prang, x: 1147.61, y: 61.56, angle: 12, crop: { width: '100%', height: '150.34%', left: '-.31%', top: '-15.12%' } },
];
const partnerships = [
  { src: partnership159, alt: 'Game collaboration with a beverage brand', crop: { width: '182.34%', height: '140.15%', left: '-2.56%', top: '-7.57%' } },
  { src: partnership155, alt: 'Game and entertainment brand collaboration', crop: { width: '184.54%', height: '103.41%', left: '-37.35%', top: '-3.41%' } },
  { src: partnership154, alt: 'Game collaboration at a retail pop-up', crop: { width: '133.16%', height: '100%', left: '-7.87%', top: 0 } },
  { src: partnership157, alt: 'CoCo and game collaboration event' },
  { src: partnership158, alt: 'Game community at a cross-industry event' },
];
</script>

<style scoped>
.services-lower { width: 100%; max-width: 1920px; margin-inline: auto; color: #000; }
.services-lower figure { margin: 0; }
.service-section { width: calc(1440 * var(--du)); margin-inline: auto; position: relative; }
.services-lower h2 { font: 500 calc(42 * var(--du))/1 var(--font-display); }
.section-number { display: inline-grid; place-items: center; width: calc(60 * var(--du)); height: calc(26 * var(--du)); border: 1px solid currentColor; border-radius: calc(6 * var(--du)); font: 400 calc(14 * var(--du))/1.2 var(--font-body); white-space: nowrap; }
.number-orange { color: #fff; background: #ea5a2e; border-color: #ea5a2e; }
.ooh-section { min-height: calc(1026 * var(--du)); text-align: center; transform: translateX(calc(6 * var(--du))); }
.ooh-section > .section-number { position: absolute; left: 0; top: 0; }
.ooh-tagline, .ooh-description { font: 400 calc(16 * var(--du))/1.2 var(--font-body); }
.ooh-tagline { margin-top: calc(24 * var(--du)); }
.ooh-description { width: calc(675 * var(--du)); margin: calc(24 * var(--du)) auto 0; }
.ooh-gallery { display: flex; justify-content: space-between; align-items: center; margin-top: calc(26 * var(--du)); padding-block: calc(60 * var(--du)); mask: linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent); }
.ooh-card { --preview-unit: var(--du); flex: 0 0 calc(220 * var(--du)); position: relative; z-index: 0; border-radius: calc(14 * var(--du)); outline-offset: 4px; transition: z-index 0s 450ms; }
.ooh-card-artwork { display: block; position: relative; width: 100%; overflow: hidden; border-radius: inherit; pointer-events: none; transform: scale(1) rotate(0deg); transition: transform 450ms cubic-bezier(.22,.61,.36,1), box-shadow 450ms cubic-bezier(.22,.61,.36,1); }
/* Cover the gray frame baked into the photos, including its rounded corners. */
.ooh-card-artwork::after { content: ""; position: absolute; inset: 0; border: calc(4 * var(--preview-unit)) solid transparent; border-radius: inherit; transition: border-color 450ms cubic-bezier(.22,.61,.36,1); }
.ooh-card img { width: 100%; height: auto; }
.ooh-card:hover, .ooh-card:focus-visible { z-index: 2; transition-delay: 0s; }
.ooh-card:hover .ooh-card-artwork, .ooh-card:focus-visible .ooh-card-artwork { transform: scale(1.15826) rotate(-8deg); box-shadow: calc(10 * var(--preview-unit)) calc(8 * var(--preview-unit)) calc(15.3 * var(--preview-unit)) #0000004a; }
.ooh-card:hover .ooh-card-artwork::after, .ooh-card:focus-visible .ooh-card-artwork::after { border-color: #ea5a2e; }
.ooh-workflow { position: relative; isolation: isolate; margin-top: calc(25 * var(--du)); padding-bottom: calc(129 * var(--du)); }
.ooh-workflow h3 { font: 400 calc(26 * var(--du))/1.2 var(--font-display); }
.workflow-decoration { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
.workflow-grid { position: absolute; left: calc(39 * var(--du)); top: calc(-46 * var(--du)); width: calc(1361 * var(--du)); height: calc(544 * var(--du)); mask: url('../../assets/services/figma/imgGroup62.svg') center / contain no-repeat; }
.workflow-grid img { position: absolute; max-width: none; }
.grid-horizontal { left: calc(-39 * var(--du)); top: calc(43 * var(--du)); width: calc(1440 * var(--du)); height: auto; }
.grid-vertical { left: calc(-8 * var(--du)); top: calc(-9 * var(--du)); width: calc(1375 * var(--du)); height: auto; }
.workflow-decoration > img { position: absolute; max-width: none; height: auto; }
.glow-blue { width: calc(1200 * var(--du)); left: calc(180 * var(--du)); top: calc(-9 * var(--du)); }
.glow-orange { width: calc(671 * var(--du)); left: calc(1 * var(--du)); top: calc(-81 * var(--du)); }
.glow-yellow { width: calc(487 * var(--du)); left: calc(112 * var(--du)); top: calc(-40 * var(--du)); }
.workflow-scroll { width: calc(1137 * var(--du)); margin: calc(28 * var(--du)) auto 0; border-radius: calc(18 * var(--du)); }
.workflow-image { width: 100%; height: calc(249 * var(--du)); border-radius: inherit; object-fit: cover; box-shadow: 2px 4px 4px #0004; }
.pr-section { margin-top: calc(138 * var(--du)); min-height: calc(580 * var(--du)); display: grid; grid-template-columns: calc(409 * var(--du)) calc(794 * var(--du)); gap: calc(270 * var(--du)); transform: translateX(calc(5 * var(--du))); }
.pr-copy { padding-top: calc(114 * var(--du)); }
.pr-kicker { margin-top: calc(33 * var(--du)); font: 300 calc(24 * var(--du))/1 var(--font-display); white-space: nowrap; }
.pr-copy h2 { white-space: nowrap; }
.pr-description { max-width: calc(345 * var(--du)); margin-top: calc(26 * var(--du)); font: 400 calc(16 * var(--du))/1.2 var(--font-body); }
.pr-statistics { display: grid; grid-template-columns: calc(174 * var(--du)) 1fr; margin: calc(70 * var(--du)) 0 0; }
.pr-statistics dt { font: 400 calc(28 * var(--du))/1.2 var(--font-display); color: #ea5a2e; }
.pr-statistics dd { margin: 0; font: 600 calc(16 * var(--du))/1.2 var(--font-body); }
.media-mosaic { position: relative; height: calc(580 * var(--du)); }
.media-logo { position: absolute; left: calc(var(--logo-x) * var(--du)); top: calc(var(--logo-y) * var(--du)); width: calc(80 * var(--du)); height: calc(80 * var(--du)); border-radius: calc(14 * var(--du)); box-shadow: 0 calc(4 * var(--du)) calc(8 * var(--du)) #0000000b; transition: transform .2s ease, box-shadow .2s ease; }
.media-logo img { width: 100%; height: 100%; object-fit: contain; }
.media-logo:hover, .media-logo:focus-visible { z-index: 3; transform: scale(1.25); box-shadow: 0 5px 20px #0002; }
.celebrity-section { margin-top: calc(233 * var(--du)); min-height: calc(499 * var(--du)); text-align: center; padding-top: calc(37 * var(--du)); transform: translateX(calc(5 * var(--du))); }
.celebrity-section > .section-number { position: absolute; top: calc(37 * var(--du)); left: 0; }
.celebrity-gallery { position: relative; height: calc(268 * var(--du)); }
.celebrity-card { position: absolute; width: calc(200 * var(--du)); height: calc(200 * var(--du)); left: calc(var(--portrait-x) * var(--du)); top: calc(var(--portrait-y) * var(--du)); z-index: var(--portrait-layer); border-radius: calc(20 * var(--du)); }
.portrait-crop { position: relative; width: 100%; height: 100%; border-radius: inherit; overflow: hidden; transform: rotate(var(--portrait-angle)); transition: transform .25s ease; pointer-events: none; }
.portrait-crop img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; }
.celebrity-card:hover, .celebrity-card:focus-visible { z-index: 10; }
.celebrity-card:hover .portrait-crop, .celebrity-card:focus-visible .portrait-crop { transform: rotate(0deg) scale(1.08); }
.celebrity-name { --bubble-unit: var(--du); --bubble-width: 86; --bubble-color: #37bce8; position: absolute; isolation: isolate; left: 50%; bottom: calc(100% + 12 * var(--du)); transform: translateX(-50%); display: grid; grid-template-rows: 76% 24%; place-items: center; width: max-content; min-width: calc(var(--bubble-width) * var(--bubble-unit)); height: calc(25 * var(--bubble-unit)); font: 400 calc(10 * var(--bubble-unit))/1.2 var(--font-display); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity .15s; }
/* Extend only the pill's straight middle; keep the original 19px body and 6px tip. */
.celebrity-name::before { content: ""; position: absolute; z-index: -1; top: 0; inset-inline: 0; height: calc(19 * var(--bubble-unit)); border-radius: calc(9.5 * var(--bubble-unit)); background: var(--bubble-color); }
.celebrity-name::after { content: ""; position: absolute; z-index: -1; bottom: 0; left: 50%; width: calc(6.928 * var(--bubble-unit)); height: calc(6 * var(--bubble-unit)); transform: translateX(-50%); clip-path: polygon(0 0, 100% 0, 50% 100%); background: var(--bubble-color); }
.celebrity-name > span { grid-row: 1; padding-inline: calc(9 * var(--bubble-unit)); }
.female-name { --bubble-width: 72; --bubble-color: #ea5d2e; bottom: auto; top: calc(100% + 12 * var(--du)); grid-template-rows: 24% 76%; }
.female-name::before { top: calc(6 * var(--bubble-unit)); }
.female-name::after { top: 0; bottom: auto; transform: translateX(-50%) rotate(180deg); }
.female-name > span { grid-row: 2; }
.celebrity-card:hover .celebrity-name, .celebrity-card:focus-visible .celebrity-name { opacity: 1; transform: translateX(-50%); }
.celebrity-kicker { font: 300 calc(24 * var(--du))/1 var(--font-display); }
.celebrity-section h2 { margin-top: calc(24 * var(--du)); }
.celebrity-description { margin-top: calc(24 * var(--du)); font: 400 calc(16 * var(--du))/1.2 var(--font-body); }
.partnership-section { position: relative; width: calc(1680 * var(--du)); min-height: calc(619 * var(--du)); margin: calc(214 * var(--du)) auto 0; padding: calc(71 * var(--du)) calc(120 * var(--du)) calc(103 * var(--du)); border-radius: calc(40 * var(--du)); background: linear-gradient(#f3f6fd, #fff); text-align: center; transform: translateX(calc(6 * var(--du))); }
.partnership-section > .section-number { position: absolute; top: calc(69 * var(--du)); left: calc(120 * var(--du)); }
.partnership-kicker { font: 300 calc(24 * var(--du))/1 var(--font-display); }
.partnership-section h2 { margin-top: calc(20 * var(--du)); }
.partnership-description { margin-top: calc(38 * var(--du)); font: 400 calc(16 * var(--du))/1.2 var(--font-body); }
.partnership-gallery { display: grid; grid-template-columns: repeat(5, 1fr); gap: calc(30 * var(--du)); margin-top: calc(38 * var(--du)); }
.partnership-card { position: relative; aspect-ratio: 1; overflow: hidden; border-radius: calc(16 * var(--du)); box-shadow: 0 calc(4 * var(--du)) calc(18 * var(--du)) #0003; }
.partnership-card img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; }
.services-lower figure:focus-visible, .workflow-scroll:focus-visible { outline: 2px solid var(--orange); outline-offset: 5px; }

@media (max-width: 1023px) {
  .service-section { width: calc(100% - 40px); transform: none; }
  .services-lower h2 { font-size: clamp(26px, 5vw, 40px); line-height: 1.1; }
  .section-number { width: 60px; height: 26px; font-size: 14px; border-radius: 6px; }
  .ooh-section { min-height: 0; }
  .ooh-section > .section-number { position: static; margin-bottom: 24px; }
  .ooh-tagline, .ooh-description { font-size: 15px; line-height: 1.5; }
  .ooh-tagline { margin: 20px auto 0; max-width: 600px; }
  .ooh-description { width: auto; max-width: 675px; margin-top: 20px; }
  .desktop-break { display: none; }
  .ooh-gallery { margin: 30px -20px 0; padding: 60px 32px; gap: 24px; overflow-x: auto; justify-content: flex-start; mask: none; scroll-snap-type: x proximity; }
  .ooh-card { --preview-unit: 1px; flex-basis: clamp(160px, 25vw, 220px); border-radius: 14px; scroll-snap-align: center; scroll-margin-inline: 40px; }
  .ooh-workflow { margin-top: 46px; padding-bottom: 40px; }
  .ooh-workflow h3 { font-size: 22px; line-height: 1.25; }
  .workflow-decoration { overflow: hidden; }
  .workflow-grid { inset: 0; width: 100%; height: 100%; }
  .workflow-grid img { width: 100%; }
  .workflow-decoration > img { width: 75%; top: 15%; left: 15%; }
  .workflow-decoration .glow-orange { left: -10%; }
  .workflow-scroll { width: 100%; margin-top: 28px; overflow-x: auto; padding-bottom: 10px; border-radius: 14px; }
  .workflow-image { width: max(100%, 900px); max-width: none; height: auto; }
  .pr-section { margin-top: 80px; min-height: 0; grid-template-columns: 1fr; gap: 44px; }
  .pr-copy { padding-top: 0; }
  .pr-kicker { margin-top: 28px; font-size: 20px; white-space: normal; }
  .pr-copy h2 { margin-top: 6px; white-space: normal; }
  .pr-description { max-width: 450px; margin-top: 20px; font-size: 16px; line-height: 1.5; }
  .pr-statistics { grid-template-columns: 174px 1fr; margin-top: 32px; }
  .pr-statistics dt { font-size: 28px; }
  .pr-statistics dd { font-size: 15px; }
  .media-mosaic { --logo-unit: min(1px, calc((100vw - 40px) / 794)); width: calc(794 * var(--logo-unit)); height: calc(580 * var(--logo-unit)); margin-inline: auto; }
  .media-logo { width: calc(80 * var(--logo-unit)); height: calc(80 * var(--logo-unit)); left: calc(var(--logo-x) * var(--logo-unit)); top: calc(var(--logo-y) * var(--logo-unit)); border-radius: calc(14 * var(--logo-unit)); }
  .celebrity-section { margin-top: 100px; min-height: 0; padding-top: 0; }
  .celebrity-section > .section-number { position: static; margin-bottom: 30px; }
  .celebrity-gallery { height: auto; display: flex; gap: 20px; margin-inline: -20px; padding: 40px 30px; overflow-x: auto; scroll-snap-type: x proximity; }
  .celebrity-card { position: relative; left: auto; top: auto; flex: 0 0 150px; width: 150px; height: 150px; border-radius: 16px; scroll-snap-align: center; }
  .portrait-crop { transform: none; }
  .celebrity-name { --bubble-unit: 1px; bottom: calc(100% + 10px); }
  .female-name { top: calc(100% + 10px); bottom: auto; }
  .celebrity-card:hover .portrait-crop, .celebrity-card:focus-visible .portrait-crop { transform: scale(1.06); }
  .celebrity-kicker { margin-top: 20px; font-size: 22px; }
  .celebrity-section h2 { margin-top: 20px; }
  .celebrity-description { margin-top: 24px; font-size: 16px; line-height: 1.5; }
  .partnership-section { width: calc(100% - 24px); min-height: 0; margin-top: 100px; padding: 36px 20px 48px; border-radius: 28px; transform: none; }
  .partnership-section > .section-number { position: static; margin-bottom: 26px; }
  .partnership-kicker { font-size: 20px; line-height: 1.3; }
  .partnership-section h2 { margin-top: 16px; }
  .partnership-description { margin-top: 24px; font-size: 16px; line-height: 1.5; }
  .partnership-gallery { grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 32px; }
  .partnership-card { border-radius: 12px; }
}
@media (max-width: 540px) {
  .pr-statistics { grid-template-columns: 1fr 1.3fr; gap: 12px; }
  .partnership-gallery { grid-template-columns: repeat(2, 1fr); gap: 16px; }
  .partnership-gallery figure:last-child { width: calc((100% - 16px) / 2); grid-column: 1 / -1; justify-self: center; }
}
@media (prefers-reduced-motion: reduce) {
  .ooh-card, .ooh-card-artwork, .ooh-card-artwork::after, .media-logo, .portrait-crop, .celebrity-name { transition: none; }
}
</style>
