<script setup lang="ts">
/**
 * Overrides the default MDC ProseImg so content images keep their raw
 * `/ias/...` URLs (no Nuxt Image provider rewrite) and get `data-zoomable`
 * so `medium-zoom` can attach to them.
 */
defineProps<{
  src: string;
  alt?: string;
  title?: string;
  width?: string | number;
  height?: string | number;
}>();
</script>

<template>
  <img
    :src="src"
    :alt="alt || ''"
    :title="title"
    :width="typeof width === 'number' ? width : width ? Number(width) : undefined"
    :height="typeof height === 'number' ? height : height ? Number(height) : undefined"
    loading="lazy"
    decoding="async"
    data-zoomable
  />
</template>
