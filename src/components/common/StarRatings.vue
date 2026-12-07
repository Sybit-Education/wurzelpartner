<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  value: string
}>()

const rating = computed(() => Number(props.value))
const stars = computed(() => {
  return Number.isInteger(rating.value) && rating.value > 0 ? '⭐'.repeat(rating.value) : ''
})
</script>

<template>
  <span v-if="rating !== 0">{{ stars }}</span>
</template>
