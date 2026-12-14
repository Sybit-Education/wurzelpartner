# Impact-First Plantings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Update PR #155 so both planting surfaces lead with accurate impact, show recent plantings as a people-first feed, link locations to the map, and protect public names.

**Architecture:** Keep the existing Vue views and NocoDB service. Add one shared display-name formatter and one paginated aggregate method; render the result in both views without changing the map route or data schema.

**Tech Stack:** Vue 3 Composition API, TypeScript, NocoDB service, Vitest, existing Tailwind/theme classes.

**Spec:** `docs/superpowers/specs/2026-12-14-impact-first-plantings-design.md`

## Global Constraints

- Use the existing semantic theme classes and responsive breakpoints documented in `docs/CSS-KLASSEN.md`.
- Never render a complete multi-part username in public planting UI, including `title` attributes.
- Multi-part names render as first token plus last-name initial; single-token usernames render as their first initial only.
- Impact values must come from NocoDB records, not mockup values or the capped latest-plantings list.
- Location actions link to the existing `/map` route; planting entries do not print coordinates.
- Preserve search, filters, and loading/error/empty states.
- Do not add dependencies or change the NocoDB schema.

---

### Task 1: Add privacy-safe public-name formatting

**Files:**
- Create: `src/utils/publicDisplayName.ts`
- Test: `src/utils/__tests__/publicDisplayName.spec.ts`

**Interfaces:**
- Produces `formatPublicUsername(username: string | null | undefined): string`.
- Empty input returns `Unbekannter Account`; a one-token value returns only its uppercase first character; a multi-token value returns the first token plus the uppercase first character of the final token and a period.

- [ ] **Step 1: Write the failing formatter tests**

```ts
import { describe, expect, it } from 'vitest'
import { formatPublicUsername } from '../publicDisplayName'

describe('formatPublicUsername', () => {
  it.each([
    { username: 'Mara Weber', expected: 'Mara W.' },
    { username: '  Anna Maria Beispiel  ', expected: 'Anna B.' },
    { username: 'Mara', expected: 'M' },
    { username: '', expected: 'Unbekannter Account' },
    { username: undefined, expected: 'Unbekannter Account' },
  ])('formats $username as $expected', ({ username, expected }) => {
    expect(formatPublicUsername(username)).toBe(expected)
  })
})
```

- [ ] **Step 2: Run the focused test and confirm it fails**

Run: `npm test -- src/utils/__tests__/publicDisplayName.spec.ts`

Expected: FAIL because `publicDisplayName.ts` does not exist.

- [ ] **Step 3: Implement the formatter**

```ts
export function formatPublicUsername(username: string | null | undefined): string {
  const parts = username?.trim().split(/\s+/).filter(Boolean) ?? []
  if (parts.length === 0) return 'Unbekannter Account'

  const firstName = parts[0]
  if (parts.length === 1) {
    return Array.from(firstName)[0]?.toLocaleUpperCase('de-DE') ?? ''
  }

  const lastNameInitial = Array.from(parts[parts.length - 1])[0]?.toLocaleUpperCase('de-DE')
  return lastNameInitial ? `${firstName} ${lastNameInitial}.` : 'Unbekannter Account'
}
```

- [ ] **Step 4: Run the focused test and confirm it passes**

Run: `npm test -- src/utils/__tests__/publicDisplayName.spec.ts`

Expected: PASS for multi-part names with surname initial punctuation, one-part names with only the first letter, whitespace-padded values, and empty input.

- [ ] **Step 5: Commit the formatter and tests**

Run from `.tmp-pr155`:

