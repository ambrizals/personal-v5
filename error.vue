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
  <div class="min-h-screen bg-white dark:bg-black dark:text-gray-50 text-gray-800">
    <div class="flex flex-col items-center justify-center min-h-screen px-4 text-center">
      <div class="text-7xl font-bold text-gray-300 dark:text-gray-700">
        {{ statusCode }}
      </div>
      <h1 class="text-2xl font-semibold mt-4">{{ statusMessage }}</h1>
      <p class="text-gray-500 dark:text-gray-400 mt-2 max-w-md">
        {{
          isNotFound
            ? "Halaman yang kamu cari mungkin sudah dipindahkan, dihapus, atau belum dipublikasikan."
            : "Terjadi kesalahan saat memuat halaman. Silakan coba lagi."
        }}
      </p>
      <div class="flex gap-2 mt-8">
        <UButton to="/" color="primary" icon="i-heroicons-home">
          Kembali ke Beranda
        </UButton>
        <UButton
          variant="outline"
          color="gray"
          icon="i-heroicons-arrow-path"
          @click="clearError()"
        >
          Muat Ulang
        </UButton>
      </div>
    </div>
  </div>
</template>
