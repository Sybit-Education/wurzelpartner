<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { PlantedTree } from '@/models/planted_tree'
import { TreePlantingService } from '@/services/treePlantingService'
import { formatPublicUsername } from '@/utils/publicDisplayName'

const treePlantingService = new TreePlantingService()
const plantings = ref<PlantedTree[]>([])
const impact = ref<{ totalTrees: number; totalPlantings: number } | null>(null)
const loadingPlantings = ref(true)
const loadingImpact = ref(true)
const plantingError = ref('')
const impactError = ref('')
const searchQuery = ref('')
const filtersOpen = ref(false)
const startDate = ref('')
const endDate = ref('')
const selectedTree = ref('')

function formatPlantingDate(value: Date | string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Datum unbekannt'

  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function getSearchableAccountNames(planting: PlantedTree): string {
  return (
    planting.users
      ?.map((user) => user.username)
      .filter(Boolean)
      .join(', ') || 'Unbekannter Account'
  )
}

function getTreeName(planting: PlantedTree): string {
  const treeInfo = planting.treeInfo
  if (Array.isArray(treeInfo)) {
    return (
      treeInfo
        .map((tree) => tree.name)
        .filter(Boolean)
        .join(', ') || 'Baumart unbekannt'
    )
  }

  return treeInfo?.name || 'Baumart unbekannt'
}

function getLocationNames(planting: PlantedTree): string {
  if (Array.isArray(planting.location)) {
    return planting.location
      .map((location) => location.name)
      .filter(Boolean)
      .join(', ')
  }
  return planting.location?.name || ''
}

function getPlantingDateValue(value: Date | string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return date.toISOString().slice(0, 10)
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
  return Boolean(getLocationNames(planting))
}

const treeSpecies = computed(() =>
  [
    ...new Set(plantings.value.map(getTreeName).filter((name) => name !== 'Baumart unbekannt')),
  ].sort((first, second) => first.localeCompare(second, 'de-DE')),
)

const filteredPlantings = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase('de-DE')
  return plantings.value.filter((planting) => {
    const plantingDate = getPlantingDateValue(planting.created_at)
    const matchesSearch =
      !query ||
      [
        getSearchableAccountNames(planting),
        planting.message,
        getLocationNames(planting),
        getTreeName(planting),
      ]
        .filter(Boolean)
        .some((value) => value?.toLocaleLowerCase('de-DE').includes(query))
    const matchesStartDate = !startDate.value || plantingDate >= startDate.value
    const matchesEndDate = !endDate.value || plantingDate <= endDate.value
    const matchesTree = !selectedTree.value || getTreeName(planting) === selectedTree.value

    return matchesSearch && matchesStartDate && matchesEndDate && matchesTree
  })
})

function clearFilters() {
  startDate.value = ''
  endDate.value = ''
  selectedTree.value = ''
}

const activeFilterCount = computed(
  () =>
    Number(Boolean(startDate.value)) +
    Number(Boolean(endDate.value)) +
    Number(Boolean(selectedTree.value)),
)

onMounted(async () => {
  loadingImpact.value = true
  impactError.value = ''
  loadingPlantings.value = true
  plantingError.value = ''

  void treePlantingService
    .getPlantingImpact()
    .then((result) => {
      impact.value = result
    })
    .catch((error) => {
      console.error('Fehler beim Laden der Pflanzungswirkung:', error)
      impact.value = null
      impactError.value = 'Die Gesamtwirkung konnte nicht geladen werden.'
    })
    .finally(() => {
      loadingImpact.value = false
    })

  void treePlantingService
    .getLatestPlantings(100)
    .then((result) => {
      plantings.value = result
    })
    .catch((error) => {
      console.error('Fehler beim Laden der Pflanzungen:', error)
      plantings.value = []
      plantingError.value = 'Die Pflanzungen konnten nicht geladen werden.'
    })
    .finally(() => {
      loadingPlantings.value = false
    })
})
</script>

