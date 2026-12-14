<script setup lang="ts">
import { slugFromPath } from '~/utils/format'

export interface ProjectCardItem {
  _path: string
  title?: string
  description?: string
  cover?: string
  tech?: string[]
  repo?: string
  demo?: string
}

const props = defineProps<{ project: ProjectCardItem }>()

const link = computed(() => `/projects/${slugFromPath(props.project._path)}`)
</script>

<template>
  <article
    class="group relative flex flex-col rounded-lg border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden transition hover:border-green-500 dark:hover:border-green-500 hover:-translate-y-0.5"
  >
    <div class="h-40 bg-gray-100 dark:bg-gray-800 overflow-hidden">
      <NuxtImg
        v-if="project.cover"
        class="w-full h-full object-cover transition group-hover:scale-105"
        provider="localEnhance"
        :src="`projects/${project.cover}`"
        :alt="project.title"
      />
      <div v-else class="w-full h-full flex items-center justify-center font-mono text-4xl text-gray-400 dark:text-gray-600">
        &lt;/&gt;
      </div>
    </div>
    <div class="flex flex-col flex-1 gap-2 p-4">
      <h3 class="text-lg font-semibold">
        <NuxtLink :to="link" class="after:absolute after:inset-0">{{ project.title }}</NuxtLink>
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 flex-1">{{ project.description }}</p>
      <div v-if="project.tech?.length" class="flex flex-wrap gap-1.5 pt-1">
        <TechBadge v-for="t in project.tech" :key="t">{{ t }}</TechBadge>
      </div>
      <div v-if="project.repo || project.demo" class="relative z-10 flex gap-4 pt-2 font-mono text-xs">
        <a v-if="project.repo" :href="project.repo" target="_blank" rel="noopener" class="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400">
          <UIcon name="i-mdi-github" /> repo
        </a>
        <a v-if="project.demo" :href="project.demo" target="_blank" rel="noopener" class="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400">
          <UIcon name="i-heroicons-arrow-top-right-on-square" /> live
        </a>
      </div>
    </div>
  </article>
</template>
