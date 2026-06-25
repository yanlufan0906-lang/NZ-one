# NZ One Customer Web

React + Vite + Ant Design customer-facing fintech portal.

This version is wired to the NZ One Rust/Axum API contract from `API_DOCUMENTATION.md` and keeps the previous demo data as a safe fallback. The app now tries the real API first; if the API is unreachable, times out, or one endpoint fails, the UI keeps the existing data instead of breaking.

## API configuration

Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Default local API:

```env
VITE_API_BASE_URL=http://127.0.0.1:8080
VITE_API_TIMEOUT_MS=10000
```

For LAN/mobile testing, run the backend with `NZONE_API_HOST=0.0.0.0` and set `VITE_API_BASE_URL` to your machine IP, for example:

```env
VITE_API_BASE_URL=http://10.0.0.25:8080
```

## Run

```bash
npm install
npm run dev
```

If PowerShell blocks npm scripts, use:

```bash
npm.cmd install
npm.cmd run dev
```

## Build check

```bash
npm run build
```

The current project builds successfully. Vite may show a large chunk warning because Ant Design is bundled into the main app; that is a performance warning, not a compile error.

## What was connected

The API layer is in `src/services/`:

- `apiClient.js` — base URL, request timeout, token storage, Authorization header, JSON error handling, network-error normalization, demo-mode helper.
- `customerApi.js` — customer endpoint functions for login, register, password reset, dashboard, wallets, deposits, beneficiaries, withdrawals, FX, transfers, cards, transactions and KYC/account data.
- `apiAdapters.js` — converts backend `snake_case` fields into the UI shape that the existing components already use.
- `apiTypes.js` — JSDoc reference for the core request/response types from the interface document.

Connected customer endpoints include:

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register/email`
- `POST /api/v1/auth/password-reset/request`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/dashboard/summary`
- `GET, POST /api/v1/accounts/wallets`
- `GET /api/v1/accounts/balances`
- `GET, POST /api/v1/accounts/deposits`
- `GET, POST /api/v1/accounts/beneficiaries`
- `GET, POST /api/v1/accounts/withdrawals`
- `POST /api/v1/accounts/fx/quote`
- `POST /api/v1/accounts/fx/conversions`
- `POST /api/v1/transfers/internal`
- `GET, POST /api/v1/cards`
- `POST /api/v1/cards/{card_id}/freeze`
- `POST /api/v1/cards/{card_id}/unfreeze`
- `POST /api/v1/cards/{card_id}/online-payments`
- `GET /api/v1/transactions`
- `GET /api/v1/kyc/personal-profile`
- `GET /api/v1/kyc/documents`
- `GET /api/v1/kyc/selfie-verification`
- `GET /api/v1/kyc/address-proof`
- `GET /api/v1/kyc/level`
- `GET /api/v1/auth/sessions`
- `GET /api/v1/auth/trusted-devices`

## Fallback behaviour

- Login first calls `POST /api/v1/auth/login`.
- If the backend cannot be reached, the app enters demo fallback mode and keeps the fake data.
- If the backend returns API validation errors such as `400` or `401`, those errors are shown on the login form instead of silently entering demo mode.
- After login, dashboard/wallet/cards/transactions/KYC data are loaded from the API independently. If one endpoint fails, only that part keeps the previous data/fake data and the top warning explains which request failed.
- Empty arrays from a successful API response are treated as real API data. Fake data is only kept when the API call fails or the app is in demo mode.

## Notes

The interface document lists many endpoints but does not provide detailed response examples for every list/detail API. The adapters therefore accept common backend shapes such as arrays, `{ items: [] }`, `{ data: [] }`, `{ wallets: [] }`, `{ cards: [] }`, etc. If your backend returns a stricter or different shape, adjust only `src/services/apiAdapters.js` rather than changing page components.
