<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
const props = defineProps<{ scene: string; alt: string; caption: string }>();
const { lang } = useData();
const en = computed(() => lang.value !== 'es');
const src = computed(() =>
  withBase(`/guide-shots/${props.scene}-${en.value ? 'en' : 'es'}.png`),
);
</script>
<template>
  <figure class="guide-shot">
    <a
      :href="src"
      :aria-label="`${en ? 'View full-size screenshot' : 'Ver captura a tamaño completo'}: ${caption}`"
    >
      <img
        :src="src"
        :alt="alt"
        loading="lazy"
        width="1280"
        :height="scene === 'connections' ? undefined : 800"
      />
    </a>
    <figcaption>
      <strong>{{ caption }}</strong><span>{{
        en
          ? 'Real browser UI · synthetic example · select image to enlarge'
          : 'Interfaz real en navegador · ejemplo sintético · pulsa para ampliar'
      }}</span>
    </figcaption>
  </figure>
</template>
