<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<template>
  <div class="term-window">
    <div class="term-bar">
      <span class="term-dots" aria-hidden="true"><i /><i /><i /></span>
      <span v-if="title" class="term-title">{{ title }}</span>
    </div>
    <div class="term-body">
      <slot />
    </div>
  </div>
</template>
