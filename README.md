# Shri Sai Baba

This workspace contains a React/Vite frontend and a Node.js/Express API written
in TypeScript.

## Frontend

The landing page includes the stone collections, company story, responsive
navigation, collection filters, and an enquiry form. The enquiry form opens a
visitor's email app when `VITE_CONTACT_EMAIL` is configured; it does not send
messages directly from the browser. Product images are stored under
`frontend/public/images`; collection image paths are listed in
`frontend/src/App.jsx` so they can later be replaced with admin-managed data.

```powershell
cd frontend
npm install
npm run dev
```

The Vite development server proxies `/api` requests to the backend at
`http://127.0.0.1:3000`. Set `VITE_API_BASE_URL` in a local `.env` file if the
frontend should call a different API base URL. Set `VITE_CONTACT_EMAIL` in
`frontend/.env` to enable email enquiries.

Feature code is organized under `frontend/src/components`, `pages`, `admin`,
`products`, and `services`.

## Backend

```powershell
cd backend
npm install
npm run dev
```

The API currently exposes `GET /api/health`. Run `npm run build` to compile,
`npm start` to run the compiled server, and `npm run typecheck` to check its
TypeScript source. The database migrations folder is reserved; no database
driver or schema has been configured yet.
