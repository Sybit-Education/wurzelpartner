<script setup lang="ts">
import LocationMap from '../components/map/LocationMap.vue'
</script>

<template>
  <div class="map-view page-section">
    <h1 class="page-heading mb-section-gap">Kartenansicht</h1>
    <LocationMap class="map-content" />
  </div>
</template>

<style scoped>
.map-view {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100%;
}

.map-content {
  flex: 1;
  min-height: 0;
}
</style>
