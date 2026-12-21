# JPR Cars — Production Setup Guide

## 1. Environment Variables (Vercel / Server)

Set only these core server variables in your hosting environment (never commit real values):

| Variable | Purpose | Required |
|---|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string (`?sslmode=require`) | Yes (production) |
| `BETTER_AUTH_URL` | Public HTTPS origin of your deployed site (e.g. `https://jprcars.in`) | Yes (production) |
| `BETTER_AUTH_SECRET` | Random 32+ byte secret for signing auth sessions | Yes (production) |
| `ADMIN_EMAIL` | Single email address allowed to activate the initial admin account | Yes (for onboarding) |
| `ADMIN_SETUP_CODE` | Optional one-time setup code for admin onboarding (10+ chars) | Optional |

No external object storage (`S3_*`) or payment gateway (`RAZORPAY_*`) environment variables are required.

## 2. Storage, Documents & Signatures (PostgreSQL)

All persistent application data is stored in Neon PostgreSQL:

- **Vehicle gallery images** are optimized in the browser and stored in `model_images` (`bytea`), validated by MIME allowlist and magic bytes, and served from `/api/images/<id>`. External HTTPS image URLs are also supported.
- **Customer documents** (driving licence & ID) are stored in `documents` (`bytea`) and served exclusively via authenticated owner/admin RPC (`readDocument`).
- **Inspection & accident photographs** are stored in `inspection_photos` (`bytea`) and served exclusively via authenticated owner/admin RPC (`readInspectionPhoto`).
- **Customer signatures** are stored in `handover_sheets.customer_signature_data` and served exclusively via authenticated owner/admin RPC (`getMyBooking` / `opsBooking`).

## 3. Payments (Manual by Default, Optional Razorpay)

- By default, **Razorpay is disabled**. The app supports booking enquiries, manual transfer reference submission by customers, manual payment recording (UPI/cash/bank reference) by administrators, and desk-confirmed bookings.
- When genuine Razorpay credentials are available, an administrator can enable and configure the Key ID and Webhook Secret directly in **Operations → Pricing → Online Payments (Optional Razorpay)**. Secrets are stored in PostgreSQL and never echoed back to the browser.

## 4. Database Baseline

Run migrations `0001` through `0009` against Neon PostgreSQL:

- Migration `0007` deletes any legacy default invite codes or hardcoded desk owners.
- Migration `0008` removes all sample models, vehicles, bookings, reviews, coupons, seasons, and maintenance jobs. Only the **Coimbatore RS Puram physical hub** (`cbe-rspuram`, free pickup) and published rental policies remain active (`₹3,000` deposit, `300 km/24h`, `₹8/extra km`, fuel refill + `₹500`, speed tiers `125` / `126–135` / `>135 km/h`, 18% GST on taxable fare only).
- Migration `0009` adds PostgreSQL `bytea` storage columns to `model_images` and initializes optional `razorpay_settings` as disabled.

## 5. Android APK & AAB Builds (GitHub Actions)

The Capacitor Android project lives in `/android` and `capacitor.config.ts`. To build APK & AAB artifacts automatically in GitHub Actions (`.github/workflows/android-build.yml`), configure these optional repository secrets:

- `CAPACITOR_SERVER_URL`: Live HTTPS URL of the deployed JPR Cars app.
- `ANDROID_KEYSTORE_BASE64`: Base64-encoded `.jks` / `.keystore` upload key (for signed Play Store AAB builds).
- `ANDROID_KEYSTORE_PASSWORD`: Keystore password.
- `ANDROID_KEY_ALIAS`: Key alias.
- `ANDROID_KEY_PASSWORD`: Key password.

Without keystore secrets, the workflow still builds an installable **debug APK** and an **unsigned release AAB** for verification.
