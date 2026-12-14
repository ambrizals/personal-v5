<script setup lang="ts">
import { HEADER_SOCIAL_MENUS, HEADER_WEB_MENUS } from "~/constant/header";
const colorMode = useColorMode();
const { t, locale } = useI18n();
const localePath = useLocalePath();
// <html lang>, hreflang alternates and canonical for the active locale.
const i18nHead = useLocaleHead({ addSeoAttributes: true, addDirAttribute: true });

const isDark = computed({
  get() {
    return colorMode.value === "dark";
  },
  set() {
    colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
  },
});

const menuResponsive = ref(false);
function resizeEvent(_: UIEvent) {
  menuResponsive.value = false;
}

function toggleMenuResponsive() {
  menuResponsive.value = !menuResponsive.value;
}

onMounted(() => {
  window.addEventListener("resize", resizeEvent);
});

onUnmounted(() => {
  window.removeEventListener("resize", resizeEvent);
});

useHead({
  titleTemplate: (title) => title ? `${title} - Ambrizal Personal Site` : 'Ambrizal Personal Site',
  htmlAttrs: computed(() => ({ ...i18nHead.value.htmlAttrs, lang: locale.value === 'id' ? 'id' : 'en' })),
  // Pages set their own canonical (blog pages point /en/blog/* at the Indonesian URL).
  link: computed(() => (i18nHead.value.link ?? []).filter((l: any) => l.rel !== 'canonical')),
  meta: computed(() => i18nHead.value.meta ?? []),
})
</script>

<template>
  <div>
    <NuxtLoadingIndicator />
    <header class="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur">
      <div class="container flex py-3 justify-between items-center font-mono text-sm">
        <NuxtLink :to="localePath('/')" class="text-base font-semibold" aria-label="Ambrizal">
          <span class="text-green-600 dark:text-green-400">~/</span>ambrizal<span class="term-caret" aria-hidden="true" />
        </NuxtLink>
        <nav class="hidden md:flex gap-6 items-center">
          <NuxtLink
            v-for="menu in HEADER_WEB_MENUS"
            :to="localePath(menu.to)"
            :key="menu.name"
            class="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
            exact-active-class="!text-green-600 dark:!text-green-400"
          >
            <span class="opacity-60">&gt;</span> {{ t(`nav.${menu.key}`) }}
          </NuxtLink>
        </nav>
        <div class="flex gap-3 items-center">
          <LangSwitcher class="hidden md:inline-flex" />
          <LazyColorScheme>
            <UButton
              color="gray"
              variant="ghost"
              :aria-label="isDark ? t('menu.themeLight') : t('menu.themeDark')"
              :icon="isDark ? 'i-heroicons-sun-20-solid' : 'i-heroicons-moon-20-solid'"
              @click="isDark = !isDark"
            />
          </LazyColorScheme>
          <UButton
            color="gray"
            variant="ghost"
                        :aria-label="t('menu.open')"
            :icon="menuResponsive ? 'i-heroicons-x-mark-20-solid' : 'i-heroicons-bars-3'"
            class="text-lg md:hidden"
            @click="toggleMenuResponsive()"
          />
        </div>
      </div>
    </header>

    <div class="bg-white dark:bg-gray-950 dark:text-gray-50 text-gray-800 min-h-[70vh]">
      <slot />
    </div>
    <SiteFooter />

    <USlideover
      v-model="menuResponsive"
      side="left"
      :ui="{ width: 'max-w-xs', background: 'bg-white dark:bg-gray-950', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }"
    >
      <div class="flex-1 flex flex-col font-mono text-sm">
        <div class="flex justify-between items-center px-4 py-3 border-b border-gray-200 dark:border-gray-800">
          <span class="text-base font-semibold"><span class="text-green-600 dark:text-green-400">~/</span>ambrizal</span>
          <UButton
            color="gray"
            variant="ghost"
            :aria-label="t('menu.close')"
            icon="i-heroicons-x-mark-20-solid"
            @click="menuResponsive = false"
          />
        </div>

        <nav class="flex flex-col p-2" :aria-label="t('menu.open')">
          <div class="px-3 pt-2 pb-1 text-xs text-gray-500 dark:text-gray-400">{{ t('menu.list') }}</div>
          <NuxtLink
            v-for="menu in HEADER_WEB_MENUS"
            :key="menu.name"
            :to="localePath(menu.to)"
            class="flex items-center gap-3 px-3 py-2.5 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900"
            exact-active-class="!bg-gray-100 dark:!bg-gray-900 !text-green-600 dark:!text-green-400"
            @click="menuResponsive = false"
          >
            <span class="opacity-60">&gt;</span>
            <UIcon :name="menu.icon" class="text-lg" dynamic />
            {{ t(`nav.${menu.key}`) }}
          </NuxtLink>
        </nav>

        <nav class="flex flex-col p-2 border-t border-gray-200 dark:border-gray-800" aria-label="Social media">
          <div class="px-3 pt-2 pb-1 text-xs text-gray-500 dark:text-gray-400">{{ t('menu.social') }}</div>
          <a
            v-for="menu in HEADER_SOCIAL_MENUS"
            :key="menu.name"
            :href="menu.link"
            target="_blank"
            rel="noopener"
            class="flex items-center gap-3 px-3 py-2.5 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900"
            @click="menuResponsive = false"
          >
            <span class="opacity-60">↗</span>
            <UIcon :name="menu.icon" class="text-lg" dynamic />
            {{ menu.name.toLowerCase() }}
          </a>
        </nav>

        <div class="mt-auto p-4 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{{ t('menu.theme') }}: {{ isDark ? 'dark' : 'light' }}</span>
          <UButton
            color="gray"
            variant="outline"
            size="xs"
            :icon="isDark ? 'i-heroicons-sun-20-solid' : 'i-heroicons-moon-20-solid'"
            @click="isDark = !isDark"
          >
            {{ t('menu.toggle') }}
          </UButton>
        </div>
        <div class="px-4 py-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{{ t('menu.language') }}</span>
          <LangSwitcher />
        </div>
      </div>
    </USlideover>
  </div>
</template>
