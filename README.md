# HopeBridge — NGO Donation Platform

> **Every contribution creates measurable change.**

HopeBridge is a production-minded, mobile-first MERN portfolio project for transparent NGO fundraising experiences. It includes public campaign storytelling, an accessible donation checkout, an intentionally simulated payment gateway, downloadable demo receipts, and a protected operations dashboard.

> **Important:** HopeBridge is a fictional organisation. No real payments are processed, no recurring charges occur, and all campaigns, people, statistics and testimonials are demonstration content.

## Problem and solution

Many fundraising sites ask for trust before demonstrating accountability. HopeBridge connects each call to action to programme allocation, measurable milestones, clear demo-payment states and an auditable admin workflow—without misleading urgency or fabricated certifications.

## Main features

- Twelve public routes with a conversion-focused homepage, six campaign categories, impact stories, contact form and legal pages
- One-time/monthly demo donation selection, custom amounts, donor preferences and a persistent checkout summary
- Idempotent demo payments with successful, failed, cancelled and processing states
- MongoDB demo transactions with `paymentMode: "demo"`, unique transaction IDs and printable receipts
- JWT-protected admin dashboard with campaign CRUD/archive, donations/search/filter/CSV export, contacts/statuses, settings and audit logs
- Helmet, strict CORS, rate limiting, sanitisation, Zod validation, bcrypt hashing and safe error responses
- Responsive layouts, keyboard focus, semantic landmarks, reduced-motion support and accessible status/error feedback
- Sitemap, robots, Open Graph metadata, canonical URL, lazy images and route-split admin bundle

## Stack

React, Vite, TypeScript, Tailwind CSS, React Router, Node.js, Express, MongoDB/Mongoose, Zod, JWT, bcrypt, Vitest, Testing Library and Supertest.

## Local setup

Requirements: Node.js 20+, npm 10+, and MongoDB 7+ (or MongoDB Atlas).

```bash
git clone <your-repository-url>
cd hopebridge-ngo-donation-platform
npm install
cp .env.example backend/.env
```

On Windows PowerShell use `Copy-Item .env.example backend/.env`. Update `MONGODB_URI`, use a fresh 32+ character `JWT_SECRET`, and keep `DEMO_MODE=true`. The frontend reads safe Vite values from its environment or built-in localhost defaults.

```bash
npm run seed
npm run dev
```

Frontend: `http://localhost:5173` · API: `http://localhost:4000` · Health: `http://localhost:4000/health`

## Demo admin credentials

- Email: `admin@hopebridge.demo`
- Password: `HopeBridgeDemo123!`

These credentials are portfolio demonstration defaults created by the seed script. Change them before any publicly accessible deployment. They are shown on the login page only when `VITE_DEMO_MODE=true`.

## Demo payment instructions

Open a campaign, choose **Donate**, complete the form, then select one of the explicit test outcomes. Successful simulation saves the donation, increments the campaign exactly once, generates a `HBD-...` transaction ID and enables a printable receipt. Failed/cancelled states offer a retry. No card, UPI or bank credentials are requested.

## Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run audit
npm run seed
```

## Environment variables

See [`.env.example`](.env.example). Backend variables configure MongoDB, JWT, CORS, port and demo credentials. `VITE_API_URL` and `VITE_SITE_URL` configure browser-visible URLs; never put secrets in `VITE_*` variables.

## Deployment

### Frontend on Vercel

1. Import the repository and set root directory to `frontend`.
2. Build command: `npm run build`; output directory: `dist`.
3. Set `VITE_API_URL=https://<render-service>/api`, `VITE_SITE_URL=<vercel-url>`, and `VITE_DEMO_MODE=true`.
4. `vercel.json` supplies SPA fallback routing.

### Backend on Render

1. Create a Node web service with root directory `backend`.
2. Build: `npm install && npm run build`; start: `npm start`.
3. Configure every backend environment variable. Set `CLIENT_URL` to the exact Vercel origin and health path to `/health`.
4. Allow the Render service through MongoDB Atlas network access and create a least-privilege database user.

Review [Deployment checklist](docs/DEPLOYMENT_CHECKLIST.md) before launch.

## Security notes

The repository contains no real secrets. Controls included here are a baseline, not a claim of complete security. Before real use, perform threat modelling, dependency and penetration testing, privacy/legal review, logging/monitoring setup, backup/restore tests and payment-provider compliance work. JWTs use browser local storage in this portfolio build; a production deployment should prefer short-lived access tokens with securely configured, HttpOnly refresh cookies and CSRF protections.

## Image sources

All campaign, impact-story and hero visuals are locally stored AI-generated WebP demo assets. They do not depict actual beneficiaries and require no external attribution. Generation and usage details are recorded in [image credits](docs/IMAGE_CREDITS.md).

## Known limitations

- Payments and monthly frequency are simulations; no Stripe/Razorpay webhook or recurring billing exists.
- Remote images need network access and are not transformed by a dedicated image CDN in local development.
- Receipts are print-to-PDF HTML and are not tax-deduction certificates.
- Demo metrics and testimonials do not represent a real organisation.
- Production email delivery, password reset, MFA, media upload and pagination are intentionally out of scope.

## Future Stripe/Razorpay plan

The demo-payment transition is isolated in `backend/src/services/payment.ts`. A real integration should add a provider interface, create provider-side intents/orders on the server, verify signed webhooks, map provider IDs to the idempotency key, update campaign totals only from verified webhook events, add reconciliation/refund jobs, store no raw payment credentials, and complete provider/legal/PCI review. Demo and live modes should remain mutually exclusive and visibly labelled.

## Screenshots

Replace these placeholders with optimized WebP screenshots after publishing the approved demo. Do not capture personal donor information.

### Live demo

**URL:** _Add the approved production URL after deployment._

### Public website

![Public website screenshot placeholder](docs/screenshots/public-website-placeholder.svg)

### Donation checkout

![Donation checkout screenshot placeholder](docs/screenshots/donation-checkout-placeholder.svg)

### Payment result

![Demo payment result screenshot placeholder](docs/screenshots/payment-result-placeholder.svg)

### Admin dashboard

![Admin dashboard screenshot placeholder](docs/screenshots/admin-dashboard-placeholder.svg)

## Public demo safety and reset

With `DEMO_MODE=true`, authenticated admin mutation routes return `403` and the UI disables save, archive, settings and message-status controls. There is no endpoint for changing admin credentials. To restore local demonstration data, first confirm that `MONGODB_URI` points to an intended demo-only database, then run:

```bash
npm run reset:demo
```

This command replaces data in the configured database. Never point it at a production or shared database.

## Portfolio case study

HopeBridge demonstrates discovery-to-donation UX, trustworthy conversion design, accessible responsive React architecture, transactional data integrity, role-protected operations, payment-provider-ready service boundaries and deployment documentation. It is relevant evidence for NGO, charity, campaign, landing-page, payment-flow and dashboard engagements.

## License

MIT. See [LICENSE](LICENSE).