```bash
git add src/utils/publicDisplayName.ts src/utils/__tests__/publicDisplayName.spec.ts
git commit -m "feat: format public planting names" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

### Task 2: Add accurate planting impact data and request locations

**Files:**
- Modify: `src/services/treePlantingService.ts`
- Create: `src/services/__tests__/treePlantingService.spec.ts`

**Interfaces:**
- Produces `getPlantingImpact(): Promise<{ totalTrees: number; totalPlantings: number }>` on `TreePlantingService`.
- `getLatestPlantings` also requests the linked `Location` field so the views can render map links.

- [ ] **Step 1: Write a failing paginated-summary test**

Create `src/services/__tests__/treePlantingService.spec.ts` with a typed fake `NocoDBService`. Mock two pages and verify the aggregate and the `Location` field:

```ts
import { describe, expect, it, vi } from 'vitest'
import { NocoDBService } from '../nocodbService'
import { TreePlantingService } from '../treePlantingService'

describe('TreePlantingService', () => {
  it('sums amounts across all pages and includes linked locations', async () => {
    const getRecords = vi
      .fn()
      .mockResolvedValueOnce({
        list: [{ amount: 3 }, { amount: 4 }],
        pageInfo: { totalRows: 3, page: 1, pageSize: 2, isFirstPage: true, isLastPage: false },
      })
      .mockResolvedValueOnce({
        list: [{ amount: 5 }],
        pageInfo: { totalRows: 3, page: 2, pageSize: 1, isFirstPage: false, isLastPage: true },
      })
      .mockResolvedValueOnce({
        list: [],
        pageInfo: { totalRows: 3, page: 1, pageSize: 5, isFirstPage: true, isLastPage: true },
      })
    const nocoDB = { registerTable: vi.fn(), getRecords } as unknown as NocoDBService
    const service = new TreePlantingService(nocoDB)

    await expect(service.getPlantingImpact()).resolves.toEqual({
      totalTrees: 12,
      totalPlantings: 3,
    })
    expect(getRecords).toHaveBeenNthCalledWith(2, 'Planted_Trees', {
      fields: 'Amount',
      limit: 100,
      offset: 2,
    })
    await service.getLatestPlantings(5)
    expect(getRecords.mock.calls[2]?.[1].fields).toContain('Location')
  })
})
```

- [ ] **Step 2: Run the focused service test and confirm it fails**

Run: `npm test -- src/services/__tests__/treePlantingService.spec.ts`

Expected: FAIL because `getPlantingImpact` does not exist.

- [ ] **Step 3: Implement paginated aggregation and include Location**

Request only `Amount` for the summary, using `limit: 100` and increasing `offset` by the returned list length. Sum numeric amounts, take `totalPlantings` from `pageInfo.totalRows`, and stop on `isLastPage` or an empty page. Add `Location` to the fields requested by `getLatestPlantings`.

```ts
async getPlantingImpact(): Promise<{ totalTrees: number; totalPlantings: number }> {
  const limit = 100
  let offset = 0
  let totalTrees = 0
  let totalPlantings = 0

  while (true) {
    const response = await this.nocoDBService.getRecords<Pick<PlantedTree, 'amount'>>(
      this.tableName,
      { fields: 'Amount', limit, offset },
    )
    totalPlantings = response.pageInfo.totalRows
    totalTrees += response.list.reduce((sum, planting) => sum + (Number(planting.amount) || 0), 0)
    if (response.pageInfo.isLastPage || response.list.length === 0) break
    offset += response.list.length
  }

  return { totalTrees, totalPlantings }
}
```

- [ ] **Step 4: Verify both pagination and Location request**

Run: `npm test -- src/services/__tests__/treePlantingService.spec.ts`

Expected: PASS; the test also asserts `getLatestPlantings` requests `Location`.

- [ ] **Step 5: Commit the service and tests**

```bash
git add src/services/treePlantingService.ts src/services/__tests__/treePlantingService.spec.ts
git commit -m "feat: calculate planting impact from NocoDB" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

### Task 3: Put impact and a linked activity feed on the homepage

**Files:**
- Modify: `src/views/HomeView.vue`
- Create: `src/views/__tests__/HomeView.spec.ts`

