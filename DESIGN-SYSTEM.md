# SOREX design system

Ported from the Figma community template "E-commerce Website Template (Freebie)"
(file `c4VUNByHSQZr8mOSgwb7Ko`, desktop Homepage `20:2`, mobile `35:740`).
The canvas, type scale and spacing follow the reference; the only hue is SOREX
red, kept on prices and primary actions.

Every value below lives in `src/app/globals.css` under `@theme`, so a Figma
variable maps to one CSS custom property and one Tailwind utility.

## Token map

| Role | CSS variable | Utility | Value |
|---|---|---|---|
| Ink | `--color-ink` / `--color-navy` | `text-ink`, `bg-ink` | `#000000` |
| Ink, raised | `--color-navy-soft` | `bg-navy-soft` | `#161616` |
| Ink, wash | `--color-navy-100` | `bg-navy-100` | `#f0eeed` |
| Action | `--color-accent` | `bg-accent`, `text-accent` | `#d30e17` |
| Action, pressed | `--color-accent-dark` | `hover:bg-accent-dark` | `#b00c14` |
| Page canvas | `--color-surface` | `bg-surface` | `#ffffff` |
| Hero band | `--color-surface-muted` | `bg-surface-muted` | `#f2f0f1` |
| Panel | `--color-panel` | `bg-panel` | `#f0f0f0` |
| Product tile | `--color-tile` | `bg-tile` | `#f0eeed` |
| Hairline | `--color-line` | `border-line` | `#0000001a` |
| Hairline, strong | `--color-line-strong` | `border-line-strong` | `#00000033` |
| Secondary text | `--color-muted` | `text-muted` | `#00000099` |
| Placeholder / faint | `--color-faint` | `text-faint` | `#00000066` |
| Rating glyph | `--color-star` | `text-star` | `#ffc633` |
| Verified glyph | `--color-verified` | `text-verified` | `#01ab31` |
| Tile radius | `--radius-tile` | `rounded-tile` | `20px` |
| Panel radius | `--radius-panel` | `rounded-panel` | `20px` |
| Shell radius | `--radius-shell` | `rounded-shell` | `40px` |
| Control radius | `--radius-control` | `rounded-control` | `62px` |
| Technical label | `--text-micro` | `text-micro` | `10px / 1.4` |
| Drawing annotation | `--text-nano` | `text-nano` | `9px / 1.4` |
| Eyebrow tracking | `--tracking-label` | `tracking-label` | `0.22em` |

Type:

| Role | Family | Sizes |
|---|---|---|
| Display | Archivo Black (stand-in for Integral CF) | 64/64 hero, 48/58 section, 40/45 CTA, 32/38 wordmark |
| Body | Satoshi 400/500/700 | 16/22 body, 14/19 meta, 20/27 card title, 24/32 price, 40/54 stat |

Both families are self-hosted in `public/fonts` and declared with `@font-face`;
no runtime dependency on a font CDN.

Rules of use:

- Surfaces use `rounded-tile` or `rounded-panel` (20px); the category shell uses
  `rounded-shell` (40px). Controls, buttons and search fields use
  `rounded-control` (62px). No `rounded-lg`/`rounded-2xl`.
- Elevation is flat. `shadow-*` tokens resolve to transparent; separation comes
  from `bg-panel`, `bg-tile` and `border-line`.
- Every price renders with `tabular-nums`. Every technical annotation uses the
  mono stack plus `tracking-label` or `tracking-eyebrow`.
- One action colour: `accent`. Hero CTA, add-to-enquiry, submit and price all
  resolve to the same token. Everything else is ink on monochrome.
- Section headings use `.section-title` (display face, uppercase, 28→48px).

## Homepage composition (from `20:2`)

| Band | Reference geometry | Implementation |
|---|---|---|
| Announcement | 1440×38, black | `bg-ink`, 38px row, dismiss button |
| Header | 1240 wide, 48 tall | wordmark, 24px nav gap, 577px search pill, icon cluster |
| Hero | 1440×663 `#f2f0f1` | `bg-surface-muted`, 64/64 headline, 52px CTA, 40/54 stat row |
| Supplier band | 1440×122 black | real company names, `bg-ink` |
| Product grid | 4 × 295×298, gap 20 | 4-col grid, square tiles, 20/27 name, 24/32 price |
| Category shell | 1239×866 `#f0f0f0` r40 | `rounded-shell bg-panel`, 407/684 mosaic, white r20 tiles |
| Process | 3 × 400×240, hairline r20 | `border-line rounded-tile`, numbered cards |
| Enquiry panel | 1240×180 black r20 | overlapping black panel above the footer |
| Footer | 1441 band, 1240 content | brand + 3 link columns, no payment badges |

## Components

| Component | File | Notes |
|---|---|---|
| Header | `src/components/site-header.tsx` | announcement, search pill, enquiry badge, mobile search row |
| Product card | `src/components/product-card.tsx` | square tile → `ProductArt` ladder, price + add pill |
| Blueprint tile | `src/components/product-art.tsx` | grid, corner ticks, category glyph, spec chips |
| Category glyph | `src/components/category-icon.tsx` | one icon per category id |
| Add to enquiry | `src/components/add-to-enquiry.tsx` | accent pill, states: add / in list / full |
| Footer | `src/components/site-footer.tsx` | `bg-panel`, wordmark, three columns |
| Spec extraction | `src/lib/specs.ts` | pulls HP / bar / head / rpm / volts from prose |

## Frozen behaviour

Design changes must not touch: search `?q=` token match, `?category=` filter,
`?page=` with `PAGE_SIZE = 12`, `localStorage` key `sorex.enquiry.v1`,
`MAX_ITEMS = 20` and the full-list banner, `AddToEnquiry({productId, slug})`,
one enquiry document per supplier, admin field names.

## Syncing the Figma file

Pull the node tree with the local token in `tools/.figma-token`:

```powershell
node tools/figma-pull.mjs --file c4VUNByHSQZr8mOSgwb7Ko --node 20:2
node tools/figma-outline.cjs tools/figma/c4VUNByHSQZr8mOSgwb7Ko--node-20-2.json 2
```

Then, for each section: map the Figma variable to a row in the token table, reuse
the components above, and diff against the node geometry rather than memory.
