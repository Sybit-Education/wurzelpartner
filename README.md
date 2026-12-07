# Wurzelpartner

Eine Vue-Anwendung rund um Baumarten, Pflanzungen und regionale Partner.
Wir verwenden Vue 3 mit Composition API, TypeScript und Vite.

## Lokal starten

Voraussetzungen: Node.js 22 (Projektvorgabe in [.nvmrc](.nvmrc)), npm und VS Code
mit der Erweiterung **Vue (Official)**.
Alle Befehle werden im Projektordner `wurzelpartner` ausgeführt.

```sh
npm ci
cp .env.local.example .env.local
npm run dev
```

Die Lehrkraft stellt die Middleware-URL (`VITE_MIDDLEWARE_API_URL`) bereit.
Für die noch nicht migrierten Login- und Schreibfunktionen werden außerdem
`VITE_NOCODB_API_URL` und `VITE_NOCODB_API_KEY` benötigt.
Diese gehören in `.env.local` im Projektordner, nicht in `src`.
Nach einer Änderung der Konfiguration muss der Entwicklungsserver neu gestartet werden.
Die Browser-Adresse steht im Terminal, normalerweise `http://localhost:5173`.
Ohne erreichbares Backend kann die Oberfläche starten, aber keine Baumdaten laden.

**Wichtig:** Werte mit dem Präfix `VITE_` sind im Browser sichtbar. Keine administrativen
API-Schlüssel oder echten Geheimnisse verwenden und lokale Konfiguration nicht committen.
Der vorhandene Login ist kein geprüfter Sicherheitsbaustein für den Produktionseinsatz.

## Middleware Einrichten

Öffentliche Baumarten, Standorte und Partner/Sponsoren werden über den eigenen
[MiddlewareService](src/services/middlewareService.ts) geladen. Er sendet weder
NocoDB-Key noch die simulierten Browser-JWTs. Listen werden in Seiten mit maximal
50 Einträgen geladen; größere Anfragen (etwa 100 Standorte für die Karte) werden
zusammengesetzt. Ohne Limit werden alle Seiten geladen.

In `.env.local` steht die Origin der Middleware, **ohne** `/api`:

```dotenv
VITE_MIDDLEWARE_API_URL=http://localhost:3000
```

Im separaten Repository `nocodb-middleware` stehen die NocoDB-Zugangsdaten nur
serverseitig. Beispiel für die `.env` der Middleware:

```dotenv
NOCODB_API_URL=http://localhost:8080
NOCODB_API_TOKEN=DEIN_SERVERSEITIGER_TOKEN
NOCODB_BASE_ID=DEINE_BASE_ID
JWT_SECRET=DEIN_STARKES_ZUFAELLIGES_GEHEIMNIS
AUTH_PROVIDER=local
CORS_ORIGINS=http://localhost:5173
```

Die Middleware ist anwendungsunabhängig: Ressourcen, Feldmappings und Filter werden
in den geschützten NocoDB-Tabellen `api_resources`, `api_resource_fields` und
`api_resource_filters` gepflegt. Zusätzlich braucht die Rolle `anonymous` explizite
Leserechte in `table_permissions` auf die jeweiligen logischen Tabellen.
Beim Start werden keine Daten automatisch veröffentlicht. Die alten
`WURZELPARTNER_*`-Variablen werden nicht mehr ausgewertet.

Die [Einrichtungsanleitung](docs/MIDDLEWARE-EINRICHTUNG.md) beschreibt die vollständigen
Mappings für `tree-info`, `locations` und `partner-sponsors`, Rechte, Start und
Deployment. Weitere Ressourcen benötigen ausschließlich Konfigurationsdaten,
keine Änderung des Middleware-Codes.

Nur aktivieren, wenn die freigegebenen Felder einschließlich Bilder/Logos öffentlich
sein dürfen. Unbekannte oder deaktivierte Ressourcen liefern 404, fehlende Leserechte
403 und ungültige Konfiguration 503. Die globale Rate-Begrenzung gilt weiterhin.
Erfolgreiche Antworten werden serverseitig 60 Sekunden gecacht; Leserechte werden
auch vor Cache-Treffern frisch geprüft. HTTP-Antworten tragen `Cache-Control: no-store`.

Die Middleware benötigt Node.js >=24.9.0. Dort `npm ci` und `npm run start:dev`
ausführen, danach hier `npm run dev`. Falls Vite einen anderen Port auswählt,
`CORS_ORIGINS` auf diese tatsächliche Origin setzen und die Middleware neu starten.

Listen müssen `{ data, meta: { page, take, total } }` mit numerischen Seitendaten
liefern. Fehlende/ungültige Angaben oder eine nicht zur Anfrage passende Seite
werden als Fehler gemeldet, nicht als leere oder doppelte Ergebnisliste.

```sh
curl 'http://localhost:3000/api/public/tree-info?page=1&take=25'
curl 'http://localhost:3000/api/public/partner-sponsors?type=Partner&page=1&take=25'
```

