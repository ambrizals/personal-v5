<script setup lang="ts">
import LinkListItem from "~/components/molecule/LinkListItem.vue";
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
    <div class="sticky top-0 dark:bg-gray-900 bg-gray-50 z-50 dark:border-gray-600 border-gray-300 border-b">
      <div class="container flex py-4 justify-between items-center">
        <NuxtLink to="/">
          <LazyColorScheme>
            <img v-if="isDark" src="~/assets/image/logo-night.png" alt="logo" title="Logo Saya" />
            <img v-else src="~/assets/image/logo-light.png" alt="logo" title="Logo Saya" />
          </LazyColorScheme>
        </NuxtLink>
        <div class="flex gap-5 items-center">
          <NuxtLink
            v-for="menu in HEADER_WEB_MENUS"
            :to="menu.to"
            :key="menu.name"
            class="hidden md:block border-b-4 border-transparent mt-1"
            exact-active-class="!border-gray-600 dark:!border-gray-200 font-semibold"
          >
            {{ menu.name }}
          </NuxtLink>
        </div>
        <div class="flex gap-5 items-center">
          <LazyColorScheme>
            <UToggle
              off-icon="i-heroicons-sun-20-solid"
              on-icon="i-heroicons-moon-20-solid"
              v-model="isDark"
              size="lg"
              :ui="{ icon: { off: 'text-black dark:text-gray-500' } }"
            />
          </LazyColorScheme>
          <UButton
            color="gray"
            :icon="menuResponsive ? 'i-heroicons-x-mark-20-solid' : 'i-heroicons-bars-3'"
            class="text-lg md:hidden"
            @click="toggleMenuResponsive()"
          />
        </div>
      </div>
    </div>

    <div class="bg-white dark:bg-black dark:text-gray-50 text-gray-800">
      <slot />
    </div>

    <USlideover v-model="menuResponsive" side="left">
      <div class="p-4 flex-1 flex flex-col gap-4" @click="menuResponsive != menuResponsive">
        <div class="flex justify-between items-center">
          <div class="bg-gray-100 rounded-full w-10 h-10"></div>
          <div class="flex gap-2">
            <UButton
              color="gray"
              :icon="menuResponsive ? 'i-heroicons-x-mark-20-solid' : 'i-heroicons-bars-3'"
              class="text-lg"
              @click="toggleMenuResponsive()"
            />
          </div>
        </div>
        <UDivider />
        <LinkListItem
          v-for="menu in HEADER_WEB_MENUS"
          :key="menu.name"
          class="flex items-center gap-2"
          :label="menu.name"
          :icon="menu.icon"
          :link="menu.to"
          :middleware="() => toggleMenuResponsive()"
        />
        <UDivider />
        <div class="font-bold">Social Media</div>
        <LinkListItem
          v-for="menu in HEADER_SOCIAL_MENUS"
          :key="menu.name"
          class="flex items-center gap-2"
          :label="menu.name"
          :icon="menu.icon"
          :link="menu.link"
          :middleware="() => toggleMenuResponsive()"
        />
      </div>
    </USlideover>
  </div>
</template>
