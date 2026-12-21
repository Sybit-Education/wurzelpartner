<template>
  <div class="map rounded-lg shadow-lg overflow-hidden">
    <l-map
      ref="map"
      v-model:zoom="zoom"
      :center="center"
      class="map"
      :min-zoom="11"
      :max-zoom="18"
      :bounds="bounds"
      :max-bounds="maxBounds"
      :use-global-leaflet="true"
      :options="mapOptions"
      @ready="mapLoaded"
    >
      <l-control-layers ref="control" position="bottomright"></l-control-layers>
      <l-tile-layer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        layer-type="base"
        name="Satellite"
        :visible="false"
        attribution="Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community"
      ></l-tile-layer>
      <l-tile-layer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        layer-type="base"
        name="OpenStreetMap"
        :visible="false"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      ></l-tile-layer>

      <!-- Radolfzell Grenzen (zuerst laden, damit sie unter den Markern liegen) -->
      <l-geo-json v-if="radolfzellBoundary" :geojson="radolfzellBoundary"></l-geo-json>

      <!-- Marker für jeden Standort (nach dem Polygon laden, damit sie darüber liegen) -->
      <l-marker
        v-for="location in locations"
        :key="location.id"
        :lat-lng="location.latLang"
        @click="selectLocation(location)"
      >
        <l-icon
          :icon-url="'/tree-marker.svg'"
          :icon-size="[24, 24]"
          :icon-anchor="[12, 24]"
        ></l-icon>
        <l-popup>
          <div class="min-w-60 space-y-3 text-heading">
            <div>
              <h3 class="font-bold">{{ location.name }}</h3>
              <div class="mt-1 space-y-0.5 text-sm text-secondary">
                <p>Breitengrad: {{ formatLatitudeCoordinates(location.geoLocation) }}</p>
                <p>Längengrad: {{ formatLongitudeCoordinates(location.geoLocation) }}</p>
              </div>
            </div>

            <template v-if="isPlantingPlaceAvailable(location, plantedLocationIds)">
              <label class="block space-y-1 text-sm">
                <span class="font-medium">Baumart</span>
                <select v-model="selectedTreeName" class="form-input">
                  <option v-for="tree in treeDonationOptions" :key="tree.name" :value="tree.name">
                    {{ tree.name }} · {{ tree.price }} €
                  </option>
                </select>
              </label>

              <label class="block space-y-1 text-sm">
                <span class="font-medium">Anzahl der Bäume</span>
                <input
                  v-model.number="quantity"
                  class="form-input"
                  type="number"
                  min="1"
                  max="10000"
                  step="1"
                  inputmode="numeric"
                />
              </label>

              <RouterLink
                v-if="isQuantityValid"
                :to="getDonationLink"
                class="nav-action nav-action-primary inline-flex px-3 py-2 text-sm font-medium"
              >
                {{ quantity }} {{ quantity === 1 ? 'Baum' : 'Bäume' }}
                {{ selectedTreeName }} spenden
              </RouterLink>
              <p v-else class="text-sm text-error-foreground" role="alert">
                Bitte eine Anzahl von 1 bis 10000 Bäumen auswählen.
              </p>
            </template>
            <p v-else class="text-sm text-secondary">Dieser Standort ist bereits bepflanzt.</p>
          </div>
        </l-popup>
      </l-marker>
    </l-map>

    <!-- Loading-Indikator für Standorte mit Flowbite -->
    <div v-if="isLoadingLocations" class="pins-loading-indicator" role="status">
      <FwbSpinner size="10" color="green" />
      <div class="mt-2">Lade Standorte...</div>
    </div>
    <div
      v-else-if="locationsError"
      class="pins-loading-indicator text-error-foreground"
      role="alert"
    >
      {{ locationsError }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onBeforeMount, shallowRef, onBeforeUnmount, onMounted } from 'vue'

