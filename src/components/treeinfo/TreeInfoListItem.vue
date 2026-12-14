<script setup lang="ts">
import type { TreeInfo } from '@/models/treeInfo'
import StarRatings from '@/components/common/StarRatings.vue'
import { FwbCard } from 'flowbite-vue'
import { computed } from 'vue'

const props = defineProps<{
  tree: TreeInfo
}>()

const hasImage = computed(() => {
  return props.tree.picture && props.tree.picture.length > 0 && props.tree.picture[0]?.signedUrl
})

const imageUrl = computed((): string => {
  return hasImage.value ? (props.tree?.picture[0]?.signedUrl as string) : ''
})
</script>

<template>
  <router-link :to="{ name: 'tree-details', params: { id: tree.id } }" class="block h-full">
    <fwb-card
      class="tree-info-item h-full w-sd hover:shadow-xl transition-shadow rounded-lg overflow-hidden p-0"
      :img-src="imageUrl"
      :img-alt="tree.name"
      :variant="hasImage ? 'image' : 'default'"
    >
      <div class="p-5">
        <h3>{{ tree.name }} <star-ratings :value="tree.klimaeignung" /></h3>

        <p v-if="tree.abstract" class="mt-3 text-sm italic">{{ tree.abstract }}</p>
      </div>
    </fwb-card>
  </router-link>
</template>

<style scoped>
/* scoped-Override: zielt auf das interne <img> der fwb-card-Instanz (temp fix) */
.tree-info-item :deep(img) {
  padding: 0;
  margin: 0;
  border-top-left-radius: 0.5rem;
  border-top-right-radius: 0.5rem;
  width: 100%;
  height: 300px;
  overflow: hidden;
}
a:hover {
  text-decoration: none;
}
</style>
