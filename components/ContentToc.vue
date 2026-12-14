<script setup lang="ts">
import type { Toc } from "~/types/content";

defineProps<{ toc?: Toc | null }>();
</script>

<template>
  <nav v-if="toc?.links?.length" class="toc">
    <ul class="toc-list">
      <ContentTocItem
        v-for="item in toc.links"
        :key="item.id || item.text"
        :item="item"
      />
    </ul>
  </nav>
</template>
