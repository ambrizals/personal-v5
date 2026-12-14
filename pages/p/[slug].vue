<script setup lang="ts">
import 'medium-zoom/dist/style.css'

import mediumZoom from 'medium-zoom'

const { public: runtimeConfig } = useRuntimeConfig()
const { params, fullPath } = useRoute()
const { t, locale } = useI18n()

const { data } = await useAsyncData(`page-${params.slug}-${locale.value}`, () =>
  queryContent('/pages')
    .where({ _path: `/pages/${params.slug}`, _locale: locale.value, published: true })
    .findOne()
)

if (!data.value) {
  throw createError({ statusCode: 404, statusMessage: t('about.notFound') })
}

const doc = computed(() => data.value)

useTrackEvent('page_view', {
  content_id: `page-${doc.value?._path}`,
})

useSeoMeta({
  title: doc.value?.title,
  description: doc.value?.description,
  ogTitle: doc.value?.title,
  ogDescription: doc.value?.description,
  ogUrl: runtimeConfig.appUrl + fullPath,
})

defineOgImageComponent('OgDefault', {
  title: doc.value?.title,
  description: doc.value?.description,
  siteLogo: '/ias/assets/Logo_Apps_White.png',
})

useHead({
  link: [
    {
      rel: "canonical",
      href: runtimeConfig.appUrl + fullPath,
    },
  ],
})

onMounted(() => {
  mediumZoom('[data-zoomable]')
})
</script>

<template>
  <div class="container py-4">
    <div class="flex flex-col border-b border-gray-200 dark:border-gray-800 py-4">
      <h1 class="text-3xl md:text-4xl font-bold"><span class="font-mono text-green-600 dark:text-green-400">#</span> {{ doc?.title }}</h1>
      <p v-if="doc?.description && doc.description.length > 0" class="text-gray-600 dark:text-gray-400 mt-1">{{ doc.description }}</p>
    </div>
    <div class="flex md:flex-row flex-col gap-4 justify-between py-4">
      <div class="md:order-1 order-2 w-full md:w-9/12 blog" id="content">
        <ContentRenderer v-if="doc" :value="doc" />
      </div>
      <div class="md:order-2 order-1 w-full md:w-3/12">
        <ClientOnly>
          <Adsbygoogle
            ad-slot="6710381184"
            ad-format="auto"
            data-full-width-responsive="true"
            style="display: block;"
          />
        </ClientOnly>
        <div class="h-4" />
        <div class="md:py-4 px-0 sticky top-16">
          <ContentToc :toc="doc?.body?.toc" />
        </div>        
      </div>
    </div>
  </div>
</template>
