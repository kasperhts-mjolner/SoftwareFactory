# Spec: Units setting: km or miles for pace and distance

Issue: #2

## Problem
Runners outside the US see pace only in min/mile and distance in miles. They want min/km and km, and the numbers should match what their watch shows. One user suggested picking the unit from the phone's region.

## Proposed solution
Add a display-only **units preference** (`metric` or `imperial`). Runs are always stored in SI units (metres, seconds). Only the formatting layer converts.

- **Default is automatic.** On first launch the unit is derived from the browser locale (`navigator.language`). Only `en-US`, `en-LR` and `my-MM` (and bare `en` in the US) map to imperial. `en-GB` is left out on purpose, see Open questions. Everything else is metric. No geolocation is used, so there is no permission prompt and nothing leaves the device.
- **Manual override** is a Settings control. Once the user picks a unit, the choice wins over the locale and is persisted.
- This beats asking for a setting alone: most users get the right unit with no action. It also beats a pure auto-detect: some users, for example a Dane who trains in miles, need to override it.
- Pace is shown in min/km or min/mile and distance in km or mi, driven by the one setting. A separate pace-only option is not needed, because the issue shows no demand for pace and distance in different units.

## Scope
- In this slice:
  - Test tooling setup: add Vitest, React Testing Library, jsdom and Playwright. Add Zustand and React Router, which goals.md names as constraints.
  - Pure `units` module: conversion and formatting of distance and pace, locale-aware numbers, and locale-to-unit detection.
  - Zustand settings store with `unit` (`'auto' | 'metric' | 'imperial'`), persisted to localStorage.
  - A `/settings` route with a units control. It includes a live preview of a sample pace and distance.
  - `<Distance>` and `<Pace>` display components. Later run screens must use them, never format inline.
- Later slices (not specified here):
  - Wire the components into the run recording, run history and splits screens once those exist. The repo is currently the Vite scaffold, so none of those screens exist yet.
  - Units in progress charts, GPX/CSV export labels, and theme setting.
- Not doing:
  - Geolocation or IP based detection.
  - Separate pace and distance units, elevation in feet, or other unit systems.
  - Changing stored run data.

## UX
- **Settings page** (`/settings`), reachable from a visible "Settings" link in the app shell.
- Section "Units" with a radio group (a single tap target per option, at least 44px high):
  - "Automatic (kilometres)" or "Automatic (miles)". The label shows what auto currently resolves to.
  - "Kilometres (km, min/km)"
  - "Miles (mi, min/mi)"
- Below the group, a preview line: "Example: 5.00 km at 5:30 /km" or "Example: 3.11 mi at 8:51 /mi". It updates immediately and needs no save button.
- States:
  - Empty: not applicable.
  - Loading: the store reads localStorage synchronously, so there is no loading state.
  - Error: if localStorage is unavailable or full, the selection still applies for the session. A non-blocking note reads "Your choice could not be saved on this device."
- Pace format is `m:ss` with a unit suffix, `/km` or `/mi`. Distance has 2 decimals and a unit suffix. Both use the locale's decimal separator, for example `5,00 km` in `da-DK`. Pace uses `:` in every locale.

## Technical design
Files (new unless stated):
- `package.json` (change): add dev dependencies `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@playwright/test`. Add dependencies `zustand`, `react-router-dom`. Add scripts `test` (`vitest run`) and `test:e2e` (`playwright test`).
- `vite.config.ts` (change): add the Vitest `test` block with `environment: 'jsdom'` and a setup file.
- `playwright.config.ts`: uses the Vite dev server as `webServer`, with Chromium and WebKit projects (mobile Safari and Chrome are the targets). One project uses a mobile viewport.
- `src/lib/units.ts`:
  - `type UnitSystem = 'metric' | 'imperial'`
  - `METERS_PER_KM = 1000`, `METERS_PER_MILE = 1609.344`
  - `detectUnitSystem(locale: string): UnitSystem`
  - `formatDistance(meters, system, locale): string`
  - `formatPace(secondsPerMeter or {meters, seconds}, system): string`. It rounds to whole seconds, carries 60 seconds into the next minute (so 5:59.6 becomes 6:00), and returns the placeholder `--:--` for a non-finite value, zero distance or zero time.
  - Use `Intl.NumberFormat` for distance. Pace is built by hand as `m:ss`.
