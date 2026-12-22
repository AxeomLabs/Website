# AxeomLabs

The [AxeomLabs website](https://www.axeomlabs.in/) introduces the company's plans for communication relays and local data centers in space. It explains how future crews and robots could share that infrastructure on the Moon and Mars.

## Development

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

The development server listens on [port 5198](http://127.0.0.1:5198/). To check the static build locally, run the following commands.

```sh
npm test
npm run test:resilience
npm run test:browser
npm run preview
```

- `npm test` runs ESLint, builds the site and checks page metadata, structured data, the sitemap, internal links, assets and the compressed JavaScript size.
- `npm run test:resilience` checks the built News pages with scripts disabled or blocked, interrupted downloads, an unavailable canvas, scroll playback, video exits, force graph synchronization, reduced motion, keyboard controls and unusual viewports. The default browser is Brave on macOS. Use `ENGINE=chrome`, `ENGINE=webkit` or `ENGINE=firefox` to select another installed Playwright browser. The toolbar geometry test uses Chromium device emulation.
- `npm run test:browser` starts an isolated preview and runs browser tests against the build. Set `BROWSER_PATH` to a local Chromium browser executable. The default is Brave on macOS. Test submissions are intercepted locally. The mocked test supports both contact providers.
- `npm run preview` serves the build on [port 5199](http://127.0.0.1:5199/).

## Rendering

Every page ships complete HTML. The homepage uses a Three.js scene with an articulated arm and lunar terrain. Scroll through the chapters, use the chapter controls, or drag to rotate the models. Reduced motion disables automatic rotation and camera travel.

If WebGL 2 is unavailable, a software renderer uses the same 3D scene, camera and gripper poses with simpler lighting. When JavaScript is disabled, the site includes stills, native navigation, a short film and email links. See the [image and texture credits](IMAGE_SOURCES.md).

The News walking viewer has a first frame in the initial HTML and a pausable CSS loop. The interactive canvas replaces them after its first successful draw. Reduced motion keeps playback paused. With scripts blocked, the walking story links to standalone replay pages and gallery images.

News videos play muted when at least 55% of the available video area is visible and pause below 32%. The separate thresholds prevent rapid toggling near an edge. Only one recording plays at a time. A manual pause persists, and reduced motion or data saving disables automatic inline playback. Browsers that block scripts or autoplay retain native controls.

Expand opens an in-page player with its own history entry. Back, Close and Escape return to the article. The /watch- URLs also render as standalone pages with return links for browsers without JavaScript. The player list in src/films.js includes the homepage film, each push test, the moving panel test and each news story with a video.

To refresh the viewer assets after a motion or portrait change, run `node scripts/stride-preview.mjs` with `cwebp` installed. The three WebP files ship with the site. Normal builds do not need the encoder.

## Build and hosting

`npm run build` produces the site in `dist` and runs the release checks. Web3Forms remains the active contact provider. Set `VITE_CONTACT_PROVIDER=worker` only after the migration is ready. Worker builds require the public `VITE_TURNSTILE_SITE_KEY`. Verify the contact Worker separately before switching traffic. The Vercel configuration serves route-specific HTML with clean URLs, caching and security headers. Unknown routes use a dedicated 404 document. The sitemap and page metadata come from `src/metadata.js`.

All fonts, images and model assets are local. This checkout contains a contact-form migration to the Cloudflare Worker in `cloudflare/contact-worker`, which validates fields and Turnstile tokens before sending a plain-text notification through Brevo. The Worker keeps provider credentials out of browser code. The migration is not live until Cloudflare, Brevo and Vercel are configured and the reviewed changes are deployed. See the Worker README for setup and verification steps.

The GitHub Actions workflow in `.github/workflows/security.yml` runs the dependency audit, release checks and mocked contact Worker tests on pushes, pull requests and a daily schedule. It uses read-only repository permissions and pinned action revisions.
