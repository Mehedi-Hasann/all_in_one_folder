# ShopNexus — System Architecture

## Overview

ShopNexus is a full-stack e-commerce platform with a **decoupled frontend and backend**:

| Layer    | Stack                                      | Port (dev) |
|----------|--------------------------------------------|------------|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind | 3000       |
| Backend  | Express.js, TypeScript, Prisma             | 5000       |
| Database | PostgreSQL                                 | 5432       |
| Auth     | JWT (access + refresh tokens)              | —          |
| Storage  | Cloudinary (via Multer)                    | —          |
| Payments | Stripe Checkout                            | —          |

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                        │
└─────────────────────────────┬───────────────────────────────────┘
                              │ HTTPS
┌─────────────────────────────▼───────────────────────────────────┐
│              FRONTEND — Next.js (App Router)                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │
│  │  Pages   │ │Components│ │  Hooks   │ │  API Client      │  │
│  │  /app    │ │  /ui     │ │  /hooks  │ │  /lib/api        │  │
│  └──────────┘ └──────────┘ └──────────┘ └────────┬─────────┘  │
└────────────────────────────────────────────────────┼────────────┘
                                                     │ REST + JWT
┌────────────────────────────────────────────────────▼────────────┐
│              BACKEND — Express.js + TypeScript                    │
│  ┌──────────┐ ┌────────────┐ ┌──────────┐ ┌─────────────────┐ │
│  │  Routes  │→│Controllers │→│ Services │→│ Prisma (ORM)    │ │
│  └──────────┘ └────────────┘ └──────────┘ └────────┬────────┘ │
│  ┌──────────┐ ┌────────────┐ ┌──────────┐            │          │
│  │Middleware│ │ Validators │ │  Utils   │            │          │
│  └──────────┘ └────────────┘ └──────────┘            │          │
└──────────────────────────────────────────────────────┼──────────┘
         │                    │                         │
         ▼                    ▼                         ▼
   ┌──────────┐        ┌──────────┐            ┌──────────────┐
   │Cloudinary│        │  Stripe  │            │  PostgreSQL  │
   └──────────┘        └──────────┘            └──────────────┘
```

---

## Repository Layout

```
ShopNexus/
├── frontend/                 # Next.js application
├── backend/                  # Express API server
├── docs/                     # Architecture & API documentation
├── .gitignore
└── README.md
```

---

## Backend Architecture

### Layered Design

```
Request → Route → Middleware → Validator → Controller → Service → Prisma → DB
                                    ↓
                              Error Handler
