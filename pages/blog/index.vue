<script setup lang="ts">
const { query, fullPath } = useRoute()
const { public: runtimeConfig } = useRuntimeConfig()
const { replace } = useRouter()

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
  title: 'Blog',
  description: 
  "Blog menarik yang ditulis dengan berbagai tema menarik seputar teknologi, pengalaman pribadi, serta tips - tips yang mungkin berguna",
  ogDescription:
  "Blog menarik yang ditulis dengan berbagai tema menarik seputar teknologi, pengalaman pribadi, serta tips - tips yang mungkin berguna",
  ogUrl: runtimeConfig.appUrl + fullPath,
})

defineOgImageComponent('OgDefault', {
  title: 'Blog',
  description: 'Kumpulan - kumpulan artikel yang telah ditulis untuk membahas minat dan kesukaan penulis',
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
</script>

<template>
  <div class="container flex md:flex-row flex-col gap-4 py-4">
    <div class="w-full md:w-9/12">
      <SectionHeading command="ls ./blog" />
      <h1 class="sr-only">Blog</h1>
      <div id="search">
        <UInput v-model="search" size="xl" icon="i-heroicons-magnifying-glass" placeholder="grep -i &quot;keyword judul&quot;..." />
      </div>

      <TerminalWindow v-if="filteredArticles.length === 0" title="bash — grep" class="my-4">
        <div class="font-mono text-sm leading-7">
          <div><span class="text-green-600 dark:text-green-400">$</span> grep -ri "{{ search }}" ./blog</div>
          <div class="text-red-500">grep: no matches found</div>
          <div class="text-gray-500 dark:text-gray-400 mt-2">
            Artikel yang kamu cari tidak ada atau memang sudah habis. Coba gunakan keyword yang lain atau hapus pencarian.
          </div>
          <div class="mt-4 flex flex-wrap gap-3 items-center">
            <button type="button" class="term-btn" @click="search = ''">
              <UIcon name="i-heroicons-x-mark" dynamic /> Reset pencarian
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
            My Github Snippet
          </UButton>
          <UButton block color="gray" variant="outline" icon="i-heroicons-link-solid" to="https://glints.com/id/profile/public/9031f1f5-ec3a-4902-a791-6ae38a7cd4f5">
            My Glints Account
          </UButton>
          <UButton block color="gray" variant="outline" icon="i-heroicons-envelope" to="mailto:pc@ambrizal.net">
            Send Me An Email
          </UButton>
        </div>
      </div>
    </div>
  </div>
</template>
