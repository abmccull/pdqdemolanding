# PDQ demo landing page

This repository is a single-page React app for booking a PrettyDamnQuick (PDQ) product demo. Visitors read the checkout-optimization pitch, submit a short qualification form, and — if they report 5,000+ monthly orders — get a HubSpot Meetings scheduler.

The page is a Vite + React + TypeScript frontend. It has no backend, database, or authenticated API.

## What the page does

1. Shows the PDQ brand bar, hero copy, and a two-column layout with the demo form and product value points.
2. Validates the form in the browser:
   - first name, last name, work email, phone, and monthly order volume are required
   - personal email domains such as `gmail.com` and `yahoo.com` are rejected
   - phone numbers must contain 10 to 15 digits
3. Qualifies the lead from monthly order volume:
   - `0–5,000 orders/month` shows a not-yet-fit message and keeps the scheduler hidden
   - `5,000+ orders/month` shows the HubSpot Meetings embed
4. Pushes analytics events onto `window.dataLayer` when that array exists or after the page creates it:
   - `order_volume_qualified`
   - `demo_form_submitted`
   - `hubspot_calendar_viewed`

The form does **not** POST lead details to a server. Name, email, and phone stay in React state unless another script on the page reads them. Treat that as a product gap, documented in [`docs/AUDIT-2026-12.md`](docs/AUDIT-2026-12.md).

## Requirements

- Node.js `>=22.22.2` (see [`.nvmrc`](.nvmrc) and `engines` in [`package.json`](package.json))
- npm 10+

## Setup

```bash
git clone https://github.com/abmccull/pdqdemolanding.git
cd pdqdemolanding
nvm use
npm ci
npm run dev
```

The dev server defaults to [http://localhost:5173](http://localhost:5173).

Use `npm ci` in CI and whenever `package-lock.json` is present. Use `npm install` only when you intentionally change dependencies.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Typecheck, then create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint with `--max-warnings 0` |
| `npm run typecheck` | Run the app and Node TypeScript projects |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |

GitHub Actions runs install, lint, typecheck, test, and build on pushes to `main` and on pull requests. See [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## Project layout

```
pdqdemolanding/
├── .github/workflows/ci.yml   # CI: install, lint, typecheck, test, build
├── docs/AUDIT-2026-12.md      # December 2026 repository health audit
├── public/
│   ├── pdq-hero-visual.svg
│   └── pdq-logo-wordmark.svg
├── src/
│   ├── lib/
│   │   ├── analytics.ts       # window.dataLayer helper
│   │   ├── demoForm.ts        # validation and qualification rules
│   │   └── hubspotMeetings.ts # HubSpot Meetings embed loader
│   ├── test/setup.ts
│   ├── App.tsx                # Page UI and form wiring
│   ├── App.css
│   ├── App.test.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── vitest.config.ts
```

Core business rules live in `src/lib/demoForm.ts` so they can be unit-tested without rendering the page. `src/App.tsx` owns layout, field state, and when the scheduler is shown.

## Form and scheduler behavior

Qualification is based only on the monthly order volume radio group.

- Selecting `5,000+ orders/month` currently reveals the scheduler immediately, even before submit.
- Submitting a valid `5,000+` form shows the qualified success message and scrolls to the scheduler.
- Submitting a valid `0–5,000` form shows the not-yet-fit message and hides the scheduler.

The HubSpot embed URL is:

`https://meetings-eu1.hubspot.com/alec-mccullough/demo?embed=true`

The loader injects `https://static.hsappstatic.net/MeetingsEmbed/ex/MeetingsEmbedCode.js` the first time the scheduler is shown.

## Editing copy and validation

- Marketing copy, customer names, and the existing Laura Geller revenue sentence live in `src/App.tsx`. Do not add new customer claims, prices, or statistics unless they are supplied and verified.
- Validation rules, personal email domains, and success messages live in `src/lib/demoForm.ts`. Update the matching tests in `src/lib/demoForm.test.ts` and `src/App.test.tsx` when those rules change.
- Colors and layout live in `src/App.css` and `src/index.css`.

## Production build

```bash
npm run build
npm run preview
```

`dist/` is the static output. This repository does not include a deploy workflow. Do not add production deploys from a health-pass change unless that work is requested separately.

## Known limitations

- Lead capture is client-side only. Submitting the form does not send name, email, or phone to HubSpot, email, or any other store.
- There is no privacy notice or consent copy on the form.
- The HubSpot Meetings URL currently embedded on the page returned HTTP 404 during the December 2026 audit. See [`docs/AUDIT-2026-12.md`](docs/AUDIT-2026-12.md).
- Vite 6 is the current supported toolchain in this repo. React 19, Vite 8, and ESLint 9 are available upstream and are listed as follow-up work in the audit.

## License

No license file is committed in this repository.