```

| Layer        | Responsibility                                              |
|--------------|-------------------------------------------------------------|
| **Routes**   | HTTP method + path mapping, mount middleware                |
| **Middleware** | Auth (JWT), RBAC, multer upload, rate limiting            |
| **Validators** | Zod schemas for request body/query/params               |
| **Controllers** | Parse request, call service, send standardized response |
| **Services** | Business logic, transactions, external API calls          |
| **Prisma**   | Data access, relations, migrations                          |

### Folder Structure

```
backend/
├── prisma/
│   ├── schema.prisma         # Data models
│   ├── migrations/           # Auto-generated migrations
│   └── seed.ts               # Seed admin + sample data
├── src/
│   ├── config/
│   │   ├── env.ts            # Typed environment variables
│   │   ├── database.ts       # Prisma client singleton
│   │   ├── cloudinary.ts     # Cloudinary SDK config
│   │   └── stripe.ts         # Stripe SDK config
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── product.controller.ts
│   │   ├── category.controller.ts
│   │   ├── cart.controller.ts
│   │   ├── order.controller.ts
│   │   ├── payment.controller.ts
│   │   ├── upload.controller.ts
│   │   └── user.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── rbac.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── validate.middleware.ts
│   │   └── upload.middleware.ts
│   ├── routes/
│   │   ├── index.ts          # Route aggregator
│   │   ├── auth.routes.ts
│   │   ├── product.routes.ts
│   │   ├── category.routes.ts
│   │   ├── cart.routes.ts
│   │   ├── order.routes.ts
│   │   ├── payment.routes.ts
│   │   ├── upload.routes.ts
│   │   └── user.routes.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── product.service.ts
│   │   ├── category.service.ts
│   │   ├── cart.service.ts
│   │   ├── order.service.ts
│   │   ├── payment.service.ts
│   │   ├── upload.service.ts
│   │   └── user.service.ts
│   ├── validators/
│   │   ├── auth.validator.ts
│   │   ├── product.validator.ts
│   │   ├── category.validator.ts
│   │   ├── cart.validator.ts
│   │   ├── order.validator.ts
│   │   └── user.validator.ts
│   ├── types/
│   │   ├── express.d.ts      # Extend Express Request (user payload)
│   │   └── index.ts
│   ├── utils/
│   │   ├── apiResponse.ts    # Standardized JSON responses
│   │   ├── appError.ts       # Custom error class
│   │   ├── jwt.ts            # Sign / verify tokens
│   │   └── slugify.ts
│   ├── app.ts                # Express app setup
│   └── server.ts             # HTTP server entry point
├── .env.example
├── package.json
└── tsconfig.json
```

### API Endpoints (v1)

| Method | Path                        | Auth     | Role   | Description              |
|--------|-----------------------------|----------|--------|--------------------------|
| POST   | `/api/v1/auth/register`     | —        | —      | Register customer        |
| POST   | `/api/v1/auth/login`        | —        | —      | Login, return JWT        |
| POST   | `/api/v1/auth/refresh`      | Refresh  | —      | Refresh access token     |
| POST   | `/api/v1/auth/logout`       | JWT      | —      | Invalidate refresh token |
| GET    | `/api/v1/products`          | —        | —      | List products (paginated)|
| GET    | `/api/v1/products/:slug`    | —        | —      | Product detail           |
| POST   | `/api/v1/products`          | JWT      | ADMIN  | Create product           |
| PUT    | `/api/v1/products/:id`      | JWT      | ADMIN  | Update product           |
| DELETE | `/api/v1/products/:id`      | JWT      | ADMIN  | Delete product           |
| GET    | `/api/v1/categories`        | —        | —      | List categories          |
| POST   | `/api/v1/categories`        | JWT      | ADMIN  | Create category          |
| GET    | `/api/v1/cart`              | JWT      | CUSTOMER | Get cart               |
| POST   | `/api/v1/cart/items`        | JWT      | CUSTOMER | Add to cart            |
| PATCH  | `/api/v1/cart/items/:id`    | JWT      | CUSTOMER | Update quantity        |
| DELETE | `/api/v1/cart/items/:id`    | JWT      | CUSTOMER | Remove item            |
| POST   | `/api/v1/orders`            | JWT      | CUSTOMER | Create order           |
| GET    | `/api/v1/orders`            | JWT      | CUSTOMER | My orders              |
| GET    | `/api/v1/orders/:id`        | JWT      | BOTH   | Order detail             |
| GET    | `/api/v1/orders/admin/all`  | JWT      | ADMIN  | All orders               |
| PATCH  | `/api/v1/orders/:id/status` | JWT      | ADMIN  | Update order status      |
| POST   | `/api/v1/payments/checkout` | JWT      | CUSTOMER | Stripe checkout session|
| POST   | `/api/v1/payments/webhook`  | Stripe   | —      | Stripe webhook           |
| POST   | `/api/v1/upload`            | JWT      | ADMIN  | Upload image (Cloudinary)|
| GET    | `/api/v1/users/me`          | JWT      | BOTH   | Current user profile     |
| PATCH  | `/api/v1/users/me`          | JWT      | BOTH   | Update profile           |

### RBAC

| Role     | Permissions                                                |
|----------|------------------------------------------------------------|
| CUSTOMER | Browse, cart, checkout, view own orders                    |
| ADMIN    | Full product/category CRUD, upload, view/manage all orders |

Enforced via `rbac.middleware.ts` — checks `req.user.role` against allowed roles per route.

### Data Model (Prisma)

```
User ──┬── Cart ── CartItem ── Product
       ├── Order ── OrderItem ── Product
       └── RefreshToken

