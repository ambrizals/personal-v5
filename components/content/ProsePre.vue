<script setup lang="ts">
const props = defineProps({
  code: { type: String, default: '' },
  language: { type: String, default: null },
  filename: { type: String, default: null },
  highlights: { type: Array as () => number[], default: () => [] },
  meta: { type: String, default: null },
  class: { type: String, default: null },
})

const copied = ref(false)

async function copy() {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  } catch {
    /* clipboard unavailable (insecure context): ignore */
  }
}
</script>

<template>
  <div class="code-block">
    <div class="code-bar">
      <span class="term-dots" aria-hidden="true"><i /><i /><i /></span>
      <span class="code-label">{{ filename || language || 'text' }}</span>
      <ClientOnly>
        <button type="button" class="code-copy" :aria-label="copied ? 'Copied' : 'Copy code'" @click="copy">
          {{ copied ? 'copied!' : 'copy' }}
        </button>
      </ClientOnly>
    </div>
    <pre :class="$props.class"><slot /></pre>
  </div>
</template>
