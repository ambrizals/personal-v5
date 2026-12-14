<script setup lang="ts">
import { HEADER_SOCIAL_MENUS, HEADER_WEB_MENUS } from '~/constant/header'
const { t } = useI18n()
const localePath = useLocalePath()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 font-mono text-sm">
    <div class="container py-8 flex flex-col md:flex-row gap-6 md:items-center justify-between">
      <div>
        <div class="text-gray-800 dark:text-gray-100"><span class="text-green-600 dark:text-green-400">~/</span>ambrizal</div>
        <div class="text-gray-500 dark:text-gray-400 text-xs mt-1">© {{ year }} Ambrizal Suryadinata · {{ t('footer.built') }}</div>
      </div>
      <nav class="flex flex-wrap gap-x-5 gap-y-1 text-gray-600 dark:text-gray-300">
        <NuxtLink v-for="m in HEADER_WEB_MENUS" :key="m.name" :to="localePath(m.to)" class="hover:text-green-600 dark:hover:text-green-400">{{ t(`nav.${m.key}`) }}</NuxtLink>
      </nav>
      <div class="flex gap-3 text-xl text-gray-500 dark:text-gray-400">
        <a v-for="s in HEADER_SOCIAL_MENUS" :key="s.name" :href="s.link" target="_blank" rel="noopener" :aria-label="s.name" class="hover:text-green-600 dark:hover:text-green-400">
          <UIcon :name="s.icon" dynamic />
        </a>
      </div>
    </div>
  </footer>
</template>
