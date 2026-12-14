<script setup lang="ts">
import { onMounted, ref } from 'vue'
import SponsorMarquee from '@/components/sponsor/SponsorMarquee.vue'
import PartnerMarquee from '@/components/partner/PartnerMarquee.vue'
import TreeInfoPreview from '@/components/treeinfo/TreeInfoPreview.vue'
import type { PlantedTree } from '@/models/planted_tree'
import { TreePlantingService } from '@/services/treePlantingService'
import { formatPublicUsername } from '@/utils/publicDisplayName'

const treePlantingService = new TreePlantingService()
const latestPlantings = ref<PlantedTree[]>([])
const impact = ref({ totalTrees: 0, totalPlantings: 0 })
const loadingPlantings = ref(true)
const loadingImpact = ref(true)
const plantingError = ref('')
const impactError = ref('')

function formatPlantingDate(value: Date | string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

function getPublicAccountNames(planting: PlantedTree): string {
  const names =
    planting.users
      ?.map((user) => formatPublicUsername(user.username))
      .filter(Boolean)
      .join(', ') ?? ''

  return names || 'Unbekannter Account'
}

function hasKnownLocation(planting: PlantedTree): boolean {
  return Boolean(planting.location?.name?.trim())
}

onMounted(async () => {
  const [impactResult, latestResult] = await Promise.allSettled([
    treePlantingService.getPlantingImpact(),
    treePlantingService.getLatestPlantings(5),
  ])

  if (impactResult.status === 'fulfilled') {
    impact.value = impactResult.value
  } else {
    console.error('Fehler beim Laden der Pflanzungswirkung:', impactResult.reason)
    impactError.value = 'Die Gesamtwirkung konnte nicht geladen werden.'
  }
  loadingImpact.value = false

  if (latestResult.status === 'fulfilled') {
    latestPlantings.value = latestResult.value
  } else {
    console.error('Fehler beim Laden der neuesten Pflanzungen:', latestResult.reason)
    plantingError.value = 'Die neuesten Pflanzungen konnten nicht geladen werden.'
  }
  loadingPlantings.value = false
})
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

    <section
      class="mt-section-gap rounded-lg border border-field-border bg-raised p-surface"
      aria-labelledby="planting-impact-heading"
    >
      <header
        class="mb-5 flex flex-col gap-3 border-b border-field-border pb-5 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <h2 id="planting-impact-heading" class="m-0 text-2xl font-semibold text-heading md:text-3xl">
            Pflanzungswirkung
          </h2>
          <p class="mb-0 mt-2 text-sm text-secondary">
            Neueste Aktivitäten und die gemeinsame Wirkung im Überblick.
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <RouterLink
            :to="{ name: 'map' }"
            class="nav-action nav-action-secondary inline-flex min-h-11 items-center justify-center px-4 text-sm font-semibold"
          >
            Karte ansehen
          </RouterLink>
          <RouterLink
            :to="{ name: 'plantings' }"
            class="nav-action nav-action-primary inline-flex min-h-11 items-center justify-center px-4 text-sm font-semibold"
          >
            Alle Pflanzungen
          </RouterLink>
        </div>
      </header>

      <div class="mb-5 grid gap-3 sm:grid-cols-2">
        <article class="rounded-lg border border-field-border bg-hover-surface px-4 py-3">
          <p class="m-0 text-xs font-semibold uppercase tracking-[0.1em] text-muted">Bäume gesamt</p>
          <p class="m-0 mt-1 text-3xl font-bold text-brand-foreground">
            {{ loadingImpact ? '–' : impact.totalTrees }}
          </p>
        </article>
        <article class="rounded-lg border border-field-border bg-hover-surface px-4 py-3">
          <p class="m-0 text-xs font-semibold uppercase tracking-[0.1em] text-muted">Pflanzungen</p>
          <p class="m-0 mt-1 text-3xl font-bold text-brand-foreground">
            {{ loadingImpact ? '–' : impact.totalPlantings }}
          </p>
        </article>
      </div>

      <p
        v-if="impactError"
        class="mb-4 rounded-lg border border-field-border bg-hover-surface px-4 py-3 text-sm text-error-foreground"
        role="alert"
      >
        {{ impactError }}
      </p>

      <section aria-label="Neueste Pflanzungsaktivitäten">
        <h3 class="m-0 text-lg font-semibold text-heading">Neueste Aktivitäten</h3>
        <div
          v-if="loadingPlantings"
          class="mt-4 grid gap-3"
          aria-label="Pflanzungen werden geladen"
        >
          <div
            v-for="index in 3"
            :key="index"
            class="h-20 animate-pulse rounded-lg border border-field-border bg-hover-surface"
          ></div>
        </div>
        <p
          v-else-if="plantingError"
          class="mt-4 rounded-lg border border-field-border bg-hover-surface px-4 py-3 text-sm text-error-foreground"
          role="alert"
        >
          {{ plantingError }}
        </p>
        <p
          v-else-if="latestPlantings.length === 0"
          class="mt-4 rounded-lg border border-dashed border-field-border px-5 py-8 text-center text-muted"
        >
          Noch keine Pflanzungen vorhanden.
        </p>
        <ul v-else class="mt-4 space-y-3" aria-live="polite">
          <li
            v-for="planting in latestPlantings"
            :key="planting.id"
            class="rounded-lg border border-field-border bg-hover-surface px-4 py-3"
          >
            <div class="flex flex-wrap items-center gap-2 text-sm text-secondary">
              <span class="font-semibold text-heading">
                {{ getPublicAccountNames(planting) }}
              </span>
              <span aria-hidden="true">•</span>
              <span class="font-semibold text-brand-foreground">
                {{ planting.amount }}
                {{ planting.amount === 1 ? 'Baum' : 'Bäume' }}
              </span>
              <span
                v-if="formatPlantingDate(planting.created_at)"
                class="text-muted"
              >
                · {{ formatPlantingDate(planting.created_at) }}
              </span>
            </div>
            <p v-if="planting.message" class="mb-0 mt-2 text-sm text-secondary">„{{ planting.message }}“</p>
            <RouterLink
              v-if="hasKnownLocation(planting)"
              :to="{ name: 'map' }"
              class="mt-2 inline-flex text-sm font-semibold text-brand-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              {{ planting.location.name }}
            </RouterLink>
          </li>
        </ul>
      </section>
    </section>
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
