# Architecture

## Overview

```
content/  →  sections/ + components/  →  pages/  →  app/router.tsx
                                                      │
                         ┌────────────────────────────┤
                         ▼                            ▼
                   main.tsx (browser)        entry-server.tsx (build)
                   hydrates the page         renders each route to HTML
```

The site is a client-side React app. At build time every route is also rendered to its own HTML file, so search engines, AI crawlers and visitors without JavaScript get the full text. There is no server at runtime.

| Concern | Choice |
| --- | --- |
| UI | React 19, TypeScript (strict), Vite 8 |
| Routing | React Router 8, declarative mode |
| Styling | Tailwind CSS 4, tokens in `@theme` |
| Component motion | Motion, loaded through `LazyMotion` |
| Galaxy backdrop and 3D shapes | Own WebGL 2 engine, no library |
| Hero star | three.js with React Three Fiber |
| Forms | React Hook Form with Zod |
| Icons | Lucide |

GSAP, drei and a smooth-scroll library were left out. The browser's own scrolling, one scroll hook and custom geometry cover what the design needs, with less to download.

## Folders

```
scripts/
  prerender.mjs      Writes each route's HTML, 404.html, robots.txt and sitemap.xml
  serve.mjs          Local static server for the production build
public/              Icons, logo, social image, web manifest
src/
  app/               App shell, route table, lazy pages, enquiry context
  assets/            Bundled images
  components/
    animations/      Reveal, WordRise, TiltCard, SwapPanel, ScrollLitText, MotionProvider
    cards/           Service card
    common/          Buttons, headings, FAQ list, logo, call-to-action band
    forms/           Field components and the contact form
    illustrations/   Code-drawn SVG artwork
    layout/          Page frame, footer, page hero, service page template
    navigation/      Navbar, services menu, mobile menu, breadcrumbs, scroll and focus
    three/           The glass star in the hero
  content/           All copy, company facts, FAQs and SEO text
  galaxy/            The particle network, planets and formations
  hooks/             Media query, reduced motion, in-view, scroll progress
  pages/             One folder per route
  sections/          Homepage sections, many reused on inner pages
  seo/               Head tags and structured data
  services/          API client, contact and intake services
  styles/            Base CSS and the effects Tailwind cannot express
  theme/             Design tokens
  types/             Shared types
  utils/             Constants, helpers, form schemas, WebGL check
```

## Rendering

`npm run build` has four steps:

1. Type-check.
2. Build the browser bundle.
3. Build `entry-server.tsx` for Node.
4. `prerender.mjs` renders each URL listed in `app/router.tsx`, puts the result in the HTML shell, and deletes the Node build.

`lazyPage()` wraps `React.lazy` with a `preload()`. Both the prerender step and `main.tsx` preload the current page first, so nothing suspends and hydration matches the HTML.

To add a page, add one entry to the route table. Prerendering, the sitemap and code splitting follow from it.

## Content and facts

Components take their copy from `content/`. Company facts live only in `content/siteConfig.ts`. A `null` or empty value is dropped from the visible page and from structured data together, so the two cannot disagree. Client stories and testimonials work the same way.

## SEO

- `<SEO>` sets the title, description, canonical, Open Graph and Twitter tags for a page. During prerender it writes to a collector; in the browser it updates the existing tags.
- `seo/schemas.ts` builds Organization, WebSite, Service, BreadcrumbList, FAQPage and Article data as one linked graph. `ProfessionalService` is added once an address exists.
- FAQ data is built from the same array the page shows.
- Tags that need an absolute URL are left out until `VITE_SITE_URL` is set, which is safer than publishing a wrong domain.
- Each service page opens with a short, direct answer to "what is this?", so a search or AI assistant can quote it accurately.

## The galaxy

One fixed canvas sits behind every page. It draws deep blue light, a network of linked particles, planets, and formations: 3D shapes made of linked nodes that assemble as the visitor scrolls to them.

```
<Formation shape="brain" />  ─┐
<Planet world="ai" />        ─┤→  stage.ts (set of elements + settings)  →  engine.ts, every frame
```

`<Formation>` and `<Planet>` are empty, `aria-hidden` boxes. They register themselves with `stage.ts`, and the engine draws over wherever the box is on screen. Layout stays in CSS, and one WebGL context serves the whole site.

