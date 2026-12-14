<script setup lang="ts">
import type { Article } from 'schema-dts'

import 'medium-zoom/dist/style.css'

import mediumZoom from 'medium-zoom'

const { params, fullPath: localizedPath } = useRoute()
const { public: runtimeConfig } = useRuntimeConfig()
const { t, locale } = useI18n()
const localePath = useLocalePath()
// Articles only exist in Indonesian: canonical, sharing and Disqus always use the unprefixed URL.
const fullPath = localizedPath.replace(/^\/en(?=\/|$)/, '')
const colorMode = useColorMode()
const toast = useToast()

const disqusRef = ref<any>()
const disqusRerender = ref(false)

const { data } = await useAsyncData(`blog-${params.slug}`, () =>
  queryContent('/articles')
    .where({ _path: `/articles/${params.slug}`, published: true })
    .findOne()
)

if (!data.value) {
  throw createError({ statusCode: 404, statusMessage: t('blog.notFound') })
}

const doc = computed(() => data.value)
// `default_cover.*` was never shipped with the CDN assets, so it would render a broken banner.
const hasCover = computed(() => !!doc.value?.cover && !/^default_cover\./.test(doc.value.cover))
const slug = computed(() => slugFromPath(doc.value?._path ?? ''))

useServerSeoMeta({
  robots: 'index, follow',
})

if (doc.value) {
  defineArticle({
    headline: doc.value.title,
    description: doc.value.description,
    datePublished: toIsoString(doc.value.date),
    dateModified: toIsoString(doc.value.updatedAt),
    author: {
      name: 'Ambrizal Suryadinata',
      url: 'https://ambrizal.net'
    },
    image: doc.value.cover ? runtimeConfig.assetUrl + '/cover/' + doc.value.cover : undefined,
  } as Article)

  useSeoMeta({
    title: doc.value.title,
    ogTitle: doc.value.title,
    description: doc.value.description,
    ogDescription: doc.value.description,
    ogType: 'article',
    ogUrl: runtimeConfig.appUrl + fullPath,
    articlePublishedTime: toIsoString(doc.value.date),
    articleAuthor: ["https://www.facebook.com/ambrizalsuryadinatasb"],
    publisher: "https://www.facebook.com/ambrizalsuryadinata",
  })

  defineOgImageComponent('OgDefault', {
    title: doc.value.title,
    description: doc.value.description,
    subPage: 'Blog',
    siteLogo: '/ias/assets/Logo_Apps_White.png',
    // Root-relative so the OG renderer reads the files from public/ at build time
    // (the production host does not serve them yet while prerendering).
    // satori (OG renderer) cannot decode WebP, so a webp-only cover is skipped.
    image: doc.value.thumbnail
      ? '/ias/thumbnails/' + doc.value.thumbnail
      : doc.value.cover && !/\.webp$/i.test(doc.value.cover)
        ? '/ias/cover/' + doc.value.cover
        : undefined
  })

  useTrackEvent('page_view', {
    content_id: `blog-${doc.value._path}`,
  })

  useHead({
    link: [
      {
        rel: "canonical",
        href: runtimeConfig.appUrl + fullPath,
      },
    ],
  })    
}

onMounted(() => {
  mediumZoom('[data-zoomable]')
})

watch(colorMode, () => {
  disqusRerender.value = true
})

watch(disqusRerender, (value) => {
  if (value === true) {
    setTimeout(() => {
      disqusRerender.value = false
    }, 3)
  }
})

function copyCurrentUrlToClipboard(): void {
  const tempInput = document.createElement('input'); // Create a temporary input element
  tempInput.value = runtimeConfig.appUrl + fullPath; // Set the value of the input to the current URL
  document.body.appendChild(tempInput); // Append the input to the document body
  tempInput.select(); // Select the input's value
  document.execCommand('copy'); // Execute the copy command
  document.body.removeChild(tempInput); // Remove the temporary input from the document

  toast.add({
    title: t('blog.copiedTitle'),
    description: t('blog.copiedDescription'),
  })
}
</script>

<template>
  <div itemscope itemtype="https://schema.org/Article">
    <div v-if="hasCover" class="w-full bg-gray-600 h-56 md:h-72 overflow-hidden">
      <NuxtImg itemprop="image" class="object-cover object-center w-full h-auto md:h-[388px]" :src="`/cover/${doc.cover}`" />
    </div>
    <div class="container">
      <div class="py-6 border-b border-gray-200 dark:border-gray-800">
        <NuxtLink :to="localePath('/blog')" class="font-mono text-sm text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400">{{ t('blog.back') }}</NuxtLink>
        <BlogLangNotice class="mt-3" />
        <p class="font-mono text-sm text-gray-500 dark:text-gray-400 mt-3">{{ formatDate(doc?.date, undefined, locale) }}</p>
        <h1 class="text-3xl md:text-4xl font-bold mb-2">{{ doc?.title }}</h1>
        <p class="text-gray-600 dark:text-gray-300" itemprop="abstract">{{ doc?.description }}</p>
      </div>
      <div class="flex md:flex-row flex-col gap-8">
        <div class="w-full md:w-9/12 md:order-1 order-2">
          <div class="py-4 blog" itemprop="articleBody" id="content">
            <ContentRenderer v-if="doc" :value="doc" />
          </div>
        </div>
        <div class="flex-1 md:order-2 order-1 md:pr-2">
          <div class="flex flex-col my-2 gap-1 py-4 px-0">
            <div class="py-2 font-mono text-sm font-semibold"><span class="text-green-600 dark:text-green-400">$</span> {{ t('blog.share') }}</div>
            <NuxtLink :href="`https://www.facebook.com/sharer/sharer.php?u=${runtimeConfig.appUrl + fullPath}`">
              <div class="bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded px-4 py-2 text-sm hover:border-green-500"><UIcon name="i-mdi-facebook-box" dynamic class="text-lg"/> Facebook</div>
            </NuxtLink>
            <div class="bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded px-4 py-2 text-sm hover:border-green-500 cursor-pointer" @click="copyCurrentUrlToClipboard()"><UIcon name="i-heroicons-link-16-solid" dynamic class="text-lg"/> {{ t('blog.copyLink') }}</div>
          </div>

          <div class="py-4 px-0 sticky top-16">
            <ContentToc :toc="doc?.body?.toc" />
          </div>
        </div>
      </div>
      <div v-if="doc" class="py-4 px-8">
        <ClientOnly>
          <Adsbygoogle
            ad-slot="8622132142"
            ad-format="auto"
            data-full-width-responsive="true"
            style="display: block;"
            class="my-4"
          />
        </ClientOnly>

        <TerminalWindow :title="t('blog.comments')" class="term-comments mt-8">
          <LazyColorScheme>
            <ClientOnly v-if="disqusRerender === false">
              <DisqusComments ref="disqusRef" :url="`https://ambrizal.net/blog/read/${slug}`" />
            </ClientOnly>
          </LazyColorScheme>
        </TerminalWindow>
      </div>
    </div>
  </div>
</template>