import {
  latLngBounds,
  type Control,
  type LatLng,
  type Map as LeafletMap,
  type PointTuple,
} from 'leaflet'
import {
  LMap,
  LControlLayers,
  LTileLayer,
  LMarker,
  LPopup,
  LIcon,
  LGeoJson,
} from '@vue-leaflet/vue-leaflet'
import { LocationService } from '@/services/locationService'
import { TreePlantingService } from '@/services/treePlantingService'
import { installOfflineBasemap } from './offlineBasemap'
import { getLocationBounds } from './locationBounds'
import type { Location } from '@/models/location'
import { FwbSpinner } from 'flowbite-vue'
import { treeDonationOptions } from '@/utils/donation'
import { formatLatitude, formatLongitude, parseCoordinates } from '@/utils/coordinates'

const zoom = ref(12.5)
// Define a center point for the map (important to prevent the error)
const center = ref<PointTuple>([47.73980909820898, 8.970851784462777])

const bounds = latLngBounds(getLocationBounds([]))
const maxBounds = shallowRef(
  latLngBounds([
    [47.71, 8.9],
    [47.87, 9.1],
  ]),
)

const mapInitialized = ref(false)
const radolfzellBoundary = ref<GeoJSON.FeatureCollection | null>(null)

const mapOptions = ref({
  zoomSnap: 0.5,
  scrollWheelZoom: true,
  touchZoom: true,
  wheelPxPerZoomLevel: 60,
  preferCanvas: true, // Verwende Canvas-Renderer für bessere Performance
  updateWhenIdle: true,
})
// Definiere einen Typ für die Leaflet-Map mit leafletObject
interface LeafletMapObject extends Pick<LeafletMap, 'addLayer' | 'removeLayer' | 'fitBounds'> {
  options: {
    trackResize: boolean
    renderer: unknown
    zoomSnap: number
    wheelPxPerZoomLevel: number
  }
  _container?: {
    style: {
      transform: string
      willChange: string
      backfaceVisibility: string
    }
  }
  on: (event: string, callback: () => void) => void
  getZoom: () => number
}

interface LeafletMapRef {
  leafletObject?: LeafletMapObject
}

interface LeafletControlLayersRef {
  leafletObject?: Pick<Control.Layers, 'addBaseLayer' | 'removeLayer'>
}

const map = ref<LeafletMapRef>({})
const control = ref<LeafletControlLayersRef>({})
let removeOfflineBasemap: (() => void) | null = null

// Standorte
const locationService = new LocationService()
const treePlantingService = new TreePlantingService()
const locations = ref<Location[]>([])
const plantedLocationIds = ref<ReadonlySet<string>>(new Set())
const locationsLoaded = ref(false)
const hasFittedLocations = ref(false)
const isLoadingLocations = ref(false)
const locationsError = ref<string | null>(null)
const selectedLocation = ref<Location | null>(null)
const selectedTreeName = ref(treeDonationOptions[0].name)
const quantity = ref<number | ''>(1)
const isQuantityValid = computed(
  () =>
    Number.isInteger(quantity.value) &&
    Number(quantity.value) >= 1 &&
    Number(quantity.value) <= 10000,
)

const getDonationLink = computed(() => ({
  path: '/spendenvonbaume',
  query: {
    tree: selectedTreeName.value,
    quantity: String(quantity.value),
  },
}))

const formatLatitudeCoordinates = (geoLocation: string) => {
  const coordinates = parseCoordinates(geoLocation)
  return coordinates ? formatLatitude(coordinates.latitude) : geoLocation
}

const formatLongitudeCoordinates = (geoLocation: string) => {
  const coordinates = parseCoordinates(geoLocation)
  return coordinates ? formatLongitude(coordinates.longitude) : geoLocation
}

const getPlantingLocations = (location: Location | Location[] | undefined): Location[] => {
  if (Array.isArray(location)) {
    return location
  }
  return location ? [location] : []
}

