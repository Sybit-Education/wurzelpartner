<script setup lang="ts">
import SponsorMarquee from '@/components/sponsor/SponsorMarquee.vue'
import PartnerMarquee from '@/components/partner/PartnerMarquee.vue'
import TreeInfoPreview from '@/components/treeinfo/TreeInfoPreview.vue'
</script>

<template>
  <div class="page-section">
    <div class="max-w-3xl">
      <h1 class="page-heading">Wurzelpartner</h1>
      <p class="mt-4 text-lg text-secondary">
        Entdecken Sie die Vielfalt unserer regionalen Bäume und erfahren Sie mehr über ihre Arten.
      </p>
      <RouterLink
        to="/trees"
        class="nav-action nav-action-primary mt-4 inline-flex px-5 py-3 font-medium"
      >
        Baumarten entdecken
      </RouterLink>
    </div>
  </div>

  <TreeInfoPreview />
  <div class="flex items-center justify-between gap-4">
    <div>
      <p class="text-sm uppercase tracking-[0.25em]">Gemeinsam mit</p>
      <h2 class="text-2xl font-semibold md:text-3xl">Unsere Partner</h2>
    </div>
  </div>

  <PartnerMarquee />

  <div class="flex items-center justify-between gap-4">
    <div>
      <p class="text-sm uppercase tracking-[0.25em]">Unterstützt von</p>
      <h2 class="text-2xl font-semibold md:text-3xl">Unsere Sponsoren</h2>
    </div>
  </div>
  <SponsorMarquee />
</template>
