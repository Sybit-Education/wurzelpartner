<script setup lang="ts">
import LocationMap from '../components/map/LocationMap.vue'
</script>

<template>
  <div class="map-view page-section">
    <header
      class="mb-section-gap flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <h1 class="page-heading">Kartenansicht</h1>
      <RouterLink
        to="/AngebotBaupflanzort"
        class="nav-action nav-action-primary inline-flex items-center justify-center px-5 py-3"
      >
        Pflanzplatz anbieten
      </RouterLink>
    </header>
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
