<script setup lang="ts">
/** Shown on English pages that render Indonesian-only blog content. */
const { locale, t } = useI18n()
</script>

<template>
  <div
    v-if="locale !== 'id'"
    class="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-yellow-500/60 bg-yellow-50 dark:bg-yellow-950/30 px-4 py-3 font-mono text-sm text-yellow-800 dark:text-yellow-200"
    role="note"
  >
    <UIcon name="i-heroicons-language" class="text-lg shrink-0" dynamic />
    <span class="flex-1 min-w-0">{{ t('notice.blogLanguage') }} <span lang="id">(Blog ini hanya tersedia dalam Bahasa Indonesia.)</span></span>
  </div>
</template>
