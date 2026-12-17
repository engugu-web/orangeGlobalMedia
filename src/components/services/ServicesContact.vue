<template>
  <dialog ref="dialog" class="services-contact" aria-label="Contact Orange Global Media" @cancel.prevent="$emit('close')">
    <button type="button" class="close-contact" aria-label="Close contact" @click="$emit('close')">Close <span aria-hidden="true">×</span></button>
    <Footer v-if="open" overlay @navigate="$emit('close')" />
  </dialog>
</template>
<script setup>
import { ref, watch, onBeforeUnmount } from 'vue';
import Footer from '../Footer.vue';
const props = defineProps({ open: Boolean });
defineEmits(['close']);
const dialog = ref(null);
let previousOverflow;
watch(() => props.open, (open) => {
  if (open) {
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialog.value?.showModal();
  } else {
    dialog.value?.close();
    document.documentElement.style.overflow = previousOverflow ?? '';
    // The mobile menu closes as Contact opens, so its trigger is now hidden.
    if (!document.activeElement?.getClientRects().length || document.activeElement === document.body) {
      const menu = document.querySelector('.menu-toggle');
      if (menu?.getClientRects().length) menu.focus();
    }
  }
}, { flush: 'post' });
onBeforeUnmount(() => { if (props.open) document.documentElement.style.overflow = previousOverflow ?? ''; });
</script>
<style scoped>
.services-contact { position: fixed; inset: 0; width: 100%; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; background: #000; color: white; overflow: auto; }
.services-contact[open] { display: grid; place-items: center; }
.services-contact::backdrop { background: black; }
.close-contact { position: fixed; right: 30px; top: 24px; z-index: 5; display: flex; align-items: center; gap: 16px; background: #ffffff12; color: white; border: 1px solid #ffffff66; border-radius: 30px; padding: 10px 20px; font: 16px/1 var(--font-body); }
.close-contact span { font-size: 28px; }
.services-contact :deep(.site-footer) { --du: min(calc(100vw / 1920), calc(100dvh / 1080)); width: calc(1920 * var(--du)); }
@media (max-width: 1023px) {
  .services-contact :deep(.site-footer) { width: 100%; min-height: 100dvh; display: grid; place-items: center; }
  .close-contact { top: 16px; right: 16px; }
}
</style>
