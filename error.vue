<script setup lang="ts">
const props = defineProps<{ error: any }>();

const statusCode = computed(() => props.error?.statusCode ?? 500);
const isNotFound = computed(() => statusCode.value === 404);
const statusMessage = computed(
  () =>
    props.error?.statusMessage ||
    props.error?.message ||
    (isNotFound.value ? "Halaman tidak ditemukan" : "Terjadi kesalahan")
);
</script>

<template>
  <div class="min-h-screen bg-white dark:bg-gray-950 dark:text-gray-50 text-gray-800">
    <div class="flex flex-col items-center justify-center min-h-screen px-4">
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
      <div class="flex gap-2 mt-6">
        <UButton to="/" color="primary" icon="i-heroicons-home">Kembali ke Beranda</UButton>
        <UButton variant="outline" color="gray" icon="i-heroicons-arrow-path" @click="clearError()">Muat Ulang</UButton>
      </div>
    </div>
  </div>
</template>
