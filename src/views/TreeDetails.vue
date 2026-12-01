<script setup lang="ts">
import MarkdownContent from '@/components/common/MarkdownContent.vue'
import type { TreeInfo } from '@/models/treeInfo'
import { TreeInfoService } from '@/services/treeInfoService'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const treeInfoService = new TreeInfoService()
const tree = ref<TreeInfo | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const imageError = ref(false)

async function loadTree(treeId: string) {
  loading.value = true
  error.value = null
  imageError.value = false

  try {
    const response = await treeInfoService.getTreeById(treeId)
    tree.value = response
  } catch (err) {
    console.error('Fehler beim Laden der Bäume:', err)
    error.value =
      'Die Baumdaten konnten nicht geladen werden. Bitte versuchen Sie es später erneut.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  const id = route.params.id as string
  loadTree(id)
})

watch(
  () => route.params.id,
  (newId) => {
    if (typeof newId === 'string') loadTree(newId)
  },
)
const hasImage = computed(() => {
  return tree.value?.picture && tree.value.picture.length > 0 && tree.value.picture[0]?.signedUrl
})

const imageUrl = computed((): string => {
  return hasImage.value ? (tree.value?.picture[0]?.signedUrl as string) : ''
})
</script>

<template>
  <div class="page-section">
    <div v-if="loading">
      <p>Lade Baumdaten...</p>
    </div>

    <div v-else-if="error">
      <p class="text-error-foreground">{{ error }}</p>
    </div>

    <div v-else-if="tree">
      <h1 class="mb-8 text-4xl font-bold text-heading md:mb-4">Über {{ tree.name }}</h1>

      <div class="space-x-8">
        <img
          v-if="hasImage && !imageError"
          :src="imageUrl"
          :alt="tree.name"
          class="mt-4 md:max-w-md h-full rounded-lg shadow-lg w-auto md:float-left md:mb-8"
          @error="imageError = true"
        />
        <MarkdownContent
          :content="tree.description ?? ''"
          class="mt-10 text-justify text-xl text-secondary md:mt-2"
        />
      </div>
    </div>
  </div>
</template>
