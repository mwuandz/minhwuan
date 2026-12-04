# Premium Christmas UI 2.0

- Hero gradient, card hover/stagger, focus ring, snow drift, reduced motion.
- Favorites persisted locally, favorites filter, empty results, synchronized search.
- Shorter splash, cleanup timers, lazy images, mobile snow cap.
- Cart quantity validation, voucher reset on cart changes, empty catalog handling.
- Public product API strips stock; public order GET endpoints strip delivery data/email/note and mask contact. This is partial privacy mitigation, not authentication.

## Verification
58 TypeScript/TSX source files transpiled without syntax diagnostics using global TypeScript. Full type checking, Next build, browser and live Redis/SePay tests were not possible because dependencies were unavailable. Run npm install, npx tsc --noEmit, npm run build, npm run dev locally. Test payment in a sandbox before production. Keep existing environment variables; no new dependencies added.

## Remaining priorities
Authenticated order lookup, unpredictable order IDs, webhook idempotency and signature validation, atomic voucher redemption, rate limiting, payment configuration validation. Verify catalog version migration behavior before deployment. Test voucher changes while a validation request is in flight.
