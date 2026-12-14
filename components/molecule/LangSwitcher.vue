<script setup lang="ts">
const { locale, locales, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()

const items = computed(() =>
  locales.value.map((l) => {
    const item = typeof l === 'string' ? { code: l } : l
    return { code: item.code as string, to: switchLocalePath(item.code as 'id' | 'en') }
  })
)
</script>

<template>
  <div class="inline-flex items-center rounded-md border border-gray-300 dark:border-gray-700 font-mono text-xs overflow-hidden" role="group" :aria-label="t('menu.language')">
    <NuxtLink
      v-for="item in items"
      :key="item.code"
      :to="item.to"
      :hreflang="item.code"
      :aria-current="locale === item.code ? 'true' : undefined"
      class="px-2 py-1 transition"
      :class="locale === item.code
        ? 'bg-green-600 text-white dark:bg-green-500 dark:text-gray-950'
        : 'text-gray-600 dark:text-gray-300 hover:text-green-700 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-950'"
    >
      {{ item.code.toUpperCase() }}
    </NuxtLink>
  </div>
</template>
