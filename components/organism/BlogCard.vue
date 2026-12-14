<script setup lang="ts">
import { formatDate, slugFromPath } from '~/utils/format'

/**
 * A slim projection of an article content document
 * (fields selected via `queryContent().only([...])`).
 */
export interface BlogCardArticle {
  _path: string
  title?: string
  description?: string
  date?: string | Date
  thumbnail?: string
}

const { locale } = useI18n()

const props = withDefaults(defineProps<{
  blog: BlogCardArticle
  override?: {
    to?: string
  }
}>(), {
  override: undefined,
})

const DEFAULT_THUMBNAIL = 'default_cover.jpg'
const thumbnailFailed = ref(false)
// Falls back to the placeholder when the article has no thumbnail or the file 404s.
const thumbnail = computed(() =>
  !props.blog.thumbnail || thumbnailFailed.value ? DEFAULT_THUMBNAIL : props.blog.thumbnail
)

const localePath = useLocalePath()
const link = computed(() =>
  props.override?.to ?? localePath(`/blog/${slugFromPath(props.blog._path)}`)
)
</script>

<template>
  <UCard
    class="flex-1 transition hover:border-green-500 dark:hover:border-green-500 border border-transparent"
    :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', background: 'bg-white dark:bg-gray-900' }"
    itemscope
    itemtype="https://schema.org/Blog"
  >
    <div class="flex gap-4">
      <div class="shrink-0 bg-gray-700 w-16 h-16 md:w-28 md:h-28 rounded overflow-hidden">
        <NuxtImg itemprop="image" class="object-cover w-full h-full" provider="localEnhance" :src="`thumbnails/${thumbnail}`" :alt="blog.title" @error="thumbnailFailed = true" />
      </div>
      <div class="flex flex-col flex-1 min-w-0">
        <div class="font-mono text-xs text-gray-500 dark:text-gray-400" itemprop="datePublished">{{ formatDate(blog.date, undefined, locale) }}</div>
        <NuxtLink :to="link" class="hover:text-green-600 dark:hover:text-green-400">
          <h2 class="text-lg md:text-xl font-bold leading-snug" itemprop="name">{{ blog.title }}</h2>
        </NuxtLink>
        <p class="hidden md:block text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
          {{ blog.description }}
        </p>
      </div>
    </div>
  </UCard>
</template>
