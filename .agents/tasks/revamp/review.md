# Design & Security Revamp — Review

**Commits reviewed:** `1be26b1` (feat) + `d0cf558` (fix: B1 B2 B3)  
**Build evidence:** `npm run type-check` ✓ · `npm run lint` ✓ · `npm run build` ✓ (27 static pages, exit 0, recorded in both commit messages)

---

## Requirement-by-Requirement Findings

### 1. Font Loading
- `src/app/layout.tsx`: `DM_Sans` and `Fraunces` imported from `next/font/google` with `variable` props `--font-dm-sans` / `--font-fraunces`. Both variables applied to `<html>` via `className`. ✅
- `src/app/globals.css`: No `@import` for Google Fonts present. ✅
- `:root` in `globals.css` declares `--font-sans` and `--font-display` referencing those CSS variables. ✅

### 2. Flat sections
- No `bg-gradient-to-*` found in any component file under `src/components/`. ✅
- Sections in `HomeClient.tsx` use `bg-white border-b border-[var(--fl-border)]`. ✅

### 3. tailwind.config.ts
- `finish.yellow`, `finish.red`, `finish.red-dark`, `finish.red-light` — absent from the config. ✅
- `backgroundImage` block entirely absent. ✅
- `fontFamily.display` present, pointing to `var(--font-fraunces)`. ✅

### 4. globals.css
- `.skeleton` uses `@apply animate-pulse bg-[var(--fl-gray-light)] rounded` — shimmer gradient gone. ✅
- `.finish-section-bar` class absent from the file. ✅

### 5. HomeClient.tsx
- Quick actions: plain `<Link>` list items with a `→` Unicode arrow; no icon prefixes. ✅
- Stats grid (`countriesServed`, `parcelsYear`, `employeesWordwide`): removed; replaced with one honest sentence about scope. ✅
- Service pillars: `border-l-2 border-[var(--fl-orange)]` accent with functional icons (`Plane`, `Ship`, `Truck`) — no colored-square decorative icons. ✅

### 6. CountryRateSelector.tsx
- Dark header bar: absent (plain white `px-6 py-5 border-b` header instead). ✅
- `shadow-xl`: absent. ✅
- Result card: `className="p-5 bg-white border-t border-[var(--fl-border)]"` — border-t separator present. ✅

### 7. PublicFooter.tsx
- Duplicate CTA card: absent. ✅
- Bullet dot column headers: absent. ✅
- Fake ICAO badge: absent. ✅

### 8. PublicHeader.tsx
- Nav icon prefixes: absent (Track / Services / Customer portal links have no icon). ✅
- Active state: `border-b-2 border-finish-orange` underline. ✅
- CTA button: text `"Submit shipment"` (sentence case), `rounded` class (Tailwind default = 4px; `borderRadius` in config only extends, does not override `DEFAULT`). ✅
- Mobile drawer eyebrow chip: absent. ✅
- WhatsApp link: present in mobile drawer, conditional on `whatsappHref` (derived from `siteConfig.whatsappNumber`). ✅

### 9. site.ts
- `whatsappNumber`, `whatsappMessage`, `instagramUrl`, `facebookUrl`, `twitterUrl` fields added to both the interface and the `siteConfig` object, reading from `process.env`. ✅

### 10. .env.example
- `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_WHATSAPP_MESSAGE`, `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_FACEBOOK_URL`, `NEXT_PUBLIC_TWITTER_URL`, `INTERNAL_NOTIFY_TOKEN` — all present. ✅

### 11. Hero
- Auto-rotating slider removed. ✅
- Split layout: left column `md:w-[55%]` with text + tracking form; right column `absolute right-0 … w-[45%]` with `hero1.jpg`, hidden on mobile. ✅
- Scroll shrink: `scrolled` state via `window.scroll` listener toggles `min-h-[280px]` ↔ `min-h-[520px]` with `transition-[min-height]`. ✅

### 12. i18n.ts
- `en.heroTitle` = `'International Air Freight. Delivered.'` ✅

