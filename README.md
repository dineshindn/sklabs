# SK Labs website

The corporate website for SK Labs (Skills & Knowledge Labs). It is a React single-page app that is prerendered to static HTML, so it can be hosted anywhere that serves files.

How the code is organised, and why, is in [ARCHITECTURE.md](ARCHITECTURE.md).

## Requirements

- Node.js 22.22 or newer
- npm

## Run it locally

```sh
npm install
npm run dev
```

The site opens at http://localhost:5173.

## Build for production

```sh
npm run build
npm run preview
```

`build` type-checks, bundles, then writes one HTML file per page into `dist/`. `preview` serves `dist/` at http://localhost:4173 the way a static host would, including a real 404 status. Set `PORT` to use another port.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run typecheck` | TypeScript, no output |
| `npm run lint` | ESLint, including accessibility rules |
| `npm run build` | Production build and prerender into `dist/` |
| `npm run preview` | Serve the production build |

## Environment variables

Copy `.env.example` to `.env.local` for local use, or set these in your host's build settings. They are read **at build time**, so rebuild after a change. All four end up in public code: never put a secret in a `VITE_` variable.

| Variable | Needed for | If blank |
| --- | --- | --- |
| `VITE_SITE_URL` | Canonical URLs, `og:url`, `og:image`, absolute URLs in structured data, `sitemap.xml` | Those are left out and the build prints a warning |
| `VITE_API_BASE_URL` | Sending enquiries | The form says it cannot send, and offers a copy button |
| `VITE_GOOGLE_SITE_VERIFICATION` | Google Search Console | Tag left out |
| `VITE_BING_SITE_VERIFICATION` | Bing Webmaster Tools | Tag left out |

Write both URLs without a trailing slash, for example `https://www.example.com`.

## Before launch

Nothing on the site is invented. Details that had not been confirmed are left out of the page and the structured data until you add them.

1. **Company facts**: email, phone, address, service areas and social profiles in `src/content/siteConfig.ts`. Use the same wording as your Google Business Profile.
2. **Domain**: set `VITE_SITE_URL`.
3. **Enquiry API**: set `VITE_API_BASE_URL` (contract below).
4. **Legal text**: replace the placeholder text in `src/content/legal.ts` and set each `notice` to `null`. Then remove `noindex` in `src/pages/Legal/LegalPage.tsx` and `hidden` in `src/app/router.tsx`.
5. **Search tools**: set the verification tokens, then submit `sitemap.xml`.
6. **Optional proof**: approved client stories and testimonials go in `src/content/proof.ts`. The section appears only when there is something in it.

## Enquiry API

The contact form sends one request. The guided intake does not send anything itself: it fills in the contact form, which the visitor then submits.

```
POST {VITE_API_BASE_URL}/enquiries
Content-Type: application/json
```

```json
{
  "name": "string",
  "email": "string",
  "company": "string, may be empty",
  "phone": "string, may be empty",
  "service": "string",
  "message": "string, may be empty",
  "source": "contact-form | smart-intake",
  "intake": {
    "priority": "string",
    "challenge": "string",
    "outcome": "string",
    "timeframe": "string"
  }
}
```

`intake` is present only when `source` is `smart-intake`.

| Response | What the visitor sees |
| --- | --- |
| Any `2xx` | "Your enquiry has been sent." |
| `4xx` | The server did not accept it; their input is kept |
| `5xx`, no connection, or no reply in 15 seconds | Not sent, or could not be confirmed; their input is kept |

The server must:

- allow the site's origin through CORS if the API is on another domain
- validate every field again, because browser checks can be bypassed
- rate-limit and filter spam, because the site has no captcha

## Deploying

Upload `dist/`. The host should:

- serve `/about` from `about/index.html`, without redirecting to a trailing slash (canonical URLs have none)
- serve `404.html` **with a 404 status** for unknown paths. Do not rewrite everything to `index.html`, because every page already exists as a file
- cache `/assets/*` files with a hash in the name for a year, and revalidate HTML on each request. `logo.png`, `og-image.png` and the icons have no hash, so give those a shorter time

## Common changes

**Edit copy.** All text is in `src/content/`. Components hold none of the marketing copy.

**Publish an article.** Add an entry to `src/content/insights.ts`. The next build creates its page, metadata, structured data and sitemap entry.

**Add a page.** Create it in `src/pages/`, add one entry to `src/app/router.tsx`, and add a link in `src/content/navigation.ts` if it belongs in the menu.

**Change colours or type.** Edit the tokens in `src/theme/theme.css`. WebGL cannot read CSS variables, so the galaxy's colours are in `src/galaxy/palette.ts` and the glass star's in `src/theme/tokens.ts`.

**Change which 3D shape a section shows.** Shapes for services and industries are listed in `src/utils/constants.ts`. Elsewhere, edit the `shape` on the section's `<Formation>`. All shapes are in `src/galaxy/formations.ts`; add a function there for a new one.

**Change the glass star in the hero.** `hero-star.webp` (640 × 640, transparent) in `src/assets/images/` is a still of the live scene. Phones see only the still, and everyone sees it first. Render the scene in a square on a transparent background and replace it, or the picture will jump when the live star fades in.

**Change the fonts.** Headings use Funnel Display and body text uses Figtree, both under the SIL Open Font Licence and installed from npm (`@fontsource-variable/*`). The `@font-face` rules are at the top of `src/styles/globals.css`. The 3D letters on the About page are drawn with the heading font, so update the family name in `src/galaxy/formations.ts` too.