- **The network never moves with the scroll.** An earlier version had stars that stretched into streaks, which was distracting. It drifts in place, and links itself to planets and the mouse pointer.
- Whatever is nearest the middle of the screen leads. When the lead changes, a pulse spreads from it through the network and recolours it for that section.
- A formation's particles wait scattered around its place, fly in, and link up. This runs in the vertex shaders, so a frame costs about 2ms of script. It plays again each time the shape comes back into view. When a shape is replaced, as in the industries list, the old one breaks apart.
- Straight-edged shapes bring their own frame (`wire` in `formations.ts`). For the rest, nodes are spread evenly over the shape and linked to their neighbours.
- Lines are drawn as thin quads, because WebGL's own lines have jagged edges.
- Cloud noise is baked once into a texture, which the backdrop and all four planet surfaces read.
- Pixel density is capped at 1.5 and steps down on slow machines. Drawing stops while the tab is hidden.
- The engine loads when the browser is idle. Before that, and where there is no usable GPU, a CSS gradient shows. If the graphics driver drops the canvas, the gradient covers for it and the engine restarts.
- Text has a dark halo (`globals.css`), so it stays readable where a particle passes behind it.

| File | Role |
| --- | --- |
| `network.ts` | The linked particles behind every page |
| `constellation.ts` | Turns a shape into nodes, links and signals, and draws it |
| `formations.ts` | Builds each shape as points and colours, with an optional frame |
| `shaders.ts` | GLSL for every pass |
| `gl.ts` | Small WebGL helpers |
| `engine.ts` | The frame loop |
| `stage.ts` | What should appear, and where |
| `anchors.tsx` | `<Formation>`, `<Planet>` and `<RingedPlanet>` |
| `palette.ts` | Particle colours and planet surfaces |

## The hero star

The glass star is a still image first. The live three.js version replaces it only if the window is at least 1024px wide, motion is allowed, WebGL is available, and the browser has gone idle. Phones never download three.js. If the scene throws, `SceneBoundary` leaves the still in place.

Its materials are one small custom shader (`studioMaterial.ts`), compiled with `compileAsync` before the first frame. three.js is held at 0.182: later releases deprecate `Clock`, which React Three Fiber 9 still uses, and log a warning.

## Motion

- `Reveal` uses one shared `IntersectionObserver`. Content is hidden before its reveal only when the `js` class is on `<html>`, so it stays visible without JavaScript.
- Scroll-linked effects write a CSS variable or a ref, and do not re-render React.
- `prefers-reduced-motion` turns off reveals and loops. The galaxy still draws each shape, but as a still picture. The Before/After comparison goes straight to its end state.
- The footer's "Pause motion" button does the same for the galaxy and all loops, for visitors without that system setting.

## Enquiry flow

```
SmartIntakeWizard → intakeService.createEnquiryDraft → EnquiryContext → ContactForm
                                                                           │
                                                contactService.submitEnquiry
                                                                           │
                                                apiClient.postJson → {VITE_API_BASE_URL}/enquiries
```

- The intake is a fixed set of questions. It does not claim that an AI recommended anything.
- The draft is held in memory only. Nothing is written to browser storage.
- `postJson` resolves only on a `2xx`. That is the only path to the success message.
- With no API configured, the form says so before and after the visitor completes it.

To connect a CRM or email service, put it behind the API. The browser code must not hold its keys.

## Styling

Tokens in `theme/theme.css` become Tailwind utilities. Each service has an accent: blue for engineering, violet for AI, cyan for security and green for the academy. There is one dark theme, because every page sits on the galaxy.

`panel` is a nearly opaque surface for dense content. `glass` lets a planet show through. Neither uses backdrop blur, which would be recomputed over the moving canvas on every frame.

Custom CSS is limited to what utilities cannot express: keyframes, 3D reveals, the range slider and the CSS sky.

On phones the homepage shortens its long lists to titles. The descriptions remain on the service and industry pages.

## Accessibility

The target is WCAG 2.2 AA. Pages have a skip link, one `h1`, and landmarks. Focus moves to the main content after navigation. Menus and forms work by keyboard, and errors are linked to their fields and announced. Diagrams are `aria-hidden`, with the same information in real text beside them.
