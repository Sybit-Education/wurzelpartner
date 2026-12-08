
<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  donationAmounts,
  formatDonationAmount,
  type DonationFrequency
} from '@/utils/donation'

const donationAmount = ref<number>(30)
const frequency = ref<DonationFrequency>('once')
const donationMessage = ref('')
const messageType = ref<'success' | 'error'>('success')

const selectedAmount = computed(() =>
  donationAmounts.some(amount => amount === donationAmount.value)
    ? donationAmount.value
    : null
)

function selectAmount(amount: number) {
  donationAmount.value = amount
  donationMessage.value = ''
}

function selectFrequency(value: DonationFrequency) {
  frequency.value = value
  donationMessage.value = ''
}

function submitDonation() {
  if (
    !Number.isFinite(donationAmount.value) ||
    donationAmount.value < 5 ||
    donationAmount.value > 1000
  ) {
    messageType.value = 'error'
    donationMessage.value =
      'Bitte wähle einen Betrag zwischen 5 EUR und 1.000 EUR.'
    return
  }

  const interval =
    frequency.value === 'monthly' ? 'monatliche' : 'einmalige'

  messageType.value = 'success'
  donationMessage.value =
    `Demo: Deine ${interval} Spendenabsicht über ${formatDonationAmount(donationAmount.value)} wurde vorgemerkt. Es wurde keine Zahlung ausgelöst.`
}
</script>

