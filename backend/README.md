# Shri Sai Baba API (Cloudflare Workers + Hono + D1 + Cloudinary)

## Local Setup

```powershell
cd backend
npm install
npm run db:migrate:local
npm run dev
```

`npm run dev` starts Wrangler on `http://127.0.0.1:3000`, matching the Vite proxy in `frontend/vite.config.js`.

## Secrets & Credentials

- Local development uses `.dev.vars` (gitignored). Temporary placeholders are already in `.dev.vars` — see `.dev.vars.example` for reference.
- Production deployment:
  1. Create a D1 database: `npx wrangler d1 create shri-sai-baba-db`
  2. Replace `database_id` in `wrangler.jsonc`.
  3. Set secrets:
     ```powershell
     npx wrangler secret put SESSION_SECRET
     npx wrangler secret put CLOUDINARY_CLOUD_NAME
     npx wrangler secret put CLOUDINARY_API_KEY
     npx wrangler secret put CLOUDINARY_API_SECRET
     ```
  4. Apply migrations: `npm run db:migrate:remote`
  5. Deploy: `npm run deploy`

## API Endpoints

### Health
- `GET /api/health` — API, D1, and Cloudinary configuration status.

### Public Website
- `GET /api/site` — Contact settings, locations, and hero content.
- `GET /api/products` — Published products (`?type=` and `?category=` filters).
- `GET /api/products/:idOrSlug` — Single published product.
- `GET /api/team` — Team members.
- `POST /api/inquiries` — Submit customer enquiry.
- `POST /api/visits` — Increment daily visit counter.

### Auth
- `POST /api/auth/signup` — Creates the first admin user (or when `ALLOW_ADMIN_SIGNUP=true`).
- `POST /api/auth/login` — Signs in and sets an `HttpOnly` session cookie (also returns token).
- `POST /api/auth/logout` — Clears session.
- `GET /api/auth/me` — Current authenticated admin.

### Admin (Auth Required)
- `GET /api/admin/overview` — Dashboard counts, recent inquiries, and activity series.
- `GET /api/admin/inquiries` — List/filter inquiries (`?search=`, `?status=`).
- `PATCH /api/admin/inquiries/:id` — Update inquiry status/notes.
- `DELETE /api/admin/inquiries/:id` — Delete inquiry.
- `GET /api/admin/products` — All products (Published + Draft).
- `POST /api/admin/products` — Create product.
- `PATCH /api/admin/products/:id` — Update product or publish/unpublish.
- `DELETE /api/admin/products/:id` — Delete product (and Cloudinary image if stored).
- `GET /api/admin/settings` — Contact, hero content, and notifications.
- `PUT /api/admin/settings` — Save contact, hero content, and/or notifications.
- `POST /api/admin/media/sign` — Generate Web Crypto SHA-1 signed params for direct browser upload to Cloudinary (`purpose`: `product` | `team`).
- `DELETE /api/admin/media` — Destroy a Cloudinary asset by `publicId` and `resourceType`.
- `GET /api/admin/team` — List team members.
- `POST /api/admin/team` — Add team member.
- `PATCH /api/admin/team/:id` — Update team member.
- `DELETE /api/admin/team/:id` — Delete team member.
