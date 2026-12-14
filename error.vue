<script setup lang="ts">
const props = defineProps<{ error: any }>();
const { t } = useI18n();
const localePath = useLocalePath();

const statusCode = computed(() => props.error?.statusCode ?? 500);
const isNotFound = computed(() => statusCode.value === 404);
// A prerendered 404.html is served for any missing URL, so Nuxt's own "Page not found: /404.html" text would be misleading.
const statusMessage = computed(() =>
  isNotFound.value
    ? t("error.notFound")
    : props.error?.statusMessage || props.error?.message || t("error.generic")
);
</script>

<template>
  <NuxtLayout>
    <div class="container flex flex-col items-center justify-center py-16 md:py-24">
      <TerminalWindow :title="`bash — ${statusCode}`" class="w-full max-w-xl">
        <div class="font-mono text-sm leading-7">
          <div><span class="text-green-600 dark:text-green-400">$</span> open {{ isNotFound ? t('error.openCmd') : t('error.openCmdGeneric') }}</div>
          <div class="text-red-500">error {{ statusCode }}: {{ isNotFound ? t('error.codeNotFound') : t('error.codeGeneric') }}</div>
          <div class="text-gray-500 dark:text-gray-400">{{ statusMessage }}</div>
          <div class="text-gray-500 dark:text-gray-400 mt-2">
            {{ isNotFound ? t("error.hintNotFound") : t("error.hintGeneric") }}
          </div>
          <div class="mt-3"><span class="text-green-600 dark:text-green-400">$</span> <span class="term-caret" /></div>
        </div>
      </TerminalWindow>
      <div class="flex flex-wrap justify-center gap-3 mt-6">
        <button type="button" class="term-btn" @click="clearError({ redirect: localePath('/') })">
          <UIcon name="i-heroicons-home" dynamic /> {{ t('error.backHome') }}
        </button>
        <button type="button" class="term-btn" @click="clearError({ redirect: localePath('/blog') })">
          <UIcon name="i-heroicons-document-text" dynamic /> {{ t('error.viewBlog') }}
        </button>
      </div>
    </div>
  </NuxtLayout>
</template>