<template>
  <div class="page-section">
    <header class="mb-section-gap">
      <RouterLink
        :to="{ name: 'home' }"
        class="mb-5 inline-flex items-center gap-2 text-sm font-bold text-brand-foreground no-underline hover:text-heading"
      >
        <svg
          class="h-4 w-4"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          aria-hidden="true"
        >
          <path d="M16 10H4M9 5l-5 5 5 5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        Zurück zur Startseite
      </RouterLink>

      <h1 class="m-0 text-3xl font-bold text-heading sm:text-4xl">
        Pflanzungen
      </h1>
      <p class="mb-0 mt-4 max-w-2xl text-base leading-relaxed text-secondary">
        Entdecke die gemeinsame Wirkung aller Pflanzungen und die neuesten Einträge aus der
        Community.
      </p>
    </header>

    <section
      class="mb-section-gap rounded-lg border border-field-border bg-raised p-surface"
      aria-labelledby="planting-impact-heading"
    >
      <header class="mb-5 border-b border-field-border pb-5">
        <h2 id="planting-impact-heading" class="m-0 text-2xl font-semibold text-heading md:text-3xl">
          Pflanzungswirkung
        </h2>
        <p class="mb-0 mt-2 text-sm text-secondary">
          Gesamter Beitrag und aktuelle Pflanzungen im chronologischen Überblick.
        </p>
      </header>

      <div class="grid gap-3 sm:grid-cols-2">
        <div class="rounded-lg border border-field-border bg-hover-surface px-5 py-4">
          <p class="m-0 text-xs font-bold uppercase tracking-[0.12em] text-muted">Bäume gesamt</p>
          <p class="m-0 mt-1 text-3xl font-bold text-brand-foreground">
            {{ loadingImpact ? '–' : (impact?.totalTrees ?? '–') }}
          </p>
        </div>
        <div class="rounded-lg border border-field-border bg-hover-surface px-5 py-4">
          <p class="m-0 text-xs font-bold uppercase tracking-[0.12em] text-muted">Pflanzungen</p>
          <p class="m-0 mt-1 text-3xl font-bold text-brand-foreground">
            {{ loadingImpact ? '–' : (impact?.totalPlantings ?? '–') }}
          </p>
        </div>
      </div>
      <p
        v-if="impactError"
        class="mb-0 mt-4 rounded-lg border border-field-border bg-hover-surface px-4 py-3 text-sm text-error-foreground"
        role="alert"
      >
        {{ impactError }}
      </p>
    </section>

    <div
      class="mb-5 flex flex-col gap-3 rounded-lg border border-field-border bg-raised p-3 sm:flex-row sm:items-center"
    >
      <label for="planting-search" class="sr-only">Pflanzungen durchsuchen</label>
      <div class="relative flex-1">
        <svg
          class="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-muted"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          aria-hidden="true"
        >
          <circle cx="8.5" cy="8.5" r="5" />
          <path d="m12.5 12.5 4 4" stroke-linecap="round" />
        </svg>
        <input
          id="planting-search"
          v-model="searchQuery"
          type="search"
          placeholder="Nach Name, Standort oder Nachricht suchen"
          class="form-input min-h-11 pl-10"
        />
      </div>
      <p class="m-0 px-2 text-sm text-muted" aria-live="polite">
        {{ filteredPlantings.length }} {{ filteredPlantings.length === 1 ? 'Eintrag' : 'Einträge' }}
      </p>
      <button
        type="button"
        class="nav-action nav-action-secondary inline-flex min-h-11 items-center justify-center gap-2 px-4 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        :aria-expanded="filtersOpen"
        aria-controls="planting-filters"
        @click="filtersOpen = !filtersOpen"
      >
        <svg
          class="h-4 w-4"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          aria-hidden="true"
        >
          <path d="M3 5h14M5.5 10h9M8 15h4" stroke-linecap="round" />
        </svg>
        Filtern
        <span
          v-if="activeFilterCount"
          class="grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-xs text-white"
        >
          {{ activeFilterCount }}
        </span>
      </button>
    </div>

    <div
      v-if="filtersOpen"
      id="planting-filters"
      class="mb-5 grid gap-4 rounded-lg border border-field-border bg-hover-surface p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
    >
      <label class="grid gap-1.5 text-sm font-semibold text-heading">
        Von
        <input
          v-model="startDate"
          type="date"
          :max="endDate || undefined"
          class="form-input min-h-11 px-3 font-normal"
        />
      </label>
      <label class="grid gap-1.5 text-sm font-semibold text-heading">
        Bis
        <input
          v-model="endDate"
          type="date"
          :min="startDate || undefined"
          class="form-input min-h-11 px-3 font-normal"
        />
      </label>
      <label class="grid gap-1.5 text-sm font-semibold text-heading">
        Baumart
        <select v-model="selectedTree" class="form-input min-h-11 px-3 font-normal">
          <option value="">Alle Baumarten</option>
          <option v-for="treeName in treeSpecies" :key="treeName" :value="treeName">
            {{ treeName }}
          </option>
        </select>
      </label>
      <button
        type="button"
        class="min-h-11 self-end rounded-lg px-3 text-sm font-semibold text-brand-foreground underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="activeFilterCount === 0"
        @click="clearFilters"
      >
        Filter zurücksetzen
      </button>
    </div>

    <div
      v-if="loadingPlantings"
      class="grid gap-3"
      aria-label="Pflanzungen werden geladen"
    >
      <div
        v-for="index in 5"
        :key="index"
        class="h-24 animate-pulse rounded-lg border border-field-border bg-hover-surface"
      ></div>
    </div>

    <div
      v-else-if="plantingError"
      class="rounded-lg border border-field-border bg-raised p-surface text-error-foreground"
      role="alert"
    >
      {{ plantingError }}
    </div>

    <div
      v-else-if="filteredPlantings.length === 0"
      class="rounded-lg border border-dashed border-field-border px-5 py-12 text-center text-muted"
    >
      Keine Pflanzungen gefunden.
    </div>

    <ul v-else class="rounded-lg border border-field-border bg-raised" aria-live="polite">
      <li
        v-for="planting in filteredPlantings"
        :key="planting.id"
        class="border-b border-field-border px-5 py-4 last:border-b-0"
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

        <p
          v-if="getTreeName(planting) !== 'Baumart unbekannt'"
          class="m-0 mt-2 text-sm font-semibold text-heading"
        >
          {{ getTreeName(planting) }}
        </p>

        <p v-if="planting.message" class="mb-0 mt-2 text-sm leading-[1.55] text-secondary">
          „{{ planting.message }}“
        </p>

        <p
          v-if="getLocationNames(planting)"
          class="m-0 mt-2 text-xs font-bold uppercase tracking-[0.08em] text-muted"
        >
          Standort: {{ getLocationNames(planting) }}
        </p>
        <RouterLink
          v-if="hasKnownLocation(planting)"
          :to="{ name: 'map' }"
          class="mt-2 inline-flex text-sm font-semibold text-brand-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          Auf der Karte ansehen
        </RouterLink>
      </li>
    </ul>
  </div>
</template>
