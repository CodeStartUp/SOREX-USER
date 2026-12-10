# SOREX design system

The storefront is styled from tokens, not one-off values. Every visual decision
below lives in `src/app/globals.css` under `@theme`, so a Figma variable maps to
exactly one CSS custom property and one Tailwind utility.

## Token map

| Role | CSS variable | Utility | Value |
|---|---|---|---|
| Ink / primary surface | `--color-navy` | `bg-navy`, `text-navy` | `#0b1b3c` |
| Ink, raised | `--color-navy-soft` | `bg-navy-soft` | `#16264a` |
| Ink, wash | `--color-navy-100` | `bg-navy-100` | `#e8ecf5` |
| Action | `--color-accent` | `bg-accent`, `text-accent` | `#d30e17` |
| Action, pressed | `--color-accent-dark` | `hover:bg-accent-dark` | `#b00c14` |
| Page canvas | `--color-surface` | `bg-surface` | `#f7f8fa` |
| Hairline | `--color-line` | `border-line` | `#e4e7ee` |
| Secondary text | `--color-muted` | `text-muted` | `#5b6478` |
| Tile radius | `--radius-tile` | `rounded-tile` | `6px` |
| Panel radius | `--radius-panel` | `rounded-panel` | `10px` |
| Control radius | `--radius-control` | `rounded-control` | `8px` |
| Card elevation | `--shadow-card` | `shadow-card` | 1px + 24px soft |
| Hover elevation | `--shadow-lift` | `shadow-lift` | 30px lift |
| Panel elevation | `--shadow-panel` | `shadow-panel` | 40px panel |
| Technical label | `--text-micro` | `text-micro` | `10px / 1.4` |
| Drawing annotation | `--text-nano` | `text-nano` | `9px / 1.4` |
| Eyebrow tracking | `--tracking-label` | `tracking-label` | `0.22em` |

Rules of use:

- Surfaces (cards, boards, panels) use `rounded-tile` or `rounded-panel`. Controls
  (inputs, buttons, chips) use `rounded-control`. No pills, no `rounded-full`
  except the enquiry count badge and status dots.
- Elevation comes from `shadow-card` / `shadow-lift` / `shadow-panel` — never an
  arbitrary `shadow-[…]`.
- Every price renders with `tabular-nums`. Every technical annotation uses the
  mono stack plus `tracking-label` or `tracking-eyebrow`.
- One action colour: `accent`. Hero search, add-to-enquiry, submit and header CTA
  all resolve to the same token.

## Components

| Component | File | Notes |
|---|---|---|
| Header | `src/components/site-header.tsx` | sticky, desktop + mobile search, enquiry badge |
| Product card | `src/components/product-card.tsx` | image → `ProductArt` ladder, `rounded-tile` |
| Blueprint tile | `src/components/product-art.tsx` | grid, corner ticks, category glyph, spec chips |
| Category glyph | `src/components/category-icon.tsx` | one icon per category id |
| Add to enquiry | `src/components/add-to-enquiry.tsx` | accent CTA, states: add / in list / full |
| Spec extraction | `src/lib/specs.ts` | pulls HP / bar / head / rpm / volts from prose |

## Syncing a Figma file

1. Connect the Figma MCP server (see below), then open the frame you want.
2. Resolve the tokens: Figma variable `color/accent` → `--color-accent` →
   `bg-accent`. If a value has no token here, add the token first, then use it.
3. Fetch context and a screenshot for the node, translate to the components table
   above, and reuse before creating.
4. Validate: spacing, type, colour, interactive states, responsive behaviour,
   accessiblity. Diff against the screenshot, not against memory.

### MCP setup

`figma-developer-mcp` reads the file through the REST API, so it needs a personal
access token. In `~/.config/opencode/opencode.jsonc`:

```jsonc
"figma": {
  "type": "local",
  "command": ["npx", "-y", "figma-developer-mcp", "--stdio"],
  "environment": { "FIGMA_API_KEY": "{env:FIGMA_API_KEY}" }
}
```

Then export `FIGMA_API_KEY` and pass a frame URL in the form
`https://figma.com/design/:fileKey/:name?node-id=1-2`. The file key is the segment
after `/design/`; the node id is the `node-id` value with `-` kept as-is.
