<template>
  <Header />
  <main class="services-page">
    <ServicesHero />
    <h2 class="services-intro">END-TO-END MARKETING<br />SOLUTIONS</h2>
    <ServicesUpper />
    <ServicesLower />
  </main>
  <Footer full-screen-contact @contact="contactOpen = true" />
  <ServicesContact :open="contactOpen" @close="contactOpen = false" />
</template>
<script setup>
import { ref } from 'vue';
import Header from '../components/Header.vue';
import Footer from '../components/Footer.vue';
import ServicesHero from '../components/services/ServicesHero.vue';
import ServicesUpper from '../components/services/ServicesUpper.vue';
import ServicesLower from '../components/services/ServicesLower.vue';
import ServicesContact from '../components/services/ServicesContact.vue';
const contactOpen = ref(false);
</script>
<style scoped>
.services-page { max-width: 1920px; margin-inline: auto; padding-bottom: calc(183 * var(--du)); }
.services-page :deep(.services-lower) { margin-top: calc(157 * var(--du)); }
.services-intro { font: 500 calc(58 * var(--du))/1 var(--font-display); text-align: center; margin: calc(165 * var(--du)) auto calc(170 * var(--du)); }
@media (max-width: 1023px) {
  .services-page { padding-bottom: 80px; }
  .services-page :deep(.services-lower) { margin-top: 80px; }
  .services-intro { font-size: clamp(26px, 4.5vw, 46px); margin: 90px 20px 70px; }
}
</style>