**Interfaces:**
- Consumes `getPlantingImpact` and `getLatestPlantings(5)` from Task 2.
- Consumes `formatPublicUsername` from Task 1.

- [ ] **Step 1: Add focused homepage tests**

In `HomeView.spec.ts`, use the repository's `createApp`/memory-router pattern, mock `TreePlantingService`, and stub the unrelated partner, sponsor, and tree-preview components. With `getPlantingImpact` resolving to `{ totalTrees: 12, totalPlantings: 1 }` and one planting for `Mara Weber` at `Seepark`, assert the impact section shows `12`, the public text shows `Mara W.` but neither text nor a `title` attribute contains `Mara Weber`, no coordinate is printed, a link has `href="/map"`, and the impact section precedes the stubbed tree-preview element.

```ts
// @vitest-environment jsdom

import { createApp, nextTick } from 'vue'
import { latLng } from 'leaflet'
import { createMemoryHistory, createRouter } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PlantedTree } from '@/models/planted_tree'
import HomeView from '../HomeView.vue'

const mocks = vi.hoisted(() => ({
  getLatestPlantings: vi.fn(),
  getPlantingImpact: vi.fn(),
}))
vi.mock('@/services/treePlantingService', () => ({
  TreePlantingService: class {
    getLatestPlantings = mocks.getLatestPlantings
    getPlantingImpact = mocks.getPlantingImpact
  },
}))
vi.mock('@/components/sponsor/SponsorMarquee.vue', () => ({
  default: { template: '<div></div>' },
}))
vi.mock('@/components/partner/PartnerMarquee.vue', () => ({
  default: { template: '<div></div>' },
}))
vi.mock('@/components/treeinfo/TreeInfoPreview.vue', () => ({
  default: { template: '<div data-tree-preview></div>' },
}))

const planting: PlantedTree = {
  id: 1,
  amount: 12,
  message: '',
  created_at: new Date('2026-01-01T12:00:00Z'),
  users: [{ id: 1, username: 'Mara Weber', email: '', password: '' }],
  treeInfo: { id: 1, name: 'Apfel', picture: [], klimaeignung: '' },
  location: { id: 1, name: 'Seepark', geoLocation: '', latLang: latLng(47.7, 8.9) },
}

describe('HomeView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getLatestPlantings.mockResolvedValue([planting])
    mocks.getPlantingImpact.mockResolvedValue({ totalTrees: 12, totalPlantings: 1 })
  })

  it('shows accurate impact, abbreviated names, and a map link before tree preview', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component: HomeView },
        { path: '/plantings', name: 'plantings', component: HomeView },
        { path: '/map', name: 'map', component: HomeView },
      ],
    })
    await router.push('/')
    await router.isReady()
    const root = document.createElement('div')
    const app = createApp(HomeView)
    app.use(router)
    app.mount(root)
    await Promise.resolve()
    await nextTick()

    const impact = root.querySelector('[aria-labelledby="planting-impact-heading"]')
    const preview = root.querySelector('[data-tree-preview]')
    expect(impact?.textContent).toContain('12')
    expect(root.textContent).toContain('Mara W.')
    expect(root.textContent).not.toContain('Mara Weber')
    expect(
      [...root.querySelectorAll('[title]')]
        .map((element) => element.getAttribute('title'))
        .join(' '),
    ).not.toContain('Mara Weber')
    expect(root.textContent).not.toContain('47.7')
    expect(root.querySelector('a[href="/map"]')).not.toBeNull()
    expect(
      Boolean(impact && preview && (impact.compareDocumentPosition(preview) & Node.DOCUMENT_POSITION_FOLLOWING)),
    ).toBe(true)
    app.unmount()
  })
})
```

- [ ] **Step 2: Run the homepage test and confirm the new assertions fail**

Run: `npm test -- src/views/__tests__/HomeView.spec.ts`

