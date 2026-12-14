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
npm run test:browser
npm run preview
```

- `npm test` runs ESLint, builds the site and checks page metadata, structured data, the sitemap, internal links, assets and the compressed JavaScript size.
- `npm run test:browser` starts an isolated preview and runs browser tests against the build. Set `BROWSER_PATH` to a local Chromium browser executable. The default is Brave on macOS. Test submissions are intercepted locally.
- `npm run preview` serves the build on [port 5199](http://127.0.0.1:5199/).

## Rendering

Every page ships complete HTML. The homepage uses a Three.js scene with an articulated arm and lunar terrain. Scroll through the chapters, use the chapter controls, or drag to rotate the models. Reduced motion disables automatic rotation and camera travel.

If WebGL 2 is unavailable, a software renderer uses the same 3D scene, camera and gripper poses with simpler lighting. When JavaScript is disabled, the site includes stills, native navigation, a short film and email links. See the [image and texture credits](IMAGE_SOURCES.md).

## Build and hosting

`npm run build` produces the site in `dist`. The Vercel configuration serves route-specific HTML with clean URLs, caching and security headers. Unknown routes use a dedicated 404 document. The sitemap and page metadata come from `src/metadata.js`.

All fonts, images and model assets are local. Contact forms use Web3Forms. The public form identifier can be overridden with `VITE_WEB3FORMS_KEY` at build time. Only use a public identifier in that variable.
