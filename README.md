# Lanas y Tejidos Medina — Angular 19 SPA

Enterprise-grade rebuild of the "Lanas y Tejidos Medina" e-commerce store as a modern
Angular 19 Single Page Application. Migrates the legacy static HTML/JS catalogue into a
signals-driven app with authentication, role management, a full admin CRUD panel, and a
GitHub-API-backed "serverless" database.

## Tech stack

- **Angular 19** standalone components + lazy-loaded routes
- **Angular Signals** for all reactive state (auth, cart, catalog, toasts)
- **Tailwind CSS** with a warm boutique theme (`--rosa`, `--verde`, `--crema`)
- **Reactive Forms** with client-side validation
- **GitHub Contents API** as a NoSQL database layer (with local fallback)

## Features

### Catalogue & cart
- Dual pricing per product (`unidad` vs `paquete`) with per-card quantity selector `[-] 1 [+]`
- Category filters + live search
- Product detail route `/productos/:id` with description, usage tips and zoomable image
- Slide-out **drawer cart** with animated line-items
- `computed` signals for subtotal, discount, IGV (18%) and total
- **Dual checkout**: (1) WhatsApp Web API deep-link, (2) simulated payment gateway with success screen
- Currency formatted with the native `currency:'PEN'` pipe (`S/.`)

### Authentication & roles
- `AuthService` driven by signals, session persisted in `localStorage`
- Roles: `ROLE_CLIENT` and `ROLE_ADMIN`
- Route guards (`canActivate`) — unauthorized users redirect to `/login`
- **Client dashboard** (`/dashboard/client`): order history, saved addresses, profile, wishlist
- **Admin dashboard** (`/dashboard/admin`): product CRUD table, add/edit form (URL or file upload),
  delete, order log explorer, contact messages, and GitHub connection settings

### Serverless database (GitHub API)
`GithubDbService` reads/writes JSON files in a GitHub repo via the Contents API:
- **GET** categories + products from `data/products.json`
- **PUT** commits on every admin add/edit/delete
- Orders and contact submissions are appended to `data/orders-log.json`
- Falls back to the bundled `public/data/products.json` and `localStorage` when no token is set,
  so the app is fully functional offline / in demo mode

## Getting started

```bash
npm install
npm start          # dev server at http://localhost:4200
```

Other scripts:

```bash
npm run build      # production build
npm test           # unit tests (headless Chrome)
npm run lint       # eslint (angular-eslint)
```

### Demo admin account

```
admin@lanasmedina.com  /  admin123
```

## Connecting the GitHub database (optional)

The app works without any configuration. To make admin CRUD persist to GitHub:

1. Create a fine-grained Personal Access Token with **Contents: Read and write** on the repo.
2. Log in as admin → **Panel Admin → Ajustes GitHub**.
3. Enter owner, repo, branch and the token (stored only in your browser), then **Guardar y conectar**.

Alternatively set defaults in `src/environments/environment.ts` (do not commit real tokens to a
public repo — prefer runtime configuration).

## Project structure

```
src/app/
├── core/
│   ├── models/            # Product, User, Order interfaces
│   ├── services/          # auth, cart, catalog, github-db, order, toast (signals)
│   └── guards/            # authGuard, adminGuard, clientGuard
├── shared/components/     # navbar, footer, cart-drawer, product-card, toast-host
└── pages/                 # home, collections, catalog, product-detail, contact,
                           # auth (login/register), checkout, dashboard (client/admin)
```