Expected: FAIL because the current homepage does not show aggregate impact or map links and renders full usernames.

- [ ] **Step 3: Reorder and restyle the homepage planting section**

Before editing, reread `docs/CSS-KLASSEN.md` and compare the current view with the approved desktop/mobile mockups. Place the impact summary and newest-five feed immediately after the home introduction, before `TreeInfoPreview`. Give the impact section `aria-labelledby="planting-impact-heading"` and its heading that ID. Use the real summary service, render recent plantings as chronological rows rather than ranked cards, abbreviate each username through the shared helper, and link a known location to `{ name: 'map' }`. Keep map links and the all-plantings action visible during loading; expose summary errors without suppressing a successfully loaded feed.

- [ ] **Step 4: Run the homepage test and confirm it passes**

Run: `npm test -- src/views/__tests__/HomeView.spec.ts`

Expected: PASS for the real summary values, abbreviated names, and map navigation.

- [ ] **Step 5: Commit the homepage**

```bash
git add src/views/HomeView.vue src/views/__tests__/HomeView.spec.ts
git commit -m "feat: lead homepage with planting impact" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

### Task 4: Redesign the planting overview as an impact-first list

**Files:**
- Modify: `src/views/PlantingsView.vue`
- Create: `src/views/__tests__/PlantingsView.spec.ts`

**Interfaces:**
- Consumes the impact summary and Location-bearing latest records from Task 2.
- Consumes `formatPublicUsername` from Task 1.

- [ ] **Step 1: Add focused overview tests**

Mock `getLatestPlantings` and `getPlantingImpact` as in Task 3, then mount `PlantingsView` with routes `/plantings` and `/map`. Use two records (`Mara Weber`/`Apfel` and `Leonie König`/`Birke`). Assert the impact summary uses `{ totalTrees: 12, totalPlantings: 2 }`, `Mara W.` appears but `Mara Weber` does not appear in text or any `title` attribute, a map link has `href="/map"`, and no coordinate is printed. Set `#planting-search` to `Birke`, dispatch a bubbling `input` event, await `nextTick()`, and assert only the Birke entry remains. Keep filtering on the underlying username/tree/message/location data, but render usernames only through the privacy formatter.

```ts
// @vitest-environment jsdom

import { createApp, nextTick } from 'vue'
import { latLng } from 'leaflet'
import { createMemoryHistory, createRouter } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PlantedTree } from '@/models/planted_tree'
import PlantingsView from '../PlantingsView.vue'

const mocks = vi.hoisted(() => ({
  getLatestPlantings: vi.fn(),
  getPlantingImpact: vi.fn(),
}))
vi.mock('@/services/treePlantingService', () => ({
  TreePlantingService: class {
    getLatestPlantings = mocks.getLatestPlantings
    getPlantingImpact = mocks.getPlantingImpact
  },
}))

function makePlanting(id: number, username: string, treeName: string, amount: number): PlantedTree {
  return {
    id,
    amount,
    message: '',
    created_at: new Date('2026-01-01T12:00:00Z'),
    users: [{ id, username, email: '', password: '' }],
    treeInfo: { id, name: treeName, picture: [], klimaeignung: '' },
    location: { id, name: 'Seepark', geoLocation: '', latLang: latLng(47.7, 8.9) },
  }
}

async function mountPlantingsView() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/plantings', name: 'plantings', component: PlantingsView },
      { path: '/map', name: 'map', component: PlantingsView },
    ],
  })
  await router.push('/plantings')
  await router.isReady()
  const root = document.createElement('div')
  const app = createApp(PlantingsView)
  app.use(router)
  app.mount(root)
  await Promise.resolve()
  await nextTick()
  return { app, root }
}

const firstPlanting = makePlanting(1, 'Mara Weber', 'Apfel', 3)
const secondPlanting = makePlanting(2, 'Leonie König', 'Birke', 9)

describe('PlantingsView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getLatestPlantings.mockResolvedValue([firstPlanting, secondPlanting])
    mocks.getPlantingImpact.mockResolvedValue({ totalTrees: 12, totalPlantings: 2 })
  })

  it('shows real impact, protects names, links the map, and keeps search working', async () => {
    const { app, root } = await mountPlantingsView()
    const impact = root.querySelector('[aria-labelledby="planting-impact-heading"]')
    expect(impact?.textContent).toContain('12')
    expect(impact?.textContent).toContain('2')
    expect(root.textContent).toContain('Mara W.')
    expect(root.textContent).not.toContain('Mara Weber')
    expect(
      [...root.querySelectorAll('[title]')]
        .map((element) => element.getAttribute('title'))
        .join(' '),
    ).not.toContain('Mara Weber')
    expect(root.querySelector('a[href="/map"]')).not.toBeNull()
    expect(root.textContent).not.toContain('47.7')

    const search = root.querySelector<HTMLInputElement>('#planting-search')
    expect(search).not.toBeNull()
    search!.value = 'Birke'
    search!.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    expect(root.textContent).toContain('Leonie K.')
    expect(root.textContent).not.toContain('Mara W.')
    app.unmount()
  })
})
```

