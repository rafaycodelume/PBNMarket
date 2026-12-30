# PBN Market

The website is split into two projects.

- `frontend/` contains the Next.js interface.
- `backend/` contains the Express API and order processing.

## Local development

From the project root, start the backend in one terminal:

```powershell
Set-Location backend
npm install
npm run dev
```

Start the frontend in a second terminal:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open http://localhost:3000. The frontend forwards API requests to port 5000 during development. Set BACKEND_URL in the frontend environment if the backend uses another address.

## Production

Run `npm run build` in frontend, then run `npm start` in backend. The backend serves the exported frontend from `frontend/out` and listens on port 5000 by default. Set PORT to use another port.

The API uses PostgreSQL. Set DATABASE_URL to the PostgreSQL connection string in the backend environment. The application creates its tables and indexes on first connection. Configure Stripe, PayPal, or both for online checkout. Stripe uses STRIPE_SECRET_KEY. PayPal uses PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET and PAYPAL_ENV. Set SITE_URL to the public website URL.

The previous local website is retained in `.previous-site/` for recovery.

Existing MongoDB records are not automatically imported into PostgreSQL.
