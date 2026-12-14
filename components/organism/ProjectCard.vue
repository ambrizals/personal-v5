<script setup lang="ts">
import { slugFromPath } from '~/utils/format'

export interface ProjectCardItem {
  _path: string
  title?: string
  description?: string
  cover?: string
  role?: string
  period?: string
  tech?: string[]
  repo?: string
  demo?: string
  links?: { label: string; url: string; icon?: string }[]
}

const props = defineProps<{ project: ProjectCardItem }>()
const { t } = useI18n()
const localePath = useLocalePath()

const link = computed(() => localePath(`/projects/${slugFromPath(props.project._path)}`))
</script>

<template>
  <article
    class="group relative flex flex-col rounded-lg border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden transition hover:border-green-500 dark:hover:border-green-500 hover:-translate-y-0.5"
  >
    <div v-if="project.cover" class="h-40 bg-gray-100 dark:bg-gray-800 overflow-hidden">
      <NuxtImg
        class="w-full h-full object-cover transition group-hover:scale-105"
        provider="localEnhance"
        :src="`projects/${project.cover}`"
        :alt="project.title"
      />
    </div>
    <div class="flex flex-col flex-1 gap-2 p-4">
      <div v-if="project.period" class="font-mono text-xs text-green-600 dark:text-green-400">{{ project.period }}</div>
      <h3 class="text-lg font-semibold leading-snug">
        <NuxtLink :to="link" class="after:absolute after:inset-0">{{ project.title }}</NuxtLink>
      </h3>
      <div v-if="project.role" class="font-mono text-xs text-gray-500 dark:text-gray-400">{{ project.role }}</div>
      <p class="text-sm text-gray-600 dark:text-gray-400 flex-1">{{ project.description }}</p>
      <div v-if="project.tech?.length" class="flex flex-wrap gap-1.5 pt-1">
        <TechBadge v-for="t in project.tech" :key="t">{{ t }}</TechBadge>
      </div>
      <div v-if="project.repo || project.demo || project.links?.length" class="relative z-10 flex flex-wrap gap-x-4 gap-y-1 pt-2 font-mono text-xs">
        <a v-if="project.repo" :href="project.repo" target="_blank" rel="noopener" class="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400">
          <UIcon name="i-mdi-github" /> {{ t('projects.cardRepo') }}
        </a>
        <a v-if="project.demo" :href="project.demo" target="_blank" rel="noopener" class="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400">
          <UIcon name="i-heroicons-arrow-top-right-on-square" /> {{ t('projects.cardLive') }}
        </a>
        <a v-for="l in project.links" :key="l.url" :href="l.url" target="_blank" rel="noopener" class="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400">
          <UIcon :name="l.icon || 'i-heroicons-arrow-top-right-on-square'" /> {{ l.label.toLowerCase() }}
        </a>
      </div>
    </div>
  </article>
</template>