### 13. /access route
- `src/app/access/page.tsx`: created, dark form, uses `useAuth().login()` and redirects to `/admin`. ✅
- `src/app/admin/login/page.tsx`: calls `notFound()` — returns 404, concealing the real admin URL. ✅

### 14. not-found.tsx
- Yellow/red header strip: absent; plain `bg-slate-950` bar used. ✅
- 404 digit: `text-[var(--fl-orange)]`. ✅

### 15. Security 6a — verify-payment authenticateAdmin guard
- `src/app/api/shipments/[tracking]/verify-payment/route.ts`: defines and calls `authenticateAdmin()` before any business logic; returns 401 on failure. ✅

### 16. Security 6b — notify INTERNAL_NOTIFY_TOKEN check
- After fix commit `d0cf558`: `if (!internalToken || req.headers.get('x-internal-token') !== internalToken)` — fails closed when token is unset. ✅

### 17. Security 6c — jwt.ts throws in production when JWT_SECRET missing
- `getSecretKey()` throws `Error('[AUTH] JWT_SECRET must be set in production.')` when `NODE_ENV === 'production'` and `JWT_SECRET` absent. ✅

### 18. Security 6d — constants.ts ADMIN_CREDENTIALS password default is `''`
- `password: process.env.ADMIN_PASSWORD || ''` — empty string default. ✅

### 19. Security 6e — supabase-client.ts throws in production when SUPABASE_SERVICE_ROLE_KEY missing
- After fix commit `d0cf558`: `getSupabaseAdmin()` is a lazy factory that throws `Error('[SUPABASE] SUPABASE_SERVICE_ROLE_KEY is not set …')` in production when key absent. The `supabaseAdmin` Proxy export proxies every property access through `getSupabaseAdmin()`, so the throw triggers at request time. All existing callers (`settings.ts`, `shipping-rates.ts`, `storage.ts`, `supabase.ts`) import via proxy and are unaffected. ✅

### 20. Security 6f — rateLimit.ts exists; applied to auth/login, notify, track
- `src/lib/rateLimit.ts`: in-memory store, `rateLimit(key, maxRequests, windowMs)`. ✅
- `auth/login`: `rateLimit(`login:${ip}`, 5, 15 * 60 * 1000)` — 5 per 15 min. ✅
- `notify`: `rateLimit(`notify:${ip}`, 10, 60 * 1000)` — 10 per min. ✅
- `track/[id]`: `rateLimit(`track:${ip}`, 60, 60 * 1000)` — 60 per min. ✅

### 21. Security 6g — next.config.js CSP + security headers
- `Content-Security-Policy` with `default-src`, `script-src`, `style-src`, `img-src`, `font-src`, `connect-src`, `frame-ancestors 'none'`. ✅
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy` all present. ✅
- Note: `script-src` includes `'unsafe-inline'` which is a known trade-off for Next.js inline scripts. This is an existing framework constraint, not a regression introduced by this change.

### 22. Security 6h — invoiceTemplates.ts esc() and user fields wrapped
- `esc()` function defined at top of file; escapes `&`, `<`, `>`, `"`, `'`. ✅
- All user-supplied fields in both `getFinishExpressInvoiceHtml` and `getCommercialInvoiceHtml` are wrapped: `sender.name`, `sender.address`, `sender.city`, `sender.state`, `sender.postalCode`, `sender.country`, `sender.email`, `sender.phone`, `receiver.*`, `consignment.trackingNumber`, `invoice.signatureData`, `p.description`, `p.hsTariffCode`, `receiver.email`, `receiver.phone`, `invoice.declarationName`. ✅

### 23. Build passes
- Both commit messages record `npm run build (exit 0)` and `npm run build (exit 0, 27 static pages generated)`. ✅

---

## Verdict

No blockers found. All 23 requirement areas are satisfied. The two prior-pass blockers (B1 supabase lazy-throw, B2 notify fails-open, B3 admin/login redirect leaking URL) are resolved in `d0cf558`.
