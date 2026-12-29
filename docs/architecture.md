# Architecture and change guide

Read only the section related to the current task. Jetstream deliberately remains buildless JavaScript, with a staged split into domain scripts. This is not a full ES-module migration: existing classic scripts share the global lexical scope, including the save state `s` and inline HTML event handlers. Their explicit order is in `dist/index.html`. The app bootstrap is last. Domain scripts must not start timers, touch DOM or mutate gameplay merely by being loaded (static catalogue construction is the exception).

## Module map

| Concern | Simulation | UI | Focused tests |
|---|---|---|---|
| Initial world, save migrations | sim/state.js, sim/catalog.js, sim/airports.js | ui/storage.js, app.js | save |
| Flight planning, route finance | sim/routes.js | ui/routes.js | network, management |
| Hub expansion and slots | sim/hubs.js | ui/hubs.js | hub, network |
| Fleet and maintenance | sim/routes.js | ui/fleet.js | management |
| Staff, experience and inflation | sim/staff.js | ui/team.js | staff, management |
| Cargo bids and contracts | sim/cargo.js | ui/cargo.js | cargo |
| Market research and competitors | sim/intelligence.js, sim/economy.js | ui/market.js | cargo, network |
| Acquisition and insolvency | sim/acquisitions.js | ui/market.js | deal, network |
| Weekly loop, events, goals | sim/campaign.js, sim/intelligence.js | ui/company.js | balance.slow |
| Navigation, formatting, DOM | none | ui/shell.js, ui/components.js | check, management |
| Airport animations / retro mode | none | world.js, three.min.js (vendor) | visual smoke test |

Paths above are under `dist/`. Tests are in `test/`. `styles/base.css` covers the shell, `styles/network.css` covers route/market controls and `styles/management.css` covers management tables.

## State and invariants

- Single saved state object `s`; storage key `jetstream-v1`. The startup/import path calls `initializeSave()` for missing fields. Do not silently reset a save.
- `start(seed)` creates a reproducible world; use the seeded RNG in the simulation. `tick()` advances one week. The clock stops when staff are missing, an event requires a choice or the game ends.
- Internal cash and costs are € thousands; ticket prices, freight bids and cost per ton are euros. Forecasts are weekly; salaries in `roles` are monthly € thousands. Keep unit conversion at the boundary.
- A route is identified by its immutable `cities` array index. There are 250 airports including AMS as the original hub; 249 destinations are assigned to six hubs. Never reorder or remove existing cities without a save migration.
- Route records currently combine a leased aircraft and one scheduled route. This is not yet a freely assignable aircraft inventory. `calc(r,staff)` forecasts route performance; `report()` aggregates routes, staffing, cargo and overhead.
- `required(r)` calculates staffing by six roles. Outsourcing is 42% dearer; experience is based on hire-week cohorts. Severance is 3 current monthly salaries per service year, prorated. Annual inflation affects salaries and other costs.
- `offerFor(id)` builds an acquisition quote; `acquisitionIssue` checks eligibility; `buyAirline` executes it. Overlapping player routes remain unchanged. Buy only after confirmation and revalidation. A 26-week integration period and minimum eight active rivals apply.
- The player ID is 25. Ranking uses up to 13 weeks of passenger history, not instant transfer of the acquired company's prior market share.
- UI actions call the simulation and render/save; do not create a second conflicting simulation formula in the interface. New confirmations should be in-game, not `window.confirm` (which can be blocked in embedded browsers). Some legacy storage/route-close actions still use browser confirmation.
- Keep the 3D rendering separate from business rules. It is an animated presentation, not an authoritative flight schedule.

## Tests

`test/harness.cjs` loads the same script order as the HTML into a fresh VM per scenario, without browser startup. Add a named focused `scenario()` regression in the nearest test file. Test state changes and failure paths rather than only HTML strings. The slow balance test simulates several worlds for up to ten game years; reserve it for economic/engine changes or major releases. `npm run check` verifies every script parses and boots a seeded world.
