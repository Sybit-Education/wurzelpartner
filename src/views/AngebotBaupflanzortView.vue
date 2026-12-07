<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue'
import { latLngBounds, type LeafletMouseEvent, type PointTuple } from 'leaflet'
import {
  LGeoJson,
  LIcon,
  LMap,
  LMarker,
  LTileLayer,
} from '@vue-leaflet/vue-leaflet'
import type { Location } from '@/models/location'
import { LocationService } from '@/services/locationService'
import { useAuthStore } from '@/stores/authStore'

const locationService = new LocationService()
const authStore = useAuthStore()

const address = ref('')
const latitude = ref<number | null>(null)
const longitude = ref<number | null>(null)
const specialRequirements = ref('')
const submitting = ref(false)
const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const existingLocations = ref<Location[]>([])
const radolfzellBoundary = ref<GeoJSON.FeatureCollection | null>(null)
const zoom = ref(12.5)
const center = ref<PointTuple>([47.73980909820898, 8.970851784462777])
const bounds = shallowRef(
  latLngBounds([
    [47.732, 8.906],
    [47.814, 8.969],
  ]),
)
const maxBounds = shallowRef(
  latLngBounds([
    [47.71, 8.9],
    [47.87, 9.1],
  ]),
)

function selectMapLocation(event: LeafletMouseEvent) {
  latitude.value = Number(event.latlng.lat.toFixed(6))
  longitude.value = Number(event.latlng.lng.toFixed(6))
  errorMessage.value = null
}

onMounted(async () => {
  try {
    const [locations, boundaryResponse] = await Promise.all([
      locationService.getAllLocations(100, 0),
      fetch('/radolfzell.geojson'),
    ])
    existingLocations.value = locations.list
    radolfzellBoundary.value = await boundaryResponse.json()
  } catch (error) {
    console.error('Fehler beim Laden der Karte:', error)
  }
})

async function submitLocation() {
  errorMessage.value = null
  successMessage.value = null

  const lat = latitude.value
  const lng = longitude.value

  if (!authStore.isAuthenticated) {
    errorMessage.value = 'Bitte melden Sie sich an, um einen Pflanzplatz anzubieten.'
    return
  }

  if (
    !address.value.trim() ||
    lat === null ||
    lng === null ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    errorMessage.value = 'Bitte geben Sie eine Adresse und gültige Geo-Koordinaten ein.'
    return
  }

  submitting.value = true

  try {
    await locationService.createLocation({
      name: address.value.trim(),
      geoLocation: `${lat};${lng}`,
      ...(specialRequirements.value.trim()
        ? { specialRequirements: specialRequirements.value.trim() }
        : {}),
    })

    successMessage.value = 'Vielen Dank! Ihr Baumpflanz-Platz wurde erfolgreich gespeichert.'
    address.value = ''
    latitude.value = null
    longitude.value = null
    specialRequirements.value = ''
  } catch (error) {
    console.error('Fehler beim Anbieten des Pflanzplatzes:', error)
    errorMessage.value =
      'Ihr Pflanzplatz konnte nicht gespeichert werden. Bitte versuchen Sie es später erneut.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="page-section mx-auto w-full max-w-2xl">
    <header class="mb-section-gap">
      <h1 class="page-heading">Baumpflanz-Platz anbieten</h1>
      <p class="text-muted">
        Teilen Sie uns mit, wo ein Baum gepflanzt werden kann und was dabei zu beachten ist.
      </p>
    </header>

    <p
      class="reading-notice border-field-border bg-field text-secondary"
      role="note"
    >
      Hinweis: Adresse und genaue Geo-Location werden auf der öffentlichen Karte angezeigt.
    </p>

    <form
      class="form-stack rounded-lg border border-field-border bg-raised p-surface"
      @submit.prevent="submitLocation"
    >
      <div>
        <label for="address" class="form-label">Adresse</label>
        <input
          id="address"
          v-model="address"
          class="form-input"
          type="text"
          autocomplete="street-address"
          required
        />
      </div>

      <fieldset class="form-stack">
        <legend class="form-label">Geo-Location</legend>
        <p class="text-secondary text-sm">
          Klicken Sie auf die Karte, um den Pflanzplatz auszuwählen.
        </p>
        <div
          class="relative h-96 overflow-hidden rounded-lg border border-field-border"
          aria-label="Karte zur Auswahl des Pflanzplatzes"
        >
          <LMap
            v-model:zoom="zoom"
            :center="center"
            :bounds="bounds"
            :max-bounds="maxBounds"
            :min-zoom="11"
            :max-zoom="18"
            :use-global-leaflet="true"
            class="h-full w-full"
            @click="selectMapLocation"
          >
            <LTileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              name="Satellite"
            />
            <LGeoJson v-if="radolfzellBoundary" :geojson="radolfzellBoundary" />
            <LMarker
              v-for="location in existingLocations"
              :key="location.id"
              :lat-lng="location.latLang"
            >
              <LIcon
                icon-url="/tree-marker.svg"
                :icon-size="[24, 24]"
                :icon-anchor="[12, 24]"
              />
            </LMarker>
            <LMarker
              v-if="latitude !== null && longitude !== null"
              :lat-lng="[latitude, longitude]"
            >
              <LIcon
                icon-url="/tree-marker.svg"
                :icon-size="[28, 28]"
                :icon-anchor="[14, 28]"
              />
            </LMarker>
          </LMap>
        </div>
        <p v-if="latitude !== null && longitude !== null" class="text-sm text-secondary">
          Ausgewählter Platz: {{ latitude.toFixed(6) }}, {{ longitude.toFixed(6) }}
        </p>
      </fieldset>

      <div>
        <label for="special-requirements" class="form-label">
          Besondere Wünsche oder Anforderungen
        </label>
        <textarea
          id="special-requirements"
          v-model="specialRequirements"
          class="form-input min-h-28"
          rows="4"
        />
      </div>

      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
      <p v-if="successMessage" class="text-center text-brand-foreground" role="status">
        {{ successMessage }}
      </p>

      <button
        type="submit"
        class="auth-submit disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="submitting"
      >
        {{ submitting ? 'Wird gespeichert…' : 'Pflanzplatz anbieten' }}
      </button>
    </form>
  </section>
</template>
