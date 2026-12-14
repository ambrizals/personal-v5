<script setup lang="ts">
import 'medium-zoom/dist/style.css'
import mediumZoom from 'medium-zoom'

const { params, fullPath } = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { public: runtimeConfig } = useRuntimeConfig()

const { data } = await useAsyncData(`project-${params.slug}-${locale.value}`, () =>
  queryContent('/projects')
    .where({ _path: `/projects/${params.slug}`, _locale: locale.value, published: true })
    .findOne()
)

if (!data.value) {
  throw createError({ statusCode: 404, statusMessage: t('projects.notFound') })
}

const doc = computed(() => data.value)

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
  subPage: t('projects.seoTitle'),
  siteLogo: '/ias/assets/Logo_Apps_White.png',
})

useHead({
  link: [{ rel: 'canonical', href: runtimeConfig.appUrl + fullPath }],
})

onMounted(() => {
  mediumZoom('[data-zoomable]')
})
</script>

<template>
  <div class="container py-8">
    <NuxtLink :to="localePath('/p/project')" class="font-mono text-sm text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400">{{ t('projects.back') }}</NuxtLink>
    <div class="py-6 border-b border-gray-200 dark:border-gray-800">
      <h1 class="text-3xl md:text-4xl font-bold">{{ doc?.title }}</h1>
      <div v-if="doc?.period || doc?.role" class="font-mono text-sm text-green-600 dark:text-green-400 mt-2">
        {{ doc?.period }}<span v-if="doc?.period && doc?.role"> · </span>{{ doc?.role }}
      </div>
      <p class="text-gray-600 dark:text-gray-400 mt-2">{{ doc?.description }}</p>
      <div v-if="doc?.tech?.length" class="flex flex-wrap gap-1.5 mt-4">
        <TechBadge v-for="t in doc.tech" :key="t">{{ t }}</TechBadge>
      </div>
      <div v-if="doc?.repo || doc?.demo || doc?.links?.length" class="flex flex-wrap gap-3 mt-4">
        <a v-if="doc?.repo" :href="doc.repo" target="_blank" rel="noopener" class="term-btn">
          <UIcon name="i-mdi-github" dynamic /> {{ t('projects.repo') }}
        </a>
        <a v-if="doc?.demo" :href="doc.demo" target="_blank" rel="noopener" class="term-btn">
          <UIcon name="i-heroicons-arrow-top-right-on-square" dynamic /> {{ t('projects.demo') }}
        </a>
        <a v-for="l in doc?.links" :key="l.url" :href="l.url" target="_blank" rel="noopener" class="term-btn">
          <UIcon :name="l.icon || 'i-heroicons-arrow-top-right-on-square'" dynamic /> {{ l.label }}
        </a>
      </div>
    </div>
    <div class="flex md:flex-row flex-col gap-8 justify-between py-6">
      <div class="md:order-1 order-2 w-full md:w-9/12 blog" id="content">
        <ContentRenderer v-if="doc" :value="doc" />
      </div>
      <div class="md:order-2 order-1 w-full md:w-3/12">
        <div class="md:sticky md:top-20">
          <ContentToc :toc="doc?.body?.toc" />
        </div>
      </div>
    </div>
  </div>
</template>