const mergeLocations = (baseLocations: Location[], plantingLocations: Location[]): Location[] => {
  const mergedLocations = new Map<string, Location>()

  for (const location of [...baseLocations, ...plantingLocations]) {
    if (typeof location.geoLocation !== 'string') {
      continue
    }

    const coordinateParts = location.geoLocation.split(';')
    if (coordinateParts.length !== 2 || coordinateParts.some((part) => !part.trim())) {
      continue
    }

    const [latitude, longitude] = coordinateParts.map(Number)
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      continue
    }

    const key =
      location.id !== undefined && location.id !== null
        ? `id:${String(location.id)}`
        : `coordinates:${latitude};${longitude}`

    if (!mergedLocations.has(key)) {
      mergedLocations.set(key, {
        ...location,
        latLang: { lat: latitude, lng: longitude } as LatLng,
      })
    }
  }

  return [...mergedLocations.values()]
}

// Lade Radolfzell GeoJSON
const loadRadolfzellBoundary = async () => {
  try {
    const response = await fetch('/radolfzell.geojson')
    radolfzellBoundary.value = await response.json()
  } catch (error) {
    console.error('Fehler beim Laden der Radolfzell-Grenzen:', error)
  }
}

// Lade Standorte
const loadLocations = async () => {
  isLoadingLocations.value = true
  locationsError.value = null
  try {
    const loadedLocations: Location[] = []
    let totalRows = Number.POSITIVE_INFINITY
    const pageSize = 100

    while (loadedLocations.length < totalRows) {
      const response = await locationService.getAllLocations(pageSize, loadedLocations.length)
      loadedLocations.push(...response.list)
      totalRows = response.pageInfo.totalRows

      if (response.list.length === 0) {
        break
      }
    }

    let plantingLocations: Location[] = []
    try {
      const latestPlantings = await treePlantingService.getLatestPlantings(100)
      plantingLocations = latestPlantings.flatMap((planting) =>
        getPlantingLocations(planting.location),
      )
    } catch (error) {
      console.error('Fehler beim Laden der Pflanzungsstandorte:', error)
    }

    locations.value = mergeLocations(loadedLocations, plantingLocations)
    locationsLoaded.value = true
    fitLocationBounds()
  } catch (error) {
    console.error('Fehler beim Laden der Standorte:', error)
    locationsError.value =
      'Die Pflanzorte konnten nicht geladen werden. Bitte versuchen Sie es später erneut.'
  } finally {
    isLoadingLocations.value = false
  }
}

// Wähle einen Standort aus
const selectLocation = (location: Location) => {
  selectedLocation.value = location
  // Hier könnten weitere Aktionen ausgeführt werden, z.B. Emits an übergeordnete Komponenten
}

// Sofort mit dem Laden der Karte beginnen
onBeforeMount(() => {
  // Ensure center is set before map initialization
  if (!center.value) {
    // Default center point if none is provided
    center.value = [-2.8245583, 8.6110247]
  }
})

// Lade Standorte, wenn die Komponente gemountet wird
onMounted(() => {
  loadLocations()
  loadRadolfzellBoundary()
})

// Verwende eine debounced Funktion für mapLoaded mit defineAsyncComponent für bessere Performance
const mapLoaded = () => {
  const leafletMap = map.value?.leafletObject
  const layerControl = control.value?.leafletObject

  if (!leafletMap || !layerControl) {
    throw new Error('Leaflet map and layer control must be ready before mapLoaded')
  }

  removeOfflineBasemap = installOfflineBasemap(leafletMap, layerControl)
  mapInitialized.value = true
  fitLocationBounds()
}

function fitLocationBounds() {
  const leafletMap = map.value?.leafletObject
  if (!locationsLoaded.value || !leafletMap || hasFittedLocations.value) {
    return
  }

  const isRegionalFallback = locations.value.length < 2
  const locationBounds = getLocationBounds(locations.value)
  leafletMap.fitBounds(latLngBounds(locationBounds), {
    padding: [32, 32],
    maxZoom: isRegionalFallback ? 13 : 15,
  })
  hasFittedLocations.value = true
}

