# Deployment checklist

- [ ] Replace all demo credentials and generate a strong, unique JWT secret.
- [ ] Create a least-privilege MongoDB Atlas user; test backups and restore.
- [ ] Set exact HTTPS `CLIENT_URL` and `VITE_API_URL`; remove unused origins.
- [ ] Keep `DEMO_MODE=true`; verify every payment screen says no real money is charged.
- [ ] Seed only approved demonstration data; never publish personal test records.
- [ ] Run typecheck, lint, tests, builds and `npm audit` and review all output.
- [ ] Confirm `/health`, SPA fallback, 404 page, receipt printing and CSV export.
- [ ] Validate 320px, keyboard-only, reduced-motion and screen-reader-critical paths.
- [ ] Update canonical, sitemap and Open Graph URLs from `hopebridge.example`.
- [ ] Optimize/self-host licensed images and confirm image attribution/license.
- [ ] Configure HTTPS, monitoring, log retention, alerts and rate-limit observability.
- [ ] Complete legal/privacy/security review before collecting any real personal data.
- [ ] Never enable real payments without provider webhook verification and compliance review.
