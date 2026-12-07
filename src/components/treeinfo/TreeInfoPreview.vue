<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { TreeInfo } from '@/models/treeInfo'
import { TreeInfoService } from '@/services/treeInfoService'
import { selectRandomTreePreview } from '@/utils/treePreview'
import TreeInfoListItem from './TreeInfoListItem.vue'

const treeInfoService = new TreeInfoService()
const trees = ref<TreeInfo[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

async function loadTrees() {
  loading.value = true
  error.value = null

  try {
    const response = await treeInfoService.getAllTrees(100, 0)
    trees.value = selectRandomTreePreview(response.list)
  } catch (err) {
    console.error('Fehler beim Laden der Bäume:', err)
    error.value =
      'Die Baumdaten konnten nicht geladen werden. Bitte versuchen Sie es später erneut.'
  } finally {
    loading.value = false
  }
}

onMounted(loadTrees)
</script>

<template>
  <section class="page-section pt-0" aria-labelledby="tree-preview-heading">
    <header class="mb-section-gap">
      <h2 id="tree-preview-heading" class="page-heading text-heading">
        Einblicke in unsere Baumarten
      </h2>
      <p class="mt-4 max-w-3xl text-lg text-secondary">
        Lernen Sie einige der Bäume kennen, die unsere Region bereichern.
      </p>
    </header>

    <p v-if="loading" class="text-muted" role="status">Baumarten werden geladen ...</p>
    <p v-else-if="error" class="text-error-foreground" role="alert">{{ error }}</p>
    <p v-else-if="trees.length === 0" class="text-muted">Zurzeit sind keine Baumarten verfügbar.</p>
    <ul v-else class="grid list-none gap-section-gap p-0 sm:grid-cols-2 xl:grid-cols-3">
      <li v-for="tree in trees" :key="tree.id">
        <TreeInfoListItem :tree="tree" />
      </li>
    </ul>

    <RouterLink
      to="/trees"
      class="nav-action nav-action-secondary mt-6 inline-flex px-4 py-2 font-medium"
    >
      Alle Baumarten ansehen
    </RouterLink>
  </section>
</template>
