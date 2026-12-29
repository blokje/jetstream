# Jetstream Airline Manager

Jetstream is an original, Dutch-language, browser-based airline management simulation. Run an airline through economic cycles, manage passenger routes and cargo bids, staff operations, research technology, expand hubs and compete with AI-run airlines. It includes a Three.js airport view and a retro 2000 mode.

## Run locally

Requires Node.js 20 or newer. No runtime or build dependencies to install.

```sh
npm start
# http://127.0.0.1:8080
```

The app is static; serve `dist/` over HTTP. Browser storage contains the player's save. Export a save from the game's Spel screen before changing origins. No credentials, real passenger data or actual saves belong in this repository.

## Development

```sh
npm run check                           # syntax, assets and startup smoke test
npm test                                # fast regression suite
node --test test/deal.test.cjs            # just acquisition tests
node --test test/hub.test.cjs             # just hub tests
node --test test/management.test.cjs      # fleet / team UI tests
npm run test:balance                     # slow, multi-year simulation
npm run test:all                         # fast + slow
```

Start with [AGENTS.md](AGENTS.md) for a focused workflow and [architecture.md](docs/architecture.md) for the module map and invariants. The canonical source is in `dist/` rather than a generated bundle. No transpilation is needed. The Three.js vendor file is unchanged and has its accompanying MIT license.

## Deployment

Deploy the contents of `dist/` to any static host. The owner-private ChatGPT Sites publication is separate from this GitHub repository; deployment credentials and Site bindings are not part of the public copy. Changes should be synchronized deliberately to both repositories when deploying. GitHub CI runs the fast checks; it does not deploy the site.
