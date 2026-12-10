# SOREX — User Panel

Public product catalog and multi-product enquiry site for **SOREX**.

Buyers browse published products, shortlist several items, and send one combined enquiry. There is no cart, checkout, or payment step — a buyer enquiry is split automatically into one request **per supplier**.

## Stack

- Next.js 15 (App Router, Turbopack) + React 19 + TypeScript
- Tailwind CSS v4
- Firebase Web SDK (Firestore, Storage) — data is read server-side through the Firestore REST API in `src/lib/server-db.ts`

## Getting started

```bash
npm install
cp .env.local.example .env.local   # then fill in the Firebase web config
npm run dev                        # http://localhost:3000
```

### Environment variables

```dotenv
NEXT_PUBLIC_FIREBASE_EMULATOR=0
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Set `NEXT_PUBLIC_FIREBASE_EMULATOR=1` and `NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-sorex` to use the local Firebase emulator suite instead.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page, featured categories and products |
| `/products` | Catalog with search, category filter, pagination |
| `/products/[slug]` | Product detail, JSON-LD `Product` / `AggregateOffer`, related items |
| `/enquiry` | Shortlist review and combined enquiry submission |
| `/sitemap.xml` | Generated from published products |
| `/robots.txt` | Crawl rules |

## Enquiry flow

1. Add products to the shortlist (`localStorage` key `sorex.enquiry.v1`, max 20).
2. On `/enquiry`, buyer enters name, phone, optional email/city/message.
3. Items are grouped by `companyId`; one Firestore `enquiries/{id}` document is written per supplier, sharing a `groupId` and human `reference`.
4. Buyer sees a success screen with the reference.

## Data

Prices are stored as integer **paise** (`priceMinMinor`, `priceMaxMinor`) or flagged `priceOnRequest: true`.

Firestore collections read by this app: `products` (where `status == "published"`), `categories`, `companies`, `enquiries` (write).