// Computed-Wert für den aktuellen Zoom-Level
const currentZoom = ref(5)

// Überwache Zoom-Änderungen für bedingte Rendering-Optimierungen
// Verwende ein debounced Zoom-Event für bessere Performance
let zoomTimeout: number | null = null

watch(
  () => map.value?.leafletObject,
  (newMap) => {
    if (newMap) {
      newMap.on('zoomend', () => {
        // Debounce Zoom-Events
        if (zoomTimeout) {
          clearTimeout(zoomTimeout)
        }

        zoomTimeout = globalThis.window.setTimeout(() => {
          currentZoom.value = newMap.getZoom()
        }, 100)
      })
    }
  },
  { immediate: true },
)

// Bereinige Timeouts beim Unmount
onBeforeUnmount(() => {
  removeOfflineBasemap?.()

  if (zoomTimeout) {
    clearTimeout(zoomTimeout)
  }

  if (updateMaxBoundsTimeout.value) {
    clearTimeout(updateMaxBoundsTimeout.value)
  }
})

// Optimierte Funktion zum Aktualisieren der Kartengrenzen mit Debouncing
const updateMaxBoundsTimeout = ref<number | null>(null)
</script>

<style lang="scss">
@import 'leaflet/dist/leaflet.css';

.leaflet-control-attribution {
  max-width: calc(100vw - 8.5rem);
  font-size: 0.75rem;
}

/* Optimierte CSS-Transformationen für bessere Performance */
.leaflet-marker-icon {
  will-change: transform; /* Hinweis für den Browser, dass sich diese Eigenschaft ändern wird */
  transform: translate3d(0, 0, 0); /* Aktiviere Hardware-Beschleunigung */
  backface-visibility: hidden; /* Verhindere Rendering-Probleme */
  perspective: 1000; /* Verbessere 3D-Rendering */

  &:hover {
    transform: scale(1.5) translate3d(0, 0, 0);
    filter: drop-shadow(0px 0px 10px rgba(85, 43, 222, 0.852));
  }
}

.marker-selected {
  transform: scale(1.25) translate3d(0, 0, 0);
  filter: drop-shadow(0px 0px 4px rgb(178, 14, 14));
}

.marker-selected:hover {
  transform: scale(1.5) translate3d(0, 0, 0);
  filter: drop-shadow(0px 0px 10px rgba(210, 28, 28, 0.75));
}

.map {
  width: 100%;
  height: 100%;
  /* Aktiviere Hardware-Beschleunigung für die Karte */
  transform: translate3d(0, 0, 0);
  backface-visibility: hidden;
}

.map-skeleton {
  width: 100%;
  height: 100vh;
  background-color: #f8f9fa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.map-skeleton-content {
  text-align: center;
}

.map-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  background-color: rgba(255, 255, 255, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.pins-loading-indicator {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(255, 255, 255, 0.8);
  padding: 15px;
  border-radius: 8px;
  z-index: 1000;
  text-align: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

/* Optimiere Leaflet-Container für bessere Performance */
.leaflet-container {
  transform: translate3d(0, 0, 0);
  backface-visibility: hidden;
}

/* Reduziere Animationskosten */
.leaflet-fade-anim .leaflet-tile,
.leaflet-fade-anim .leaflet-popup {
  will-change: opacity;
}
.leaflet-zoom-anim .leaflet-zoom-animated {
  will-change: transform;
}

/* Stil für die Radolfzell-Grenzen */
.radolfzell-boundary {
  fill-rule: evenodd;
}

/* Stil für den abgedunkelten Bereich außerhalb von Radolfzell */
.outside-boundary {
  fill: #000;
  fill-opacity: 0.35;
  pointer-events: none;
}
</style>
