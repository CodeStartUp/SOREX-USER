# Graph Report - user-panel  (2026-12-10)

## Corpus Check
- 29 files · ~10,927 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: .woff2 4, .example 1, (none) 1)

## Summary
- 187 nodes · 358 edges · 11 communities (9 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `52c6bb6c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- server-db.ts
- package.json
- [slug]/page.tsx
- next
- compilerOptions
- enquiry/page.tsx
- SOREX — User Panel
- SOREX design system
- eslint.config.mjs
- EnquiryContextValue
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `next` - 16 edges
2. `compilerOptions` - 16 edges
3. `getCategories` - 12 edges
4. `lucide-react` - 11 edges
5. `listProducts` - 11 edges
6. `ProductCard()` - 10 edges
7. `EnquiryPage()` - 9 edges
8. `ProductPage()` - 9 edges
9. `categoryIcon()` - 9 edges
10. `priceLabel()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Components` --references--> `ProductArt()`  [INFERRED]
  DESIGN-SYSTEM.md → src/components/product-art.tsx
- `Routes` --references--> `Product`  [INFERRED]
  README.md → src/lib/types.ts
- `EnquiryPage()` --calls--> `useEnquiry()`  [EXTRACTED]
  src/app/enquiry/page.tsx → src/components/enquiry-provider.tsx
- `EnquiryPage()` --calls--> `priceLabel()`  [EXTRACTED]
  src/app/enquiry/page.tsx → src/lib/format.ts
- `RootLayout()` --calls--> `getCategories`  [EXTRACTED]
  src/app/layout.tsx → src/lib/server-db.ts

## Import Cycles
- None detected.

## Communities (11 total, 2 thin omitted)

### Community 0 - "server-db.ts"
Cohesion: 0.11
Nodes (30): lucide-react, CategoriesPage(), metadata, revalidate, homeLd, HomePage(), metadata, revalidate (+22 more)

### Community 1 - "package.json"
Cohesion: 0.08
Nodes (34): dependencies, lucide-react@^1.89.0, next@^15.5.29, react@19.1.0, react-dom@19.1.0, devDependencies, eslint@^9, eslint-config-next@^15.5.29 (+26 more)

### Community 2 - "[slug]/page.tsx"
Cohesion: 0.15
Nodes (21): generateMetadata(), Params, ProductPage(), revalidate, AddToEnquiry(), ProductArt(), ProductCard(), ProductImage() (+13 more)

### Community 3 - "next"
Cohesion: 0.18
Nodes (11): nextConfig, next, metadata, RootLayout(), EnquiryContext, EnquiryProvider(), MAX_ITEMS, read() (+3 more)

### Community 4 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 5 - "enquiry/page.tsx"
Cohesion: 0.18
Nodes (12): firebase@^13.5.0, firebase, EnquiryPage(), submit(), Field(), Result, Thumb(), db (+4 more)

### Community 6 - "SOREX — User Panel"
Cohesion: 0.25
Nodes (7): Data, Enquiry flow, Environment variables, Getting started, Routes, SOREX — User Panel, Stack

### Community 7 - "SOREX design system"
Cohesion: 0.29
Nodes (6): Components, Frozen behaviour, Homepage composition (from `20:2`), SOREX design system, Syncing the Figma file, Token map

### Community 8 - "eslint.config.mjs"
Cohesion: 0.29
Nodes (4): compat, __dirname, eslintConfig, __filename

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `server-db.ts`, `package.json`, `[slug]/page.tsx`, `enquiry/page.tsx`?**
  _High betweenness centrality (0.204) - this node is a cross-community bridge._
- **Should `server-db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10960960960960961 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `server-db.ts` to `package.json`, `[slug]/page.tsx`, `next`, `enquiry/page.tsx`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07563025210084033 - nodes in this community are weakly interconnected._
- **Why does `Product` connect `[slug]/page.tsx` to `server-db.ts`, `enquiry/page.tsx`, `SOREX — User Panel`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `[slug]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14623655913978495 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._