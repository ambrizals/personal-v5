<script setup lang="ts">
import { HEADER_SOCIAL_MENUS, HEADER_WEB_MENUS } from "~/constant/header";
const router = useRouter();
const colorMode = useColorMode();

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

function openLink(to: string, target?: string) {
  menuResponsive.value = false;
  if (to.includes("http")) {
    window.open(to, target ?? "_blank");
  } else {
    router.replace(to);
  }
}

useHead({
  titleTemplate: (title) => title ? `${title} - Ambrizal Personal Site` : 'Ambrizal Personal Site',
  htmlAttrs: {
    lang: 'id'
  }
})
</script>

<template>
  <div>
    <NuxtLoadingIndicator />
    <header class="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur">
      <div class="container flex py-3 justify-between items-center font-mono text-sm">
        <NuxtLink to="/" class="text-base font-semibold" aria-label="Ambrizal">
          <span class="text-green-600 dark:text-green-400">~/</span>ambrizal<span class="term-caret" aria-hidden="true" />
        </NuxtLink>
        <nav class="hidden md:flex gap-6 items-center">
          <NuxtLink
            v-for="menu in HEADER_WEB_MENUS"
            :to="menu.to"
            :key="menu.name"
            class="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
            exact-active-class="!text-green-600 dark:!text-green-400"
          >
            <span class="opacity-60">&gt;</span> {{ menu.name.toLowerCase() }}
          </NuxtLink>
        </nav>
        <div class="flex gap-3 items-center">
          <LazyColorScheme>
            <UButton
              color="gray"
              variant="ghost"
              :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
              :icon="isDark ? 'i-heroicons-sun-20-solid' : 'i-heroicons-moon-20-solid'"
              @click="isDark = !isDark"
            />
          </LazyColorScheme>
          <UButton
            color="gray"
            variant="ghost"
            aria-label="Menu"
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
            aria-label="Close menu"
            icon="i-heroicons-x-mark-20-solid"
            @click="menuResponsive = false"
          />
        </div>

        <nav class="flex flex-col p-2" aria-label="Menu">
          <div class="px-3 pt-2 pb-1 text-xs text-gray-500 dark:text-gray-400">$ ls ./menu</div>
          <NuxtLink
            v-for="menu in HEADER_WEB_MENUS"
            :key="menu.name"
            :to="menu.to"
            class="flex items-center gap-3 px-3 py-2.5 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900"
            exact-active-class="!bg-gray-100 dark:!bg-gray-900 !text-green-600 dark:!text-green-400"
            @click="menuResponsive = false"
          >
            <span class="opacity-60">&gt;</span>
            <UIcon :name="menu.icon" class="text-lg" dynamic />
            {{ menu.name.toLowerCase() }}
          </NuxtLink>
        </nav>

        <nav class="flex flex-col p-2 border-t border-gray-200 dark:border-gray-800" aria-label="Social media">
          <div class="px-3 pt-2 pb-1 text-xs text-gray-500 dark:text-gray-400">$ cat ./social</div>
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
          <span>theme: {{ isDark ? 'dark' : 'light' }}</span>
          <UButton
            color="gray"
            variant="outline"
            size="xs"
            :icon="isDark ? 'i-heroicons-sun-20-solid' : 'i-heroicons-moon-20-solid'"
            @click="isDark = !isDark"
          >
            toggle
          </UButton>
        </div>
      </div>
    </USlideover>
  </div>
</template>