- `src/state/settings.ts`: a Zustand store with the `persist` middleware, key `runtracker.settings.v1`, state `{ unit: 'auto' | UnitSystem }`. Selector `useUnitSystem()` resolves `auto` through `detectUnitSystem(navigator.language)`. A corrupt or unknown stored value falls back to `auto`. Storage errors are caught and surfaced as a `saveFailed` flag.
- `src/components/Distance.tsx` and `src/components/Pace.tsx`: take SI props (`meters`, or `meters` plus `seconds`) and render formatted text. They subscribe to the unit selector, so they re-render when the setting changes.
- `src/pages/SettingsPage.tsx`: the radio group and preview, with a native `<fieldset>`/`<legend>` and `<input type="radio">`.
- `src/App.tsx`, `src/main.tsx` (change): replace the scaffold with a `BrowserRouter` and an app shell (nav with a Settings link). Keep it minimal, since the run screens come in later slices.
- Data migration: none. No run data exists yet. The decision to store runs in SI units is recorded here so later slices follow it.

## Acceptance criteria
- [ ] Given no saved setting and a browser locale of `da-DK`, when the user opens Settings, then "Automatic (kilometres)" is selected and the preview shows km and /km.
- [ ] Given no saved setting and locale `en-US`, when the user opens Settings, then "Automatic (miles)" is selected and the preview shows mi and /mi.
- [ ] Given any locale, when the user selects Kilometres or Miles, then the preview updates at once and the choice is still applied after a page reload.
- [ ] Given a saved explicit choice, when the browser locale differs, then the saved choice is used.
- [ ] Given 1609.344 m, when formatted for imperial, then it reads `1.00 mi`. Given 1000 m in 330 s, when formatted for metric, then pace reads `5:30 /km`.
- [ ] Given the same run in both systems, when the unit is switched, then the stored value is unchanged (display only).
- [ ] Given localStorage throws on write, when the user changes the unit, then the UI still changes and shows the "could not be saved" note.
- [ ] Settings is usable at 320px width with no horizontal scroll, and is keyboard operable.
- [ ] No geolocation call and no network request is made by the units feature.

## Scenarios
| # | Scenario | Expected result |
|---|---|---|
| S1 | First visit, locale `da-DK` | Metric, shown as Automatic (kilometres) |
| S2 | First visit, locale `en-US` | Imperial, shown as Automatic (miles) |
| S3 | User picks Miles while the locale is `da-DK` | Imperial everywhere, kept after reload |
| S4 | User picks Kilometres, then returns to Automatic | Unit follows the locale again |
| S5 | Pace for 5 km in 27:30 | `5:30 /km` in metric, `8:51 /mi` in imperial |
| S6 | Distance 10,000 m | `10.00 km` (en) or `10,00 km` (da-DK), and `6.21 mi` in imperial |
| S7 | Change the unit in one tab while another tab is open | The other tab updates through the storage event (the persist middleware re-hydrates) |

## Edge cases
| # | Edge case | Expected result |
|---|---|---|
| E1 | Location permission denied or revoked | No effect. The feature never uses geolocation. |
| E2 | Tab in the background or screen locked during a run | No effect. The setting is read from the store and no timers are involved. |
| E3 | Offline | Works fully, since it is client-side only. |
| E4 | Page reload | The saved unit is restored synchronously, so there is no flash of the wrong unit. |
| E5 | Storage full, blocked (private mode) or disabled | The session still works, the note is shown, and the unit falls back to Automatic on the next load. |
| E6 | Corrupt or unknown value in localStorage | Treated as Automatic. No crash. |
| E7 | Locale missing, empty or invalid (`navigator.language` is `''`) | Metric. `Intl` errors are caught. |
| E8 | Pace rounding at a minute boundary (329.6 s) | `5:30`, never `5:60`. |
| E9 | Zero or NaN distance or time (a run just started) | `--:--` for pace and `0.00 km` for distance. No `Infinity` or `NaN` is shown. |
| E10 | Very slow pace (over 60 min/km) | Shown as `62:10`. No hour format. |
| E11 | Locale number formats (`da-DK`, `de-DE`, `en-US`, `ar`) | The decimal separator follows the locale. Pace always uses `:`. |
| E12 | Small screen (320px) | The radio options stack, and the text does not overflow. |