Diese Routen benötigen den Middleware-Stand mit der generischen Ressourcenverwaltung.
Das am 30.11.2026 geprüfte Release `nocodb-middleware-v0.8.1` enthält sie noch nicht.
Für Produktion ist erst ein Release mit diesen Änderungen geeignet; siehe
[Release-Hinweise zur Einrichtung](docs/MIDDLEWARE-EINRICHTUNG.md#hinweise-zu-docker).
Es wird kein NestJS-Serverpaket in das Browser-Bundle eingebaut.

**Grenze dieser Phase:** Anmeldung, Registrierung, Profil und Schreiboperationen
bleiben direkt an NocoDB angebunden. Auch die derzeit ungenutzte Hilfsmethode
`getLocationsByTreeId` bleibt mangels öffentlichem Baumfilter beim bisherigen
Zugriff. Der Browser-NocoDB-Key ist deshalb noch nicht vollständig entfernt;
der simulierte Login kann keine geschützten Middleware-Endpunkte authentifizieren.

## Hier anfangen

Für die ersten Aufgaben reicht dieser Weg durch die Anwendung:

1. [src/views/TreeOverviewView.vue](src/views/TreeOverviewView.vue): Überschrift und Aufbau einer Seite.
2. [src/components/treeinfo/TreeInfoList.vue](src/components/treeinfo/TreeInfoList.vue): Liste,
   Ladeanzeige, Fehler und Seitennavigation.
3. [src/components/treeinfo/TreeInfoListItem.vue](src/components/treeinfo/TreeInfoListItem.vue):
   Darstellung eines einzelnen Baums. Die Daten kommen über die Prop `tree`.
4. [src/composables/useTreeList.ts](src/composables/useTreeList.ts): Daten laden und Seiten wechseln.
5. [src/models/treeInfo.ts](src/models/treeInfo.ts): Welche Eigenschaften hat ein Baum?

Eine Vue-Datei besteht aus `<script setup lang="ts">` für die Logik, `<template>` für
die Darstellung und bei Bedarf `<style scoped>` für lokale CSS-Regeln.
Vorhandene CSS-Klassen verwenden überwiegend Tailwind; die Karten stammen aus Flowbite Vue.

## Datenfluss verstehen

```text
TreeOverviewView / HomeView
  -> TreeInfoList             zeigt den aktuellen Zustand an
    -> useTreeList           lädt Daten und verwaltet die Seite
      -> TreeInfoService    kennt die fachlichen Datenzugriffe
            -> MiddlewareService   bündelt Seiten und übersetzt das Antwortformat
               -> MiddlewareClient   sendet öffentliche HTTP-Anfragen
                  -> NocoDB-Middleware   liest serverseitig aus NocoDB
    -> TreeInfoListItem      zeigt einen Baum über die Prop "tree" an
```

`useTreeList()` ist eine normale Funktion, die Vue-Zustand und passende Aktionen bündelt.
Jede Listeninstanz erhält ihren eigenen Zustand. Zum Anzeigen eines weiteren Baumfelds
muss man die technischen Services nicht verändern.

- `ref(...)`: ein veränderlicher Wert. Im Script benutzt man `.value`, im Template nicht.
- `computed(...)`: ein berechneter Wert, zum Beispiel die Seitenzahl. Nicht zusätzlich speichern.
- `onMounted(...)`: startet das erste Laden, sobald die Komponente eingebunden ist.
- `v-for`: wiederholt eine Darstellung für die Einträge einer Liste.
- `v-if` / `v-else-if`: zeigen je nach Zustand unterschiedliche Inhalte.
- `:tree="tree"`: gibt Daten als Prop an die Kindkomponente weiter.
- `@click="goToPage(...)"`: ruft beim Klicken eine Aktion auf.

## Erste Übung

1. Ändere die Überschrift in [src/views/TreeOverviewView.vue](src/views/TreeOverviewView.vue)
   und öffne `/trees` im Browser.
2. Ergänze in [src/components/treeinfo/TreeInfoListItem.vue](src/components/treeinfo/TreeInfoListItem.vue)
   unter dem Baumnamen `<p>Baum-ID: {{ tree.id }}</p>`.
3. Erkläre, warum dafür keine Änderung am Datenzugriff nötig ist.
4. Führe `npm test` und `npm run type-check` aus.

## Wo ändere ich was?

| Aufgabe                             | Ort                                                                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Neue Seite verknüpfen               | [src/router/index.ts](src/router/index.ts)                                                                                |
| Inhalt einer Seite ändern           | [src/views](src/views)                                                                                                    |
| Eine Baumkarte gestalten            | [src/components/treeinfo/TreeInfoListItem.vue](src/components/treeinfo/TreeInfoListItem.vue)                              |
| Anzahl der Bäume pro Seite ändern   | `PAGE_SIZE` in [src/composables/useTreeList.ts](src/composables/useTreeList.ts)                                           |
| Öffentliche Baumarten konfigurieren | Ressourcen, Feldmappings und Leserechte in NocoDB, mit der Lehrkraft; siehe [Einrichtung](docs/MIDDLEWARE-EINRICHTUNG.md) |
| Globale Farben und Theme verstehen  | [docs/THEMING.md](docs/THEMING.md)                                                                                        |

## Änderungen prüfen

```sh
npm test               # Tests einmal ausführen, ohne echtes Backend
npm run test:watch     # Tests bei Änderungen erneut ausführen
npm run type-check     # TypeScript und Vue-Templates prüfen, einschließlich Tests
npm run build          # Typprüfung und Produktionsbuild
```

Die [Tests der Baumliste](src/components/treeinfo/__tests__/TreeInfoList.spec.ts) zeigen Beispiele
für Laden, leere Ergebnisse, Fehler und Blättern. Nur der Datenabruf wird ersetzt;
die Listenkomponente und ihre Baumkarten werden tatsächlich gerendert.
`npm run lint` und `npm run format` verändern Dateien automatisch und sollten bewusst benutzt werden.

Die [Codeanalyse](docs/CODEANALYSE.md) hält die Entscheidungen dieses Refactorings und offene Themen fest.