- [ ] **Step 2: Run the overview test and confirm the new assertions fail**

Run: `npm test -- src/views/__tests__/PlantingsView.spec.ts`

Expected: FAIL because the view currently shows capped-list totals, ranked cards, raw usernames, and plain location text.

- [ ] **Step 3: Implement the impact summary and chronological planting rows**

Before editing, reread `docs/CSS-KLASSEN.md` and compare the current view with the approved desktop/mobile mockups. Replace the static “Aktiv” summary with service-backed total trees and total planting entries. Give the impact section `aria-labelledby="planting-impact-heading"` and its heading that ID. Keep search and filters above the list, retain loading/error/empty states, and render entries chronologically as rows with the abbreviated name, date, amount, available tree information, message, and location link to `{ name: 'map' }`. Do not show coordinates or unformatted usernames. Keep search matching the existing underlying username, tree, message, and location fields without rendering the unformatted username.

- [ ] **Step 4: Run the overview test and confirm it passes**

Run: `npm test -- src/views/__tests__/PlantingsView.spec.ts`

Expected: PASS for accurate totals, privacy-safe rendered names, map links, and search behavior.

- [ ] **Step 5: Commit the planting overview**

```bash
git add src/views/PlantingsView.vue src/views/__tests__/PlantingsView.spec.ts
git commit -m "feat: show impact-first planting overview" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

### Task 5: Verify the full change and update PR #155

**Files:**
- Verify: all files above and the approved design spec.

- [ ] **Step 1: Commit the approved design and implementation plan**

```bash
git add docs/superpowers/specs/2026-12-14-impact-first-plantings-design.md docs/superpowers/plans/2026-12-14-impact-first-plantings.md
git commit -m "docs: record impact-first planting design" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

- [ ] **Step 2: Run the complete test suite and production build**

Run from `.tmp-pr155`:

```bash
npm test && npm run build
```

Expected: both commands pass.

- [ ] **Step 3: Review the final diff and confirm no mockup data or raw public names remain**

Run:

```bash
git fetch origin main
git diff origin/main...HEAD --check
git status --short
```

Expected: no whitespace errors, only the approved design, plan, implementation, and tests are changed.

- [ ] **Step 4: Push the implementation commits to the existing PR head**

Confirm the PR head has not advanced beyond the implementation base before pushing:

```bash
git fetch origin Neuste-Pflanzungen-neu
git merge-base --is-ancestor origin/Neuste-Pflanzungen-neu HEAD
git push origin HEAD:refs/heads/Neuste-Pflanzungen-neu
```

If the ancestry check fails, stop and integrate the updated PR head before pushing; do not force-push. Expected: PR #155 points to the pushed commit; do not edit the PR description.
