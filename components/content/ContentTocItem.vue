<script setup lang="ts">
import type { TocLink } from "~/types/content";

defineProps<{ item: TocLink }>();
</script>

<template>
  <li class="toc-list-item">
    <a class="toc-link" :href="item.id ? `#${item.id}` : undefined">
      {{ item.text }}
    </a>
    <ul v-if="item.children?.length" class="toc-list is-collapsible">
      <ContentTocItem
        v-for="child in item.children"
        :key="child.id || child.text"
        :item="child"
      />
    </ul>
  </li>
</template>
