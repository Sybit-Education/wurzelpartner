<template>
  <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto] lg:gap-16">
    <div>
      <p class="mb-2! font-semibold text-heading">Wurzelpartner</p>
      <p class="mb-0! text-sm text-secondary">
        &copy; 2026 Wurzelpartner made with ♥️ by BSZ Radolfzell. All rights reserved.
      </p>
    </div>
    <nav aria-label="Informationen">
      <h2 class="footer-heading">Informationen</h2>
      <ul class="mt-3 space-y-2">
        <li><RouterLink to="/about" class="text-brand-foreground!">Über uns</RouterLink></li>
        <li><RouterLink to="/treecare" class="text-brand-foreground!">Baumpflege</RouterLink></li>
      </ul>
    </nav>
    <nav aria-label="Rechtliches">
      <h2 class="footer-heading">Rechtliches</h2>
      <ul class="mt-3 space-y-2">
        <li><RouterLink to="/privacy" class="text-brand-foreground!">Datenschutz</RouterLink></li>
        <li>
          <RouterLink to="/accesibility" class="text-brand-foreground!"
            >Barrierefreiheit</RouterLink
          >
        </li>
      </ul>
    </nav>
  </div>
</template>
