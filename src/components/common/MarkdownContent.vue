<script setup lang="ts">
import DOMPurify from 'dompurify'
import MarkdownIt from 'markdown-it'
import { computed } from 'vue'

const props = defineProps<{ content: string }>()
const markdown = new MarkdownIt({ html: false, breaks: true })
const safeHtml = computed(() => DOMPurify.sanitize(markdown.render(props.content)))
</script>

<template>
  <div class="markdown-content" v-html="safeHtml"></div>
</template>

<style scoped>
.markdown-content {
  overflow-wrap: anywhere;
}

.markdown-content :deep(p) {
  color: inherit;
  font-size: inherit;
}

.markdown-content :deep(ul),
.markdown-content :deep(ol) {
  margin: 0.75rem 0;
  padding-left: 1.5rem;
}

.markdown-content :deep(ul) {
  list-style: disc;
}

.markdown-content :deep(ol) {
  list-style: decimal;
}

.markdown-content :deep(blockquote) {
  border-left: 0.25rem solid var(--theme-field-border);
  margin: 0.75rem 0;
  padding-left: 1rem;
}

.markdown-content :deep(pre) {
  overflow-x: auto;
  white-space: pre;
}
</style>