<template>
  <div class="donation-page -mx-page-gutter">

    <!-- HERO BEREICH MIT WALDHINTERGRUND -->
    <section class="donation-hero px-page-gutter py-16 sm:py-24">
      <div class="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1.2fr_0.8fr]">

        <div class="max-w-2xl">
          <div class="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium text-white">
            <span>🌱</span>
            Gemeinsam Zukunft pflanzen
          </div>

          <h1 class="text-4xl font-bold leading-tight text-white sm:text-6xl">
            Deine Spende.
            <span class="text-green-200">Unsere Zukunft.</span>
          </h1>

          <p class="mt-6 max-w-xl text-lg leading-8 text-green-50">
            Jeder Beitrag hilft uns, neue Bäume zu pflanzen,
            bestehende Projekte zu unterstützen und unsere
            Region grüner zu gestalten.
          </p>

          <a
            href="#spenden"
            class="mt-9 inline-flex min-h-12 items-center justify-center rounded-lg bg-white px-7 py-3 font-semibold text-green-900 shadow-lg transition duration-200 hover:-translate-y-1 hover:bg-green-100"
          >
            Jetzt Geld spenden
            <span class="ml-2">→</span>
          </a>
        </div>

        <div class="hero-card rounded-2xl border border-white/20 bg-white/10 p-8 text-white shadow-xl backdrop-blur-sm">
          <div class="text-5xl">🌳</div>

          <p class="mt-6 text-sm font-semibold uppercase tracking-widest text-green-200">
            Gemeinsam etwas bewegen
          </p>

          <h2 class="mt-3 text-3xl font-bold leading-snug">
            Kleine Beiträge.
            Große Wirkung.
          </h2>

          <p class="mt-4 leading-7 text-green-50">
            Mit deiner Unterstützung können wir unsere
            Pflanzprojekte langfristig planen, umsetzen
            und pflegen.
          </p>

          <div class="mt-7 border-t border-white/20 pt-5">
            <p class="text-sm text-green-200">
              Jeder Beitrag zählt.
            </p>
            <p class="mt-1 text-xl font-semibold">
              Für eine grünere Zukunft.
            </p>
          </div>
        </div>

      </div>
    </section>

    <!-- INFORMATIONEN -->
    <section class="mx-auto max-w-6xl px-page-gutter py-16 sm:py-20">

      <div class="mx-auto max-w-2xl text-center">
        <p class="text-sm font-bold uppercase tracking-widest text-brand-foreground">
          Warum deine Unterstützung wichtig ist
        </p>

        <h2 class="mt-3 text-3xl font-bold text-heading sm:text-4xl">
          Gemeinsam Wurzeln schlagen.
        </h2>

        <p class="mt-5 leading-7 text-secondary">
          Hinter jedem Baum steckt mehr als nur eine Pflanzung.
          Deine Unterstützung hilft dabei, nachhaltige Projekte
          entstehen zu lassen und langfristig zu erhalten.
        </p>
      </div>

      <div class="mt-12 grid gap-6 md:grid-cols-3">

        <div class="info-card rounded-xl border border-gray-200 bg-raised p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-700">
          <div class="icon-circle">📍</div>
          <h3 class="mt-5 text-xl font-bold text-heading">
            Planung
          </h3>
          <p class="mt-3 leading-7 text-secondary">
            Geeignete Standorte finden und passende
            Baumarten für unsere Region auswählen.
          </p>
        </div>

        <div class="info-card rounded-xl border border-gray-200 bg-raised p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-700">
          <div class="icon-circle">🌱</div>
          <h3 class="mt-5 text-xl font-bold text-heading">
            Pflanzung
          </h3>
          <p class="mt-3 leading-7 text-secondary">
            Neue Bäume pflanzen und gemeinsam
            Lebensräume für die Zukunft schaffen.
          </p>
        </div>

        <div class="info-card rounded-xl border border-gray-200 bg-raised p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-700">
          <div class="icon-circle">💚</div>
          <h3 class="mt-5 text-xl font-bold text-heading">
            Pflege
          </h3>
          <p class="mt-3 leading-7 text-secondary">
            Junge Bäume begleiten und dafür sorgen,
            dass sie langfristig wachsen können.
          </p>
        </div>

      </div>
    </section>

    <!-- SPENDENBEREICH -->
    <section
      id="spenden"
      class="donation-section px-page-gutter py-16 sm:py-20"
    >
      <div class="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[0.9fr_1.1fr]">

        <!-- LINKER TEXT -->
        <div class="lg:sticky lg:top-24">
          <p class="text-sm font-bold uppercase tracking-widest text-brand-foreground">
            Deine Unterstützung
          </p>

          <h2 class="mt-4 text-3xl font-bold leading-tight text-heading sm:text-4xl">
            Jeder Euro lässt unsere Zukunft wachsen.
          </h2>

          <p class="mt-5 leading-8 text-secondary">
            Entscheide selbst, wie viel du beitragen möchtest.
            Ob kleiner Betrag oder regelmäßige Unterstützung:
            Jede Spende ist ein wertvoller Beitrag.
          </p>

          <div class="mt-8 space-y-5">

            <div class="flex items-start gap-4">
              <div class="check-icon">✓</div>
              <div>
                <h3 class="font-semibold text-heading">
                  Du entscheidest
                </h3>
                <p class="mt-1 text-sm leading-6 text-secondary">
                  Wähle deinen eigenen Spendenbetrag.
                </p>
              </div>
            </div>

            <div class="flex items-start gap-4">
              <div class="check-icon">✓</div>
              <div>
                <h3 class="font-semibold text-heading">
                  Einmalig oder monatlich
                </h3>
                <p class="mt-1 text-sm leading-6 text-secondary">
                  Unterstütze unsere Arbeit so, wie es für dich passt.
                </p>
              </div>
            </div>

            <div class="flex items-start gap-4">
              <div class="check-icon">✓</div>
              <div>
                <h3 class="font-semibold text-heading">
                  Für eine grünere Zukunft
                </h3>
                <p class="mt-1 text-sm leading-6 text-secondary">
                  Unterstütze unsere regionalen Pflanzprojekte.
                </p>
              </div>
            </div>

          </div>
        </div>

        <!-- SPENDENFORMULAR -->
        <form
          class="donation-form rounded-2xl border border-gray-200 bg-raised p-6 shadow-xl sm:p-9 dark:border-gray-700"
          @submit.prevent="submitDonation"
        >

          <div>
            <h3 class="text-2xl font-bold text-heading">
              Deine Spende
            </h3>
            <p class="mt-2 text-sm text-secondary">
              Wähle deinen gewünschten Beitrag.
            </p>
          </div>

          <!-- HÄUFIGKEIT -->
          <fieldset class="mt-8">
            <legend class="text-sm font-semibold text-heading">
              Wie möchtest du spenden?
            </legend>

            <div class="mt-4 grid grid-cols-2 gap-3">

              <button
                type="button"
                :aria-pressed="frequency === 'once'"
                @click="selectFrequency('once')"
                :class="frequency === 'once'
                  ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm dark:bg-brand-900/20 dark:text-brand-300'
                  : 'border-gray-300 bg-page-surface text-heading hover:border-brand-500 dark:border-gray-600'"
                class="rounded-xl border-2 px-4 py-4 font-semibold transition duration-200"
              >
                Einmalig
              </button>

              <button
                type="button"
                :aria-pressed="frequency === 'monthly'"
                @click="selectFrequency('monthly')"
                :class="frequency === 'monthly'
                  ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm dark:bg-brand-900/20 dark:text-brand-300'
                  : 'border-gray-300 bg-page-surface text-heading hover:border-brand-500 dark:border-gray-600'"
                class="rounded-xl border-2 px-4 py-4 font-semibold transition duration-200"
              >
                Monatlich
              </button>

            </div>
          </fieldset>

          <!-- BETRÄGE -->
          <fieldset class="mt-8">
            <legend class="text-sm font-semibold text-heading">
              Spendenbetrag auswählen
            </legend>

            <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">

              <button
                v-for="amount in donationAmounts"
                :key="amount"
                type="button"
                :aria-pressed="selectedAmount === amount"
                @click="selectAmount(amount)"
                :class="selectedAmount === amount
                  ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm dark:bg-brand-900/20 dark:text-brand-300'
                  : 'border-gray-300 bg-page-surface text-heading hover:border-brand-500 hover:bg-brand-50 dark:border-gray-600 dark:hover:bg-brand-900/20'"
                class="amount-button rounded-xl border-2 px-3 py-5 text-lg font-bold transition duration-200"
              >
                {{ formatDonationAmount(amount) }}
              </button>

            </div>
          </fieldset>

          <!-- EIGENER BETRAG -->
          <div class="mt-8">

            <label
              for="donation-amount"
              class="text-sm font-semibold text-heading"
            >
              Oder eigenen Betrag eingeben
            </label>

            <div class="relative mt-3">
              <input
                id="donation-amount"
                v-model.number="donationAmount"
                type="number"
                min="5"
                max="1000"
                step="1"
                required
                class="block w-full rounded-xl border border-field-border bg-page-surface px-5 py-4 pr-16 text-lg font-semibold text-heading outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:focus:ring-brand-900"
                aria-describedby="donation-limit"
                @input="donationMessage = ''"
              />

              <span class="pointer-events-none absolute inset-y-0 right-5 flex items-center font-semibold text-muted">
                EUR
              </span>
            </div>

            <p
              id="donation-limit"
              class="mt-3 text-xs leading-5 text-muted"
            >
              Mindestbetrag: 5 EUR · Höchstbetrag: 1.000 EUR
            </p>

          </div>

          <!-- ABSENDEN -->
          <button
            type="submit"
            class="mt-8 flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-4 font-bold text-white shadow-lg transition duration-200 hover:-translate-y-1 hover:bg-brand-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-brand-200 dark:focus:ring-brand-900"
          >
            Jetzt Beitrag vormerken
            <span class="text-xl">→</span>
          </button>

          <!-- SICHERHEITSHINWEIS -->
          <div class="mt-5 flex items-start gap-3 rounded-xl bg-page-surface p-4">
            <span class="text-xl">🔒</span>
            <p class="text-xs leading-6 text-secondary">
              Deine Auswahl dient aktuell nur zur Demonstration.
              Es werden keine Zahlungsdaten abgefragt und keine
              Zahlung ausgelöst.
            </p>
          </div>

          <!-- RÜCKMELDUNG -->
          <div
            v-if="donationMessage"
            :class="messageType === 'error'
              ? 'border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200'
              : 'border-brand-300 bg-brand-50 text-brand-900 dark:border-brand-700 dark:bg-brand-900/20 dark:text-brand-100'"
            class="mt-5 rounded-xl border p-4 text-sm leading-6"
            role="status"
            aria-live="polite"
          >
            {{ donationMessage }}
          </div>

        </form>

      </div>
    </section>

    <!-- ABSCHLUSS -->
    <section class="px-page-gutter py-16 text-center">
      <div class="mx-auto max-w-3xl">
        <div class="text-5xl">🌍</div>

        <h2 class="mt-5 text-3xl font-bold text-heading">
          Lass uns gemeinsam etwas verändern.
        </h2>

        <p class="mt-4 leading-7 text-secondary">
          Jeder Baum beginnt mit einer kleinen Wurzel.
          Jede Veränderung mit einem ersten Schritt.
          Danke, dass du Wurzelpartner unterstützt!
        </p>

        <a
          href="#spenden"
          class="mt-7 inline-flex items-center justify-center rounded-lg bg-brand-600 px-7 py-3 font-semibold text-white transition hover:bg-brand-700"
        >
          Jetzt unterstützen
        </a>
      </div>
    </section>

  </div>
