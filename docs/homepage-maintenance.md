# Green Labs homepage maintenance

The site works on a static server. Preview changes from the repository root with `python3 -m http.server 3000 --bind 0.0.0.0`. Review changes on a branch before publishing.

## Homepage content

Edit `assets/data/homepage.json`. JSON requires double quotes and disallows trailing commas.

| Entry | How to update it |
| --- | --- |
| `destinations` | Update the URL for a named destination. The homepage applies it to links with the matching `data-destination`. When changing a permanent URL, also update the matching static fallback in `index.html` and the equivalent links on the affected destination pages. Work with the approved storefront and enrollment URLs. |
| `announcements` | Put the highest priority entry first. Give each entry a unique `id` and a short `text` value. Use either `destination` for a named URL or `href` for a specific page. Omit both for a text-only announcement. Dismissing an entry reveals the next one and lasts for the browser session. Use a new ID when replacing a dismissed announcement with a new message. |
| `heroSlides` | The first active slide loads first. Use `image`, descriptive `alt`, optional `mobileImage`, and either `destination` or `href`. Keep up to four active slides. Use artwork close to 3:2 that is readable in full on mobile. Test the optional mobile artwork independently. Keep the static fallback artwork and alternative text in `index.html` current. |
| `featured` | Add a `title`, short `text`, `linkText`, and `href` or `destination`. An optional `label` can show event dates. Add `secondaryLink` with `text` and `href` if the feature has a second action. |
| `sections` | Set `events`, `deli`, `dtg`, `loyalty` or `visit` to `false` to hide the corresponding homepage section. Quick links to those sections are hidden as well. |

For any announcement, slide or featured entry, use `startsAt` and `endsAt` with ISO 8601 timestamps and an explicit offset. A campaign is active at its start and expires at its end. For an event that runs through December 23 in Michigan, use `2026-12-24T00:00:00-05:00` as the end. Use `-04:00` during Eastern Daylight Time. Omit a bound when the content has no start or expiry. Set `enabled` to `false` to take an entry down immediately. The Christmas calendar’s rules and reveal schedule are maintained on its existing dedicated page and in `assets/data/christmas-2026.json`.

## Dutch Deli and deals

- Update `assets/data/deli-strains.json` for both the homepage and `/dutch-deli/`. Keep a strain’s `id` stable so existing `/dutch-deli/?strain=ID` links keep working. Use `in-stock`, `low-stock`, `coming-soon` or `archive` for `status`. The carousel puts entries marked `featured` first and preserves the remaining order. Update `updatedAt` when the board changes. Store-confirmed availability and product details belong here.
- Use `cardImage` for a small WebP thumbnail. Keep `budImage` and `artImage` for the original images. Relative image paths in this file resolve from `/dutch-deli/`, so `../assets/img/…` reaches the site assets. A card can fall back to the original artwork.
- Update `deals.json` for the searchable live deals board at `/deals/#live-deals`. The page reads the existing category and pricing data, scheduled overrides, and highlights. The Dutchie menu is the destination for current online inventory and pickup.
- Use `/learn/` and the existing PDFs for education. Update the education page in `learn/index.html`.

## Shared site components and photography

- Edit the marked footer in `index.html` and run `python3 tools/sync-site-footer.py`. Run the same command with `--check` to verify that the core, campaign and legal pages match. Green Labs games and event microsites keep their own layouts.
- The shared palette, typography, buttons and footer live in `assets/css/green-labs.css`. Homepage layout and behavior live in `assets/css/homepage.css` and `assets/js/homepage.js`. The locally hosted DM Sans and Fraunces font licenses are in `assets/fonts/`.
- Keep original source images. The homepage uses WebP derivatives of repository artwork and the in-store photo from `assets/img/hero.jpg`. The cultivation still comes from the official [Dutch Touch Genetics video](https://dutchtouchgenetics.com/assets/video/dutch-hero.mp4). Deli thumbnails derive from the images in the existing strain board. When replacing photography, update image dimensions and meaningful alternative text.
- Clarity uses the existing site tag ID. `assets/js/green-labs-analytics.js` records fixed event names from `data-track` values. Keep personal information, search terms and full destination URLs out of analytics event names.

## Review before publishing

Validate the JSON, check all changed links and assets, and test the age gate, mobile menu, hero controls, and Deli card links. Check the first and last moment of scheduled campaigns in Eastern time. On the preview, use both a narrow mobile viewport and desktop, including keyboard navigation and reduced motion.
