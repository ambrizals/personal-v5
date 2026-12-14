<script setup lang="ts">
import { MY_RESUME_LINK } from '~/constant/header'
const { public: runtimeConfig } = useRuntimeConfig()

const { data: blogs } = await useAsyncData('home-blogs', () =>
  queryContent('/articles')
    .where({ published: true })
    .sort({ date: -1 })
    .limit(3)
    .only(['_path', 'title', 'description', 'date', 'thumbnail'])
    .find()
)

const { data: projects } = await useAsyncData('home-projects', () =>
  queryContent('/projects')
    .where({ published: true, featured: true })
    .sort({ order: 1 })
    .limit(3)
    .only(['_path', 'title', 'description', 'cover', 'role', 'period', 'tech', 'repo', 'demo', 'links'])
    .find()
)

const STACK = ['TypeScript', 'Node.js / Bun', 'Vue / Nuxt', 'React / React Native', 'Laravel', 'PostgreSQL', 'Kafka', 'Docker', 'Kubernetes', 'GCP']

useSeoMeta({
  title: 'Beranda',
  description:
  "Situs ini adalah situs pribadi milik Ambrizal Suryadinata yang memuat konten mengenai teknologi ataupun pengalaman menarik.",
  ogDescription:
  "Situs ini adalah situs pribadi milik Ambrizal Suryadinata yang memuat konten mengenai teknologi ataupun pengalaman menarik.",
  ogUrl: runtimeConfig.appUrl,
})

useSchemaOrg([
  defineWebPage({
    name: 'Beranda',
    abstract: 'Halaman beranda personal web ambrizal'
  })
])

defineOgImageComponent('OgDefault', {
  title: 'Hello',
  description: 'Selamat datang di personal web ambrizal',
  siteLogo: '/ias/assets/Logo_Apps_White.png',
})


useHead({
  link: [
    {
      rel: "canonical",
      href: runtimeConfig.appUrl,
    },
  ],
})

</script>

<template>
  <div>
    <section class="relative overflow-hidden border-b border-gray-200 dark:border-gray-800">
      <div class="term-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
      <div class="container relative py-12 md:py-20">
        <TerminalWindow title="ambrizal@personal-v5: ~" class="max-w-3xl">
          <div class="font-mono text-sm md:text-base leading-7">
            <div><span class="text-green-600 dark:text-green-400">$</span> whoami</div>
            <h1 class="text-2xl md:text-4xl font-bold font-sans my-1">Ambrizal Suryadinata</h1>
            <div class="text-gray-500 dark:text-gray-400">Software Engineer | Full Stack &amp; DevOps</div>
            <div class="mt-3"><span class="text-green-600 dark:text-green-400">$</span> cat about.txt</div>
            <p class="text-gray-700 dark:text-gray-300">
              5+ years building end-to-end solutions across Web3, MedTech and Education: full-stack apps, domain-driven backends, and CI/CD and Kubernetes infrastructure. Based in Tabanan, Bali.
            </p>
            <div class="mt-3"><span class="text-green-600 dark:text-green-400">$</span> <span class="term-caret" /></div>
          </div>
        </TerminalWindow>
        <div class="flex flex-wrap gap-3 mt-6">
          <UButton to="/p/project" color="primary" icon="i-heroicons-folder-open" trailing-icon="i-heroicons-arrow-right">Lihat Project</UButton>
          <UButton to="/blog" color="gray" variant="outline" icon="i-heroicons-document-text">Baca Blog</UButton>
          <UButton :to="MY_RESUME_LINK" target="_blank" color="gray" variant="ghost" icon="i-heroicons-document-check-16-solid">CV</UButton>
        </div>
        <div class="flex flex-wrap gap-1.5 mt-6">
          <TechBadge v-for="t in STACK" :key="t">{{ t }}</TechBadge>
        </div>
      </div>
    </section>

    <section v-if="projects?.length" class="container py-10">
      <SectionHeading command="ls ./projects --featured" to="/p/project" link-label="all projects" />
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ProjectCard v-for="p in projects" :key="p._path" :project="p" />
      </div>
    </section>

    <section class="container py-10 border-t border-gray-200 dark:border-gray-800">
      <SectionHeading command="tail ./blog" to="/blog" link-label="all posts" />
      <div class="flex flex-col gap-4">
        <BlogCard v-for="blog in blogs" :key="blog._path" :blog="blog" />
      </div>
    </section>

    <section class="container py-10 border-t border-gray-200 dark:border-gray-800">
      <SectionHeading command="cat ./links" />
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <UButton block color="gray" variant="outline" icon="i-heroicons-link-solid" to="https://gist.github.com/ambrizals">GitHub Snippet</UButton>
        <UButton block color="gray" variant="outline" icon="i-heroicons-document-check-16-solid" :to="MY_RESUME_LINK" target="_blank">Curriculum Vitae</UButton>
        <UButton block color="gray" variant="outline" icon="i-heroicons-link-solid" to="https://glints.com/id/profile/public/9031f1f5-ec3a-4902-a791-6ae38a7cd4f5">Glints</UButton>
        <UButton block color="gray" variant="outline" icon="i-heroicons-envelope" to="mailto:pc@ambrizal.net">Email</UButton>
      </div>
    </section>
  </div>
</template>