</template>

<style scoped>
/* TITELBEREICH MIT WALDHINTERGRUND */
.donation-hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 1rem;

  background-image:
    linear-gradient(
      90deg,
      rgba(3, 25, 13, 0.88) 0%,
      rgba(3, 35, 18, 0.72) 48%,
      rgba(3, 25, 13, 0.40) 100%
    ),
    url('/wald-spenden.png');

  background-size: cover;
  background-position: center 55%;
  background-repeat: no-repeat;

  min-height: 480px;
}

/* INHALT ÜBER DEM HINTERGRUND */
.donation-hero > div {
  position: relative;
  z-index: 1;
}

/* RECHTE INFOKARTE */
.hero-card {
  background: rgba(8, 35, 20, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);

  animation: card-arrive 700ms ease-out both;
}

/* INFORMATIONSKARTEN */
.info-card {
  transition:
    transform 250ms ease,
    box-shadow 250ms ease;
}

.info-card:hover {
  transform: translateY(-5px);
}

/* KLEINE GRÜNE SYMBOLE */
.icon-circle {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 58px;
  height: 58px;

  border-radius: 16px;
  background: var(--color-brand-100, #dcfce7);

  font-size: 27px;
}

/* GRÜNE HÄKCHEN */
.check-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  width: 27px;
  height: 27px;

  border-radius: 50%;
  background: var(--color-brand-100, #dcfce7);
  color: var(--color-brand-700, #15803d);

  font-weight: bold;
}

/* SPENDENBUTTONS */
.amount-button {
  min-height: 65px;
  cursor: pointer;
  transition: all 200ms ease;
}

.amount-button:hover {
  transform: translateY(-2px);
}

/* ANIMATION */
@keyframes card-arrive {
  from {
    opacity: 0;
    transform: translateY(15px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* SMARTPHONE */
@media (max-width: 640px) {
  .donation-hero {
    background-position: 55% center;
    min-height: 520px;
  }
}

/* ANIMATIONEN BEI ENTSPRECHENDER SYSTEMEINSTELLUNG DEAKTIVIEREN */
@media (prefers-reduced-motion: reduce) {
  .hero-card,
  .info-card,
  .amount-button {
    animation: none;
    transition: none;
  }
}
</style>