Category ── Product
```

**Enums:** `Role` (CUSTOMER, ADMIN), `OrderStatus` (PENDING, PAID, PROCESSING, SHIPPED, DELIVERED, CANCELLED)

> Full schema, flows, and RBAC design: [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md)

---

## Frontend Architecture

### Rendering Strategy

| Route Pattern          | Strategy   | Reason                          |
|------------------------|------------|---------------------------------|
| `/`, `/products`       | SSR/ISR    | SEO, fresh catalog data         |
| `/products/[slug]`     | SSR        | SEO product pages               |
| `/cart`, `/checkout`   | Client     | Interactive, auth-gated         |
| `/admin/**`            | Client     | Auth-gated dashboard            |
| `/account/**`          | Client     | User-specific data              |

### Folder Structure

```
frontend/
├── public/
│   └── images/
├── src/
│   ├── app/
│   │   ├── (shop)/                 # Public storefront layout
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx            # Home
│   │   │   ├── products/
│   │   │   │   ├── page.tsx        # Product listing
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx    # Product detail
│   │   │   ├── cart/
│   │   │   │   └── page.tsx
│   │   │   └── checkout/
│   │   │       ├── page.tsx
│   │   │       └── success/
│   │   │           └── page.tsx
│   │   ├── (auth)/                 # Auth layout (centered card)
│   │   │   ├── layout.tsx
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   │       └── page.tsx
│   │   ├── admin/                  # Admin dashboard
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx            # Dashboard overview
│   │   │   ├── products/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── [id]/
│   │   │   │       └── edit/
│   │   │   │           └── page.tsx
│   │   │   ├── categories/
│   │   │   │   └── page.tsx
│   │   │   └── orders/
│   │   │       ├── page.tsx
│   │   │       └── [id]/
│   │   │           └── page.tsx
│   │   ├── account/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   └── orders/
│   │   │       ├── page.tsx
│   │   │       └── [id]/
│   │   │           └── page.tsx
│   │   ├── layout.tsx              # Root layout
│   │   ├── globals.css
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── ui/                     # Primitives (Button, Input, Card…)
│   │   ├── layout/                 # Header, Footer, Sidebar
│   │   ├── shop/                   # ProductCard, CartItem, Filters
│   │   ├── admin/                  # DataTable, ProductForm, Stats
│   │   └── auth/                   # LoginForm, RegisterForm
│   ├── lib/
│   │   ├── api/                    # Typed API client modules
│   │   │   ├── client.ts           # Axios/fetch wrapper + interceptors
│   │   │   ├── auth.ts
│   │   │   ├── products.ts
│   │   │   ├── cart.ts
│   │   │   ├── orders.ts
│   │   │   └── upload.ts
│   │   ├── auth.ts                 # Token storage helpers
│   │   └── utils.ts                # cn(), formatPrice(), etc.
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   └── useDebounce.ts
│   ├── providers/
│   │   ├── AuthProvider.tsx
│   │   └── CartProvider.tsx
│   ├── types/
│   │   ├── api.ts                  # API response shapes
│   │   ├── product.ts
│   │   ├── order.ts
│   │   └── user.ts
│   └── middleware.ts               # Route protection (admin, auth)
├── .env.example
├── next.config.ts
├── tailwind.config.ts
├── package.json
└── tsconfig.json
```

---

## Cross-Cutting Concerns

### Authentication Flow

```
1. POST /auth/login → { accessToken, refreshToken }
2. Frontend stores tokens (httpOnly cookie or secure storage)
3. API requests include Authorization: Bearer <accessToken>
4. On 401 → POST /auth/refresh → retry original request
5. On refresh failure → redirect to /login
```

### Error Handling

**Backend** — All errors flow through `error.middleware.ts`:

```json
{
  "success": false,
  "message": "Human-readable message",
  "errors": [{ "field": "email", "message": "Invalid email" }]
}
```

**Frontend** — API client intercepts errors, surfaces toast notifications.

### Validation

- **Backend:** Zod schemas in `/validators`, applied via `validate.middleware.ts`
- **Frontend:** React Hook Form + Zod for form validation

### File Upload Flow

```
Admin → POST /upload (multipart) → Multer (memory) → Cloudinary → URL returned → saved on Product
```

### Payment Flow

```
Customer → POST /payments/checkout → Stripe Session URL → redirect
Stripe webhook → POST /payments/webhook → update Order status to PAID
```

---

## Environment Variables

### Backend (`backend/.env`)

```
DATABASE_URL=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
FRONTEND_URL=http://localhost:3000
PORT=5000
NODE_ENV=development
```

### Frontend (`frontend/.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

---

## Development Workflow

```bash
# Terminal 1 — Database
docker compose up -d          # PostgreSQL

# Terminal 2 — Backend
cd backend
npm install
npx prisma migrate dev
npm run dev                   # http://localhost:5000

# Terminal 3 — Frontend
cd frontend
npm install
npm run dev                   # http://localhost:3000
```

---

## Security Checklist

- [x] Password hashing (bcrypt)
- [x] JWT with short-lived access + refresh rotation
- [x] RBAC middleware on protected routes
- [x] Input validation (Zod) on all endpoints
- [x] Helmet + CORS + rate limiting
- [x] Stripe webhook signature verification
- [x] Multer file type/size restrictions
- [x] Prisma parameterized queries (SQL injection safe)
- [x] Environment variable validation at startup

---

## Next Steps

1. Initialize backend with Prisma schema, Express app, and auth module
2. Initialize frontend with Next.js, Tailwind, and API client
3. Implement product catalog (backend + frontend)
4. Implement cart and checkout with Stripe
5. Build admin dashboard
6. Add seed data and Docker Compose for PostgreSQL
