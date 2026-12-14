<script setup lang="ts">
const { public: runtimeConfig } = useRuntimeConfig()
const { fullPath } = useRoute()
const { t, locale } = useI18n()

const { data } = await useAsyncData(`projects-all-${locale.value}`, () =>
  queryContent('/projects')
    .where({ _locale: locale.value, published: true })
    .sort({ order: 1 })
    .only(['_path', 'title', 'description', 'cover', 'role', 'period', 'tech', 'repo', 'demo', 'links', 'featured', 'order'])
    .find()
)

const projects = computed(() => data.value ?? [])
const activeTech = ref<string | null>(null)

// Only offer filters for technologies shared by more than one project, to keep the chip row short.
const allTech = computed(() => {
  const counts = new Map<string, number>()
  for (const t of projects.value.flatMap((p) => p.tech ?? [])) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts].filter(([, n]) => n > 1).map(([t]) => t).sort((a, b) => a.localeCompare(b))
})

const filtered = computed(() =>
  activeTech.value
    ? projects.value.filter((p) => (p.tech ?? []).includes(activeTech.value as string))
    : projects.value
)

const description = t('projects.description')

useSeoMeta({
  title: t('projects.seoTitle'),
  description,
  ogTitle: t('projects.seoTitle'),
  ogDescription: description,
  ogUrl: runtimeConfig.appUrl + fullPath,
})

defineOgImageComponent('OgDefault', {
  title: t('projects.seoTitle'),
  description,
  siteLogo: '/ias/assets/Logo_Apps_White.png',
})

useHead({
  link: [{ rel: 'canonical', href: runtimeConfig.appUrl + fullPath }],
})
</script>

<template>
  <div class="container py-8">
    <SectionHeading command="ls ./projects" />
    <p class="text-gray-600 dark:text-gray-400 mb-6">{{ description }}</p>

    <div v-if="allTech.length" class="flex flex-wrap gap-2 mb-6">
      <button
        type="button"
        class="font-mono text-xs px-2.5 py-1 rounded border transition"
        :class="activeTech === null ? 'border-green-500 text-green-600 dark:text-green-400' : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300'"
        @click="activeTech = null"
      >
        {{ t('projects.all') }}
      </button>
      <button
        v-for="t in allTech"
        :key="t"
        type="button"
        class="font-mono text-xs px-2.5 py-1 rounded border transition"
        :class="activeTech === t ? 'border-green-500 text-green-600 dark:text-green-400' : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300'"
        @click="activeTech = t"
      >
        {{ t }}
      </button>
    </div>

    <div v-if="filtered.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <ProjectCard v-for="p in filtered" :key="p._path" :project="p" />
    </div>
    <TerminalWindow v-else title="bash">
      <div class="font-mono text-sm"><span class="text-green-600 dark:text-green-400">$</span> ls ./projects<br>{{ t('projects.empty') }}<span class="term-caret" /></div>
    </TerminalWindow>
  </div>
</template>
