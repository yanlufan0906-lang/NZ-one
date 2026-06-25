# API integration notes

Main files changed:

- `src/services/apiClient.js`
  - Reads `VITE_API_BASE_URL` and `VITE_API_TIMEOUT_MS`.
  - Adds request timeout and clearer network/API errors.
  - Saves real login token when API login succeeds.
  - Enters demo fallback only when the backend cannot be reached.

- `src/services/customerApi.js`
  - Uses the customer endpoints from the API documentation.
  - Loads dashboard, wallets, balances, deposits, beneficiaries, cards, transactions and account/KYC data.
  - Maps backend `snake_case` responses into the page/component data shape.
  - Supports partial failures, so one broken endpoint does not break the whole page.

- `src/App.jsx`
  - Initializes fake data first.
  - Replaces each section with API data only when that API call succeeds.
  - Keeps fake/previous data when API is unreachable or an endpoint fails.

- `src/pages/LoginPage.jsx`
  - Login calls the real API.
  - Register and password reset tabs now call API endpoints instead of incorrectly using login logic.
  - Shows the active API base URL on the login card.

How to run:

```bash
npm install
cp .env.example .env
npm run dev
```

Backend default:

```env
VITE_API_BASE_URL=http://127.0.0.1:8080
VITE_API_TIMEOUT_MS=10000
```

Build checked with:

```bash
npm run build
```
