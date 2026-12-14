<script setup lang="ts">
const { t } = useI18n()
/** Terminal-style section heading, e.g. `$ ls ./projects`, with an optional "view all" link. */
defineProps<{
  command: string
  to?: string
  linkLabel?: string
}>()
</script>

<template>
  <div class="flex items-end justify-between gap-4 mb-4">
    <h2 class="font-mono text-lg md:text-xl font-semibold">
      <span class="text-green-600 dark:text-green-400">$</span> {{ command }}
    </h2>
    <NuxtLink
      v-if="to"
      :to="to"
      class="font-mono text-sm text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400"
    >
      {{ linkLabel ?? t('home.allPosts') }} →
    </NuxtLink>
  </div>
</template>
