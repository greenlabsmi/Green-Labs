# Green Labs homepage review

The implementation started from `main` at `09dba26136f85eb529680df157328d407c3bf4fc`, the merge that introduced the published Dutchie integration. The review branch uses the existing static hosting architecture.

## Behavior changes

- The fixed promotional popup and old seasonal takeovers give way to the dismissible announcement and date-controlled campaigns. The homepage age gate still uses the existing session key and eligibility prompt.
- The live, searchable deals board now lives at `/deals/#live-deals`. The homepage links to it directly. Pricing, weekday and weekend rules, and configured artwork still come from `deals.json`.
- The Dutch Deli homepage cards now open the matching strain on the standalone board. The detail dialog shows original artwork. The separate hardcoded homepage strain records and product modals were retired.
- The education content now has a stable `/learn/` route with the existing PDF downloads. The existing First Friday page remains linked as an archive. The Christmas page keeps its calendar, reveal logic and Winner’s Corner, which now also has a direct anchor.
- The location panel uses the existing Deli counter photograph. It shows the published address, phone and hours and uses the existing Google Maps destination. The embedded map gives way to the directions link.
- Core pages, the Christmas campaign and the legal pages share one footer design. Event and game microsites keep their dedicated layouts.

## Destination audit

| Surface | Destination and result |
| --- | --- |
| Logo, primary header, quick links and footer | Home, Dutch Deli, Deals, Rewards, Visit, Events, About and Education resolve to the appropriate local routes or homepage anchors. Mobile controls were tested with keyboard and pointer input. |
| Shop links, including deals and strain detail shopping | All modernized shop actions use `https://shop.greenlabsmi.com`, the storefront URL in the Dutchie integration. The network policy blocked live storefront verification. |
| Hero artwork | Deli artwork opens the Dutch Deli. Lemon Wookie opens `/dutch-deli/?strain=lemon-wookie`. The Christmas teaser points to the dedicated calendar and stops appearing when the giveaway begins, because its artwork says “Coming soon.” Expired or unconfirmed promotional artwork remains in source control. |
| Announcements and featured campaign | The evergreen deal announcement opens `/deals/`. The seasonal copy opens `/12-days-of-christmas/` and the secondary action opens `/12-days-of-christmas/#winners`. Both destinations passed local checks. |
| Dutch Deli cards and educational links | All 17 IDs resolve against the existing strain data. The Deli board and card thumbnails were checked, including the original imagery hosted by DTG. The education page, terpene guide and Green Labs flyer are valid local destinations. |
| Dutch Touch Genetics and collection links | The official DTG About, Strains and Apparel pages each returned HTTP 200. These replace the older GitHub Pages URLs. The Green Labs story also links to the existing internal About page. |
| Loyalty and enrollment | Rewards opens the internal program page. Enrollment uses the same Dutchie signup URL as `main`. The network policy prevented a live signup check. |
| Events and community | The September First Friday page is labeled as an archive. Instagram and the Dutch Republic giveback page use the existing destinations. External response checks were blocked. |
| Visit and contact | Address, hours and telephone match the Visit page and existing business metadata. The directions address matches those sources. The phone and careers links are syntactically valid and match repository records. Live Maps and mailbox delivery were outside verification. |
| Social and policies | Instagram, Facebook, X and TikTok use the existing accounts. Live profile checks were blocked. Terms and Privacy passed local HTTP checks. |

### Items for manual verification

- Confirm the customer-facing email address. The previous homepage displayed `Info@greenlabsmi.com` with a `chris@greenlabsmi.com` target, and Privacy has the reverse mismatch. The homepage now uses the published phone and Visit page for general contact. The existing careers mail target remains labeled for careers.
- Confirm the current Maps review target and any parking or arrival details. The previous review link was omitted pending verification. The repository supplies an address but no specific parking instructions.
- Verify the storefront, signup, maps, social accounts and Dutch Republic giveback link from a connection that can reach them. The Cloud proxy rejected requests to those hosts before it reached the remote sites.
- Confirm offer dates and destinations before republishing older promo slides. The former Doghouse, Glacier price, First Class Funk and Flower of Life slides used broad Deli or deals targets and lacked confirmed current campaign windows. Original artwork remains available. No product-specific Dutchie IDs or deep links were added.
- The Clarity loader retains the original tag ID. The Cloud proxy blocked the actual analytics request, so live receipt of events was not measured.

## Verification

- Chromium viewport checks passed at 320, 375, 390, 430, 768, 1024 and 1440 CSS pixels. They checked page overflow, heading fit, tap targets, menu dismissal, age-gate focus, and both carousel controls. A mobile touch swipe, carousel autoplay and pause, and campaign expiration in an open tab also passed.
- axe-core reported no homepage violations at 390 and 1440 CSS pixels with WCAG 2.0, 2.1 and 2.2 A/AA tags. Manual scripted checks covered keyboard focus, Escape dismissal and reduced motion. This was a Chromium audit. Screen-reader testing, real-device browser testing and a full conformance audit were outside the verification.
- Deli detail links for a current and archived strain passed, including dialog closure and focus return. The local deals search and pricing board passed. The Christmas calendar rendered all 12 entries and opened the first day’s feature. Winner’s Corner remained visible.
- Checked the changed HTML with an HTML5 parser. Checked JavaScript and JSON syntax, exact local paths and fragments, shared footer output and Git whitespace.

### Lab performance

Chromium, three cold browser contexts per width on the same Cloud machine and local HTTP servers. The age gate was pre-verified and the page ran for approximately 3.5 seconds. LCP and transfer show medians. CLS shows the highest observed value. Transfer is browser-reported resource bytes, which excludes some cross-origin traffic.

| Viewport | LCP before → after | CLS before → after | Transfer before → after |
| --- | ---: | ---: | ---: |
| 390 × 844 | 444 → 348 ms | 0.000 → 0.000 | 4.80 → 2.08 MB |
| 1440 × 1000 | 548 → 384 ms | 0.167 → 0.004 | 4.80 → 2.34 MB |

These short local runs do not establish production Core Web Vitals. Field LCP, CLS and INP were unavailable. The baseline and preview both ran under the same Cloud network policy.

## Changed file groups

| Area | Files |
| --- | --- |
| Homepage | `index.html`, `assets/css/homepage.css`, `assets/js/homepage.js`, `assets/data/homepage.json`, `assets/js/green-labs-analytics.js` |
| Shared styles and assets | `assets/css/green-labs.css`, `assets/fonts/`, `assets/img/home/`, `tools/sync-site-footer.py` |
| Deli and deals | `dutch-deli/index.html`, `assets/js/dutch-deli-page.js`, `assets/css/dutch-deli-page.css`, `assets/data/deli-strains.json`, `deals/index.html`, `assets/js/deals-page.js`, `assets/css/deals-page.css` |
| Related routes and metadata | `about/index.html`, `visit/index.html`, `loyalty/index.html`, `learn/index.html`, `12-days-of-christmas/index.html`, `privacy.html`, `terms.html`, `sitemap.xml` |
| Retired homepage code | `script.js`, `deli-board.js`, `assets/js/promotions.js`, `assets/js/birthday-takeover.js`, `assets/js/harvest-theme.js`, `assets/css/birthday-takeover.css` |
| Maintenance and review | `AGENTS.md`, `docs/homepage-maintenance.md`, `docs/homepage-review.md` |

The pull request’s **Files changed** tab lists every individual asset and source file.
