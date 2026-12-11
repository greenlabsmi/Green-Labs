# Green Labs development standards

## Project and repository

- Green Labs is based in Luna Pier, Michigan. The website is https://greenlabsmi.com and the production branch is `main`.
- Related brands are Dutch Touch Genetics, Dutch Deli, and Dutch Republic. Dutchie is the current POS and e-commerce platform. Treat Flowhub references as legacy.
- Preserve the static HTML, CSS, and browser JavaScript architecture. Obtain approval before migrating the site or introducing a framework.

| Path | Purpose |
| --- | --- |
| `index.html`, `assets/css/homepage.css`, `assets/js/homepage.js`, `assets/data/homepage.json` | Homepage markup, styles, behavior, and campaign content |
| `about/`, `visit/`, `deals/`, `dutch-deli/`, `loyalty/`, `links/` | Standalone pages served from directory-level `index.html` files |
| `firstfriday/`, `arcade/`, `challenge/`, `collect/` | Event pages, games, challenges, and collectible pages |
| `assets/css/`, `assets/js/`, `assets/img/`, `assets/video/` | Shared and page-specific styles, scripts, images, and videos |
| `deals.json`, `assets/data/`, `firstfriday/roster.json` | Structured site data. The deals page reads `deals.json`, and the homepage Deli carousel and standalone strain board read `assets/data/deli-strains.json`. |
| `tools/`, `.github/workflows/` | Content maintenance scripts and their GitHub automation |
| `CNAME`, `.nojekyll`, `robots.txt`, `sitemap.xml` | Custom domain, static hosting, and crawler configuration |

## Execution

- Inspect relevant files, data consumers, and configuration before editing. Start from the latest appropriate repository state and preserve unrelated work.
- Implement requested changes directly. Make reversible decisions independently and reuse existing authorization. Complete independent work when another part is blocked and report the specific error and its impact.
- Keep changes scoped to the request and scale checks and updates to the work.

## Brand, design, and images

- Maintain a premium, boutique Green Labs identity with clean typography, intentional spacing, clear visual hierarchy, and layouts that work on mobile. Avoid generic templates, excessive gradients, clutter, and bulky layouts. Approved seasonal campaigns may use their own visual identity.
- Preserve official logos, brand assets, and exact user-supplied artwork unless edits are requested. Keep customer copy natural and professional. Keep internal notes and missing-asset messages out of customer-facing pages.
- Prefer optimized WebP where appropriate. Preserve proportions, logo accuracy, and image quality. Verify paths, filename capitalization, and responsive cropping.

| Asset | Preferred dimensions |
| --- | --- |
| Website hero | 1536 × 1024 |
| Email graphic | 1525 × 1025 |
| Square tile | 800 × 800 |
| In-store TV graphic | 1920 × 1080 |

## Data and site behavior

- Use verified repository data and authorized business information. Flag conflicting or incomplete information. Never invent prices, availability, product specifications, lab results, awards, or campaign terms.
- Keep structured JSON authoritative where the site already uses it. Avoid duplicating data, and preserve compatibility between data files and their consumers.
- Preserve age restrictions, required compliance notices, navigation, mobile menus, carousels, popups, age gates, external links, accessibility features, and integrations.
- Avoid unnecessary dependencies. Keep animations lightweight and respect `prefers-reduced-motion`.

## Local development and checks

Use the existing cloud environment and run commands from the repository root. The site requires no package installation or build step. Start the local server on port 3000 and browse to `http://localhost:3000/` or the affected route.

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```

The repository has no general test runner. Use the checks relevant to the change. The following commands check tracked standalone JavaScript and JSON files and smoke-test the homepage over HTTP while the server is running.

```sh
git ls-files -z -- '*.js' | xargs -0 -r -n 1 node --check
git ls-files -z -- '*.json' | xargs -0 -r -n 1 python3 -m json.tool >/dev/null
curl --fail --silent --show-error http://localhost:3000/ -o /dev/null
git diff --check
```

- Validate affected HTML with an HTML validator. Check edited inline JavaScript separately because the standalone syntax check covers `.js` files only.
- Verify affected links and image, script, and stylesheet paths, including relative paths and exact case. Check external destinations when relevant.
- Render affected routes on desktop and mobile. Check console and network errors, responsive cropping, keyboard and reduced-motion behavior, and affected interactions and integrations. Fix regressions introduced by the change before completion.

## GitHub and deployment

- Use descriptive commits. Never force-push or rewrite shared history. Prefer a reviewable pull request for substantial changes.
- Publish directly to `main` only with explicit authorization and when the environment supports it. Verify publication before reporting it as complete.
- Obtain approval before changing deployment configuration, credentials, or repository permissions. Keep secrets and customer information out of public repository files.

See `docs/homepage-maintenance.md` for the homepage content and footer workflow.

## Completion

Report the change, files modified, checks that passed or failed, the commit or pull request link if created, deployment status, and any remaining blockers. Keep routine updates brief.
