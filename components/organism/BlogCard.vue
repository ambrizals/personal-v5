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

const link = computed(() =>
  props.override?.to ?? `/blog/${slugFromPath(props.blog._path)}`
)
</script>

<template>
  <UCard
    class="flex-1"
    itemscope
    itemtype="https://schema.org/Blog"    
  >
    <div class="flex flex-col md:flex-row gap-4">
      <div class="flex items-center md:items-start gap-4">
        <div class="bg-gray-700 w-16 h-16 md:w-32 md:h-32">
          <NuxtImg itemprop="image" class="object-cover h-16 md:h-32" provider="localEnhance" :src="`thumbnails/${thumbnail}`" @error="thumbnailFailed = true" />
        </div>
        <div class="block md:hidden w-9/12 md:w-fit">
          <div class="text-xs">{{ formatDate(blog.date) }}</div>
          <NuxtLink :to="link">
            <h2 class="text-xl font-bold">{{ blog.title }}</h2>
          </NuxtLink>
        </div>
      </div>
    <div class="flex flex-col flex-1">
      <div class="text-sm hidden md:block" itemprop="datePublished">{{ formatDate(blog.date) }}</div>
      <NuxtLink :to="link">
        <h2 class="text-2xl hidden md:block font-bold" itemprop="name">
          {{ blog.title }}
        </h2>
      </NuxtLink>
      <p class="text-justify">
        {{ blog.description }}
      </p>
    </div>
    </div>
  </UCard>
</template>
