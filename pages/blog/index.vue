<script setup lang="ts">
const { query, fullPath } = useRoute()
const { public: runtimeConfig } = useRuntimeConfig()
const { replace } = useRouter()
const { t, locale } = useI18n()

const { data: articles } = await useAsyncData('blog-articles', () =>
  queryContent('/articles')
    .where({ published: true })
    .sort({ date: -1 })
    .only(['_path', 'title', 'description', 'date', 'thumbnail'])
    .find()
)

const perPage = 10
const search = ref('')
const searchDebounce = ref<NodeJS.Timeout>()
const page = ref(Number(query.page?.toString() ?? '1'))

const filteredArticles = computed(() => {
  const terms = search.value.trim().toLowerCase()
  if (!terms) return articles.value ?? []
  return (articles.value ?? []).filter((article) =>
    [article.title, article.description].some((field) =>
      field?.toLowerCase().includes(terms)
    )
  )
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredArticles.value.length / perPage))
)

const paginatedArticles = computed(() => {
  const start = (page.value - 1) * perPage
  return filteredArticles.value.slice(start, start + perPage)
})

watch(page, (value) => {
  replace({ query: { page: value } })
})

watch(search, (value) => {
  if (searchDebounce.value) clearTimeout(searchDebounce.value)
  searchDebounce.value = setTimeout(() => {
    page.value = 1
  }, 1000)
})

watchEffect(() => {
  if (page.value > totalPages.value) {
    page.value = totalPages.value
  }
})

useSeoMeta({
  title: t('blog.seoTitle'),
  description: t('blog.seoDescription'),
  ogDescription: t('blog.seoDescription'),
  ogUrl: runtimeConfig.appUrl + fullPath,
})

defineOgImageComponent('OgDefault', {
  title: t('blog.seoTitle'),
  description: t('blog.ogDescription'),
  siteLogo: '/ias/assets/Logo_Apps_White.png',
})

useHead({
  link: [
    {
      rel: "canonical",
      // The blog exists only in Indonesian, so /en/blog canonicalizes to /blog.
      href: runtimeConfig.appUrl + fullPath.replace(/^\/en(?=\/|$)/, ''),
    },
  ],  
})
</script>

<template>
  <div class="container flex md:flex-row flex-col gap-4 py-4">
    <div class="w-full md:w-9/12">
      <SectionHeading command="ls ./blog" />
      <h1 class="sr-only">Blog</h1>
      <BlogLangNotice class="mb-4" />
      <div id="search">
        <UInput v-model="search" size="xl" icon="i-heroicons-magnifying-glass" :placeholder="t('blog.searchPlaceholder')" />
      </div>

      <TerminalWindow v-if="filteredArticles.length === 0" title="bash — grep" class="my-4">
        <div class="font-mono text-sm leading-7">
          <div><span class="text-green-600 dark:text-green-400">$</span> grep -ri "{{ search }}" ./blog</div>
          <div class="text-red-500">{{ t('blog.noMatches') }}</div>
          <div class="text-gray-500 dark:text-gray-400 mt-2">
            {{ t('blog.noMatchesHint') }}
          </div>
          <div class="mt-4 flex flex-wrap gap-3 items-center">
            <button type="button" class="term-btn" @click="search = ''">
              <UIcon name="i-heroicons-x-mark" dynamic /> {{ t('blog.resetSearch') }}
            </button>
            <span><span class="text-green-600 dark:text-green-400">$</span> <span class="term-caret" /></span>
          </div>
        </div>
      </TerminalWindow>
      <BlogCard v-for="blog in paginatedArticles" :key="blog._path" :blog="blog" class="my-4" />

      <div v-if="totalPages > 1" class="flex justify-center">
        <UPagination v-model="page" :page-count="perPage" :total="filteredArticles.length" show-last show-first />
      </div>
    </div>
    <div class="md:w-3/12 py-4">
      <ClientOnly>
        <Adsbygoogle
          ad-slot="6710381184"
          ad-format="auto"
          data-full-width-responsive="true"
          style="display: block;"
        />
      </ClientOnly>
      <div class="h-2" />
      <div class="sticky top-20">
        <SectionHeading command="cat ./links" />
        <div class="flex flex-col gap-2 pt-2">
          <UButton block color="gray" variant="outline" icon="i-heroicons-link-solid" to="https://gist.github.com/ambrizals">
            {{ t('blog.sidebarSnippet') }}
          </UButton>
          <UButton block color="gray" variant="outline" icon="i-heroicons-link-solid" to="https://glints.com/id/profile/public/9031f1f5-ec3a-4902-a791-6ae38a7cd4f5">
            {{ t('blog.sidebarGlints') }}
          </UButton>
          <UButton block color="gray" variant="outline" icon="i-heroicons-envelope" to="mailto:pc@ambrizal.net">
            {{ t('blog.sidebarEmail') }}
          </UButton>
        </div>
      </div>
    </div>
  </div>
</template>
