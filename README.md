# AirVault

| Folder | What | Port |
|---|---|---|
| `apps/web` | Public website | 5173 |
| `apps/portal` | Customer panel | 5174 |
| `apps/admin` | Admin panel | 5175 |
| `packages/ui` | Shared components and auth | |
| `api` | Express API + MongoDB | 4000 |

## Run

    npm install
    docker compose up -d mongo          # or use your own MongoDB
    cp api/.env.example api/.env        # then set JWT_SECRET
    npm run dev:api                     # separate terminals:
    npm run dev:web | dev:portal | dev:admin

Create an admin: set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `api/.env`, then `npm run seed:admin -w api`.

Checks: `npm run check`. Sign-in uses an httpOnly cookie, so the apps and the API must share a parent domain in production (for example `app.example.com.au` and `api.example.com.au`).