## Unit and component tests (Vitest + React Testing Library)
| File | Test | Covers |
|---|---|---|
| `src/lib/units.test.ts` | converts metres to km and miles with the exact constants | AC5, S6 |
| `src/lib/units.test.ts` | `formatPace` gives 5:30 /km and 8:51 /mi for 5 km in 27:30 | S5 |
| `src/lib/units.test.ts` | pace rounding carries 59.6 s to the next minute | E8 |
| `src/lib/units.test.ts` | zero, NaN and Infinity inputs give placeholders | E9 |
| `src/lib/units.test.ts` | pace over 60 minutes keeps the `m:ss` format | E10 |
| `src/lib/units.test.ts` | `formatDistance` uses locale separators for en-US, da-DK, de-DE | E11, S6 |
| `src/lib/units.test.ts` | `detectUnitSystem`: `en-US` is imperial; `da-DK`, `de-DE`, `''`, `xx-invalid` are metric | S1, S2, E7 |
| `src/state/settings.test.ts` | defaults to `auto` and resolves from `navigator.language` | S1, S2 |
| `src/state/settings.test.ts` | an explicit choice overrides the locale and is written to localStorage | S3, AC4 |
| `src/state/settings.test.ts` | returning to `auto` follows the locale again | S4 |
| `src/state/settings.test.ts` | a corrupt stored value falls back to `auto` | E6 |
| `src/state/settings.test.ts` | a throwing `setItem` sets `saveFailed` and keeps the in-memory value | E5, AC7 |
| `src/state/settings.test.ts` | a `storage` event from another tab updates the store | S7 |
| `src/components/Distance.test.tsx` | renders km or mi from the same meters when the unit changes | AC6 |
| `src/components/Pace.test.tsx` | renders `--:--` for zero distance and the correct suffix | E9, S5 |
| `src/pages/SettingsPage.test.tsx` | the Automatic label reflects the locale | AC1, AC2 |
| `src/pages/SettingsPage.test.tsx` | selecting an option updates the preview with no save button | AC3 |
| `src/pages/SettingsPage.test.tsx` | the radio group is operable by keyboard and has an accessible name | AC8 |
| `src/pages/SettingsPage.test.tsx` | shows the "could not be saved" note when storage fails | E5 |

## E2E tests (Playwright)
| File | Test | Steps | Covers scenario / edge case |
|---|---|---|---|
| `e2e/units.spec.ts` | auto metric for a Danish locale | Context with `locale: 'da-DK'`. Open `/settings`. Expect "Automatic (kilometres)" checked and the preview to contain `km` and `/km`. | S1, E11 |
| `e2e/units.spec.ts` | auto imperial for a US locale | Context with `locale: 'en-US'`. Open `/settings`. Expect "Automatic (miles)" checked and the preview to contain `mi`. | S2 |
| `e2e/units.spec.ts` | choice persists across reload | Locale `da-DK`. Pick Miles. Check the preview. `page.reload()`. Expect Miles still checked. | S3, E4 |
| `e2e/units.spec.ts` | works offline | Load `/settings`. Call `context.setOffline(true)`. Change the unit. Expect the preview to update. | E3 |
| `e2e/units.spec.ts` | no geolocation use | Context with `permissions: []` and a spy on `navigator.geolocation` through `addInitScript`. Open `/settings`, change the unit. Expect no geolocation calls and no permission prompt. Repeat once with `geolocation` set and `permissions: ['geolocation']`, and expect the same result. | E1, AC9 |
| `e2e/units.spec.ts` | storage failure | `addInitScript` makes `Storage.prototype.setItem` throw. Change the unit. Expect the preview to update and the note to be visible. | E5 |
| `e2e/units.spec.ts` | two tabs stay in sync | Two pages in one context. Change the unit in page A. Expect page B's selection to change. | S7 |
| `e2e/units.spec.ts` | small screen | Viewport 320x568. Open `/settings`. Expect `scrollWidth <= innerWidth` and the options to be tappable. | E12 |

## Non-functional
- Accessibility: native radio group with a legend, visible focus, 44px targets, and the preview in an `aria-live="polite"` region.
- Performance: conversion is O(1). The bundle grows only by Zustand and React Router.
- Privacy: only a unit preference is stored locally, and it is not personal data. `navigator.language` is read locally and never sent anywhere. No geolocation, no tracking.
- Battery and background: no timers or listeners except the `storage` event.
- Browsers: verified on Chromium and WebKit (mobile Safari and Chrome targets).

## Rollout
- Feature flag: no. The change is small and display only.
- Success metric: fewer new "units" or "pace in km" feedback items, which are 12 users in this cluster. Optionally, the share of users who change the Automatic default is a signal for detection quality, but only if it can be measured locally without tracking scripts. If not, skip it.
- Roll back: revert the change. The stored key `runtracker.settings.v1` is harmless if left behind.

## Open questions
None blocking. Non-blocking assumption for the Product Owner: `en-GB` is treated as metric for pace, although UK road distances use miles. Runners in the UK often use min/km or min/mile by preference, so the manual override covers them.

