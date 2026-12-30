
<script setup lang="ts">
import SponsorMarquee from '@/components/sponsor/SponsorMarquee.vue'
import PartnerMarquee from '@/components/partner/PartnerMarquee.vue'
import TreeInfoPreview from '@/components/treeinfo/TreeInfoPreview.vue'
</script>

<template>
  <div class="w-full max-w-none space-y-12">

    <!-- Willkommensbereich -->
    <section
      class="relative isolate w-full overflow-hidden rounded-3xl border border-green-200 bg-gradient-to-br from-green-50 via-white to-emerald-100 p-6 shadow-sm sm:p-10 lg:p-12 dark:border-green-900/40 dark:from-gray-900 dark:via-gray-900 dark:to-green-950"
    >

      <!-- Dekorativer Hintergrund -->
      <div
        class="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-green-200/40 blur-3xl dark:bg-green-700/20"
      ></div>

      <div class="relative">

        <!-- Kennzeichnung -->
        <div
          class="mb-6 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/80 px-4 py-2 text-sm font-medium text-green-800 shadow-sm dark:border-green-800 dark:bg-gray-800 dark:text-green-300"
        >
          <span class="h-2 w-2 rounded-full bg-green-500"></span>
          Unser Projekt in der Region
        </div>

        <!-- Überschrift -->
        <h1
          class="text-4xl font-bold tracking-tight text-green-950 sm:text-5xl lg:text-6xl dark:text-white"
        >
          Gemeinsam Wurzeln schlagen.
        </h1>

        <!-- Beschreibung -->
        <p
          class="mt-6 max-w-4xl text-base leading-8 text-gray-700 sm:text-lg dark:text-gray-300"
        >
          Wir möchten Radolfzell und unsere Region grüner und lebenswerter
          gestalten. Mit Wurzelpartner bringen wir Menschen zusammen, um neue
          Bäume zu pflanzen und langfristig zu erhalten.
        </p>

        <!-- Drei Themenbereiche -->
        <div class="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">

          <!-- Neue Bäume -->
          <div
            class="rounded-2xl border border-green-200/80 bg-white/75 p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-green-900/50 dark:bg-gray-800/60"
          >
            <div class="mb-4 text-4xl">🌱</div>

            <h2 class="text-xl font-semibold text-green-900 dark:text-green-300">
              Neue Bäume
            </h2>

            <p class="mt-3 leading-7 text-gray-600 dark:text-gray-400">
              Gemeinsam neue Bäume in unserer Region pflanzen.
            </p>
          </div>

          <!-- Gemeinsam handeln -->
          <div
            class="rounded-2xl border border-green-200/80 bg-white/75 p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-green-900/50 dark:bg-gray-800/60"
          >
            <div class="mb-4 text-4xl">🤝</div>

            <h2 class="text-xl font-semibold text-green-900 dark:text-green-300">
              Gemeinsam handeln
            </h2>

            <p class="mt-3 leading-7 text-gray-600 dark:text-gray-400">
              Menschen zusammenbringen und gemeinsam etwas bewegen.
            </p>
          </div>

          <!-- Langfristig wachsen -->
          <div
            class="rounded-2xl border border-green-200/80 bg-white/75 p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-green-900/50 dark:bg-gray-800/60"
          >
            <div class="mb-4 text-4xl">🌳</div>

            <h2 class="text-xl font-semibold text-green-900 dark:text-green-300">
              Langfristig wachsen
            </h2>

            <p class="mt-3 leading-7 text-gray-600 dark:text-gray-400">
              Bäume schützen und ihre Entwicklung begleiten.
            </p>
          </div>

        </div>

        <!-- Button -->
        <RouterLink
          to="/trees"
          class="nav-action nav-action-primary mt-8 inline-flex items-center px-6 py-3 font-medium"
        >
          Baumarten entdecken
          <span class="ml-2">→</span>
        </RouterLink>

      </div>
    </section>

    <!-- Baumarten -->
    <section class="w-full">
      <TreeInfoPreview />
    </section>

    <!-- Partner -->
    <section class="w-full space-y-5">

      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-sm uppercase tracking-[0.25em] text-secondary">
            Gemeinsam mit
          </p>

          <h2 class="text-2xl font-semibold md:text-3xl">
            Unsere Partner
          </h2>
        </div>
      </div>

      <PartnerMarquee />

    </section>

    <!-- Sponsoren -->
    <section class="w-full space-y-5">

      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-sm uppercase tracking-[0.25em] text-secondary">
            Unterstützt von
          </p>

          <h2 class="text-2xl font-semibold md:text-3xl">
            Unsere Sponsoren
          </h2>
        </div>
      </div>

      <SponsorMarquee />

    </section>

  </div>
</template>
