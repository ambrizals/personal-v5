<script setup lang="ts">
const props = defineProps<{ error: any }>();

const statusCode = computed(() => props.error?.statusCode ?? 500);
const isNotFound = computed(() => statusCode.value === 404);
// A prerendered 404.html is served for any missing URL, so Nuxt's own "Page not found: /404.html" text would be misleading.
const statusMessage = computed(() =>
  isNotFound.value
    ? "Halaman tidak ditemukan"
    : props.error?.statusMessage || props.error?.message || "Terjadi kesalahan"
);
</script>

<template>
  <NuxtLayout>
    <div class="container flex flex-col items-center justify-center py-16 md:py-24">
      <TerminalWindow :title="`bash — ${statusCode}`" class="w-full max-w-xl">
        <div class="font-mono text-sm leading-7">
          <div><span class="text-green-600 dark:text-green-400">$</span> open {{ isNotFound ? 'halaman-ini' : 'page' }}</div>
          <div class="text-red-500">error {{ statusCode }}: {{ isNotFound ? 'command not found' : 'something went wrong' }}</div>
          <div class="text-gray-500 dark:text-gray-400">{{ statusMessage }}</div>
          <div class="text-gray-500 dark:text-gray-400 mt-2">
            {{
              isNotFound
                ? "Halaman yang kamu cari mungkin sudah dipindahkan, dihapus, atau belum dipublikasikan."
                : "Terjadi kesalahan saat memuat halaman. Silakan coba lagi."
            }}
          </div>
          <div class="mt-3"><span class="text-green-600 dark:text-green-400">$</span> <span class="term-caret" /></div>
        </div>
      </TerminalWindow>
      <div class="flex flex-wrap justify-center gap-3 mt-6">
        <button type="button" class="term-btn" @click="clearError({ redirect: '/' })">
          <UIcon name="i-heroicons-home" dynamic /> Kembali ke Beranda
        </button>
        <button type="button" class="term-btn" @click="clearError({ redirect: '/blog' })">
          <UIcon name="i-heroicons-document-text" dynamic /> Lihat Blog
        </button>
      </div>
    </div>
  </NuxtLayout>
</template>
