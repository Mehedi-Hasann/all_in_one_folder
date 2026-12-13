# ShopNexus — Full System Architecture

> Simple, production-grade design for a decoupled e-commerce platform.

---

## 1. System Overview

```
┌──────────────┐     REST/JSON      ┌──────────────┐     Prisma      ┌────────────┐
│   Next.js    │ ◄──────────────►  │   Express    │ ◄────────────► │ PostgreSQL │
│  (port 3000) │   Bearer JWT      │  (port 5000) │                  └────────────┘
└──────────────┘                    └──────┬───────┘
                                           │
                              ┌────────────┼────────────┐
                              ▼            ▼            ▼
                         Cloudinary     Stripe      (Multer)
```

| Concern | Choice | Why |
|---------|--------|-----|
| Frontend / Backend split | Separate apps | Independent deploy, clear API contract |
| Auth | JWT access (15m) + refresh (7d) | Stateless API, revocable sessions |
| RBAC | 2 roles only: `CUSTOMER`, `ADMIN` | Simple, no over-engineering |
| Payments | Stripe Checkout + webhooks | PCI-compliant, minimal custom code |
| Images | Multer → Cloudinary | No local file storage in production |

---

## 2. Frontend Architecture (Next.js App Router)

### 2.1 Route Map

```
src/app/
├── layout.tsx                  # Root: fonts, providers, toaster
├── globals.css
├── not-found.tsx
│
├── (shop)/                     # Route group — shared Header/Footer
│   ├── layout.tsx
│   ├── page.tsx                # GET /           — hero + featured products
│   ├── products/
│   │   ├── page.tsx            # GET /products   — catalog + filters
│   │   └── [slug]/page.tsx     # GET /products/x — product detail
│   ├── cart/page.tsx           # GET /cart       — cart (client)
│   └── checkout/
│       ├── page.tsx            # GET /checkout   — shipping + pay
│       └── success/page.tsx    # GET /checkout/success
│
├── (auth)/                     # Centered card layout
│   ├── layout.tsx
│   ├── login/page.tsx
│   └── register/page.tsx
│
├── admin/                      # ADMIN only
│   ├── layout.tsx              # Sidebar nav
│   ├── page.tsx                # Stats dashboard
│   ├── products/...
│   ├── categories/page.tsx
│   └── orders/...
│
└── account/                    # Authenticated CUSTOMER
    ├── layout.tsx
    ├── page.tsx                # Profile
    └── orders/...
```

### 2.2 Rendering Strategy

| Route | Render | Data source |
|-------|--------|-------------|
| `/`, `/products`, `/products/[slug]` | **Server Component** (SSR) | `fetch()` to API at request time |
| `/cart`, `/checkout` | **Client Component** | `CartProvider` + API on interaction |
| `/admin/**` | **Client Component** | API via authenticated client |
| `/account/**` | **Client Component** | API via authenticated client |
| `/login`, `/register` | **Client Component** | Form submit → API |

### 2.3 Frontend Layers

```
┌─────────────────────────────────────────────────────────┐
│  Pages (app/)          — route entry, data fetching     │
├─────────────────────────────────────────────────────────┤
│  Components            — UI by domain (shop/admin/auth) │
├─────────────────────────────────────────────────────────┤
│  Providers             — AuthProvider, CartProvider     │
├─────────────────────────────────────────────────────────┤
│  Hooks                 — useAuth, useCart               │
├─────────────────────────────────────────────────────────┤
│  lib/api/              — typed API modules + client    │
├─────────────────────────────────────────────────────────┤
│  middleware.ts         — cookie check, route redirects  │
└─────────────────────────────────────────────────────────┘
```

### 2.4 API Client (`lib/api/client.ts`)

- Axios instance with `baseURL = NEXT_PUBLIC_API_URL`
- Request interceptor: attach `Authorization: Bearer <accessToken>` from cookie
- Response interceptor: on `401` → call `/auth/refresh` → retry once → else redirect `/login`
- All modules (`auth.ts`, `products.ts`, etc.) use this client

### 2.5 Token Storage

| Token | Storage | Reason |
|-------|---------|--------|
| `accessToken` | `httpOnly` cookie (set by API route proxy) or `localStorage`* | Sent on every API call |
| `refreshToken` | `httpOnly` cookie | Not accessible to JS (XSS-safe) |

\* For simplicity in v1, `localStorage` for access token is acceptable; upgrade to httpOnly cookies via Next.js API route proxy for production hardening.

### 2.6 Next.js Middleware (`middleware.ts`)

```typescript
// Pseudocode
const protectedRoutes = ["/cart", "/checkout", "/account"];
const adminRoutes = ["/admin"];

if (protectedRoutes.match && !accessToken) → redirect /login
if (adminRoutes.match && role !== "ADMIN") → redirect /
```

---

## 3. Backend Architecture (Express Modules)

### 3.1 Request Pipeline

```
HTTP Request
    │
    ▼
┌─────────────┐
│   Helmet    │  Security headers
│   CORS      │  Allow FRONTEND_URL
│ Rate limit  │  100 req / 15 min per IP
└──────┬──────┘
       ▼
┌─────────────┐
│   Router    │  /api/v1/*
└──────┬──────┘
       ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  validate   │ ──► │ authenticate│ ──► │    rbac     │  (optional chain)
│  (Zod)      │     │  (JWT)      │     │  (roles)    │
└──────┬──────┘     └─────────────┘     └─────────────┘
       ▼
┌─────────────┐
│ Controller  │  Thin: extract req → call service → send response
└──────┬──────┘
       ▼
┌─────────────┐
│  Service    │  Business logic, Prisma transactions, Stripe/Cloudinary
└──────┬──────┘
       ▼
┌─────────────┐
│   Prisma    │  PostgreSQL
└─────────────┘
       │ (on error)
       ▼
┌─────────────┐
│ errorHandler│  Standardized JSON error response
└─────────────┘
```

### 3.2 Module Map

Each domain is a self-contained trio: **routes → controller → service** (+ validator).

| Module | Routes file | Responsibility |
|--------|-------------|----------------|
| **auth** | `auth.routes.ts` | Register, login, refresh, logout |
| **user** | `user.routes.ts` | Profile read/update |
| **product** | `product.routes.ts` | CRUD, list with pagination/filters |
| **category** | `category.routes.ts` | CRUD, list |
| **cart** | `cart.routes.ts` | Get cart, add/update/remove items |
| **order** | `order.routes.ts` | Create order, list, status update |
| **payment** | `payment.routes.ts` | Stripe checkout session, webhook |
| **upload** | `upload.routes.ts` | Multer → Cloudinary URL |

### 3.3 Standard API Response

```typescript
// Success
{ success: true, data: T, message?: string }

// Paginated
{ success: true, data: T[], meta: { page, limit, total, totalPages } }

// Error
{ success: false, message: string, errors?: { field, message }[] }
```

### 3.4 Error Classes

| HTTP | When |
|------|------|
| 400 | Validation failed (Zod) |
| 401 | Missing/invalid/expired token |
| 403 | Valid token, wrong role |
| 404 | Resource not found |
| 409 | Conflict (duplicate email, out of stock) |
| 500 | Unhandled server error |

---

## 4. Database Schema (Prisma)

### 4.1 ER Diagram

```
┌──────────┐       ┌──────────┐       ┌──────────┐
│ Category │──1:N─►│ Product  │◄─N:1──│ CartItem │
└──────────┘       └────┬─────┘       └────┬─────┘
                        │                    │
                        │               ┌────▼─────┐
                        │               │   Cart   │
                        │               └────┬─────┘
                        │                    │ 1:1
                   ┌────▼─────┐         ┌────▼─────┐
                   │OrderItem │◄──N:1───│   User   │
                   └────┬─────┘         └────┬─────┘
                        │                    │
                   ┌────▼─────┐         ┌────▼──────────┐
                   │  Order   │         │ RefreshToken  │
                   └──────────┘         └───────────────┘
```

### 4.2 Full Schema

See `backend/prisma/schema.prisma` for the implementation-ready schema.

### 4.3 Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Prices stored as **Int** (cents) | Avoid floating-point rounding |
| `Product.slug` unique | SEO-friendly URLs |
| `OrderItem` snapshots `price` + `name` | Price/name at purchase time preserved |
| `Cart` 1:1 with `User` | One active cart per user |
| `RefreshToken` in DB | Revocable sessions on logout |
| `Order.stripeSessionId` | Link order to Stripe Checkout |
| Soft fields: `Product.isActive` | Hide without deleting |

### 4.4 Indexes

- `User.email` — unique lookup on login
- `Product.slug` — unique lookup on detail page
- `Product.categoryId` — filter by category
- `Order.userId` — list user orders
- `Order.status` — admin filter
- `RefreshToken.token` — refresh lookup

---

## 5. API Flow

### 5.1 Public Catalog Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js (SSR)
    participant A as Express API
    participant D as PostgreSQL

    B->>N: GET /products?category=shoes&page=1
    N->>A: GET /api/v1/products?category=shoes&page=1
    A->>D: SELECT products WHERE isActive=true
    D-->>A: rows + count
    A-->>N: { success, data, meta }
    N-->>B: HTML with product grid
```

### 5.2 Add to Cart Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant F as Frontend (client)
    participant A as Express API
    participant D as PostgreSQL

    B->>F: Click "Add to Cart"
    F->>A: POST /api/v1/cart/items { productId, quantity }
    Note over A: authenticate + rbac(CUSTOMER)
    A->>D: Upsert CartItem (check stock)
    D-->>A: updated cart
    A-->>F: { success, data: cart }
    F-->>B: Update cart badge
```

### 5.3 Checkout & Payment Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant F as Frontend
    participant A as Express API
    participant S as Stripe
    participant D as PostgreSQL

    B->>F: Click "Pay Now"
    F->>A: POST /api/v1/orders { shippingAddress }
    A->>D: Create Order (PENDING) from cart, decrement stock
    A->>S: Create Checkout Session
    S-->>A: session.url
    A-->>F: { checkoutUrl }
    F->>S: Redirect to Stripe
    S-->>B: Payment UI
    B->>S: Complete payment
    S->>A: POST /api/v1/payments/webhook (checkout.session.completed)
    A->>D: Order.status = PAID, clear cart
    S-->>B: Redirect to /checkout/success
```

### 5.4 Admin Product Create Flow

```mermaid
sequenceDiagram
    participant A as Admin UI
    participant API as Express API
    participant C as Cloudinary
    participant D as PostgreSQL

    A->>API: POST /api/v1/upload (image file)
    Note over API: authenticate + rbac(ADMIN) + multer
    API->>C: Upload buffer
    C-->>API: { url, publicId }
    API-->>A: { imageUrl }

    A->>API: POST /api/v1/products { name, price, categoryId, imageUrl, ... }
    Note over API: validate + rbac(ADMIN)
    API->>D: INSERT product (slug auto-generated)
    D-->>API: product
    API-->>A: { success, data: product }
```

### 5.5 Complete Endpoint Reference

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/auth/register` | — | — | Create CUSTOMER account |
| POST | `/auth/login` | — | — | Return access + refresh tokens |
| POST | `/auth/refresh` | refresh | — | Rotate access token |
| POST | `/auth/logout` | JWT | any | Delete refresh token |
| GET | `/users/me` | JWT | any | Current user profile |
| PATCH | `/users/me` | JWT | any | Update name, phone |
| GET | `/products` | — | — | List (page, limit, category, search) |
| GET | `/products/:slug` | — | — | Single product |
| POST | `/products` | JWT | ADMIN | Create product |
| PUT | `/products/:id` | JWT | ADMIN | Update product |
| DELETE | `/products/:id` | JWT | ADMIN | Soft-delete (isActive=false) |
| GET | `/categories` | — | — | List all |
| POST | `/categories` | JWT | ADMIN | Create category |
| PUT | `/categories/:id` | JWT | ADMIN | Update category |
| DELETE | `/categories/:id` | JWT | ADMIN | Delete (if no products) |
| GET | `/cart` | JWT | CUSTOMER | Get cart with items |
| POST | `/cart/items` | JWT | CUSTOMER | Add item |
| PATCH | `/cart/items/:id` | JWT | CUSTOMER | Update quantity |
| DELETE | `/cart/items/:id` | JWT | CUSTOMER | Remove item |
| POST | `/orders` | JWT | CUSTOMER | Create order from cart |
| GET | `/orders` | JWT | CUSTOMER | My orders |
| GET | `/orders/:id` | JWT | any* | Order detail |
| GET | `/orders/admin/all` | JWT | ADMIN | All orders (filter by status) |
| PATCH | `/orders/:id/status` | JWT | ADMIN | Update status |
| POST | `/payments/checkout` | JWT | CUSTOMER | Create Stripe session |
| POST | `/payments/webhook` | Stripe sig | — | Handle payment events |
| POST | `/upload` | JWT | ADMIN | Upload image |

\* CUSTOMER can only view own orders; ADMIN can view any. Enforced in service layer.

---

## 6. Authentication Flow

### 6.1 Token Structure

**Access Token (JWT, 15 min)**

```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "role": "CUSTOMER",
  "iat": 1710000000,
  "exp": 1710000900
}
```

**Refresh Token (JWT, 7 days)** — stored hashed in `RefreshToken` table.

### 6.2 Register Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant A as API
    participant D as DB

    C->>A: POST /auth/register { email, password, name }
    A->>A: Validate (Zod), hash password (bcrypt, 12 rounds)
    A->>D: Create User (role=CUSTOMER) + empty Cart
    D-->>A: user
    A->>A: Sign access + refresh tokens
    A->>D: Store refresh token hash
    A-->>C: { accessToken, refreshToken, user }
```

### 6.3 Login Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant A as API
    participant D as DB

    C->>A: POST /auth/login { email, password }
    A->>D: Find user by email
    A->>A: bcrypt.compare(password, hash)
    alt invalid credentials
        A-->>C: 401 Unauthorized
    end
    A->>A: Sign access + refresh tokens
    A->>D: Store refresh token hash
    A-->>C: { accessToken, refreshToken, user }
```

### 6.4 Token Refresh Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant A as API
    participant D as DB

    C->>A: API call with expired access token
    A-->>C: 401
    C->>A: POST /auth/refresh { refreshToken }
    A->>A: Verify refresh JWT
    A->>D: Find RefreshToken by hash
    alt token revoked or not found
        A-->>C: 401 → redirect login
    end
    A->>A: Sign new access token
    A->>D: Rotate refresh token (delete old, insert new)
    A-->>C: { accessToken, refreshToken }
    C->>A: Retry original request
```

### 6.5 Logout Flow

```
Client → POST /auth/logout (Bearer accessToken + refreshToken body)
       → Server deletes RefreshToken row from DB
       → Client clears stored tokens
```

### 6.6 Auth Middleware Chain

```typescript
// authenticate middleware
1. Extract Bearer token from Authorization header
2. jwt.verify(accessToken, JWT_ACCESS_SECRET)
3. Attach { id, email, role } to req.user
4. On failure → throw AppError(401)

// Optional: authenticateRefresh (for /auth/refresh)
1. Extract refresh token from body
2. jwt.verify(refreshToken, JWT_REFRESH_SECRET)
3. Lookup hashed token in DB
```

---

## 7. RBAC Flow

### 7.1 Role Matrix

| Resource / Action | CUSTOMER | ADMIN | Public |
|-------------------|:--------:|:-----:|:------:|
| View products | ✓ | ✓ | ✓ |
| Manage products | ✗ | ✓ | ✗ |
| Manage categories | ✗ | ✓ | ✗ |
| Upload images | ✗ | ✓ | ✗ |
| Cart operations | ✓ | ✗ | ✗ |
| Create order | ✓ | ✗ | ✗ |
| View own orders | ✓ | — | ✗ |
| View all orders | ✗ | ✓ | ✗ |
| Update order status | ✗ | ✓ | ✗ |
| View/update profile | ✓ | ✓ | ✗ |

> ADMIN does not use the cart/checkout — enforced by `rbac("CUSTOMER")` on those routes.

### 7.2 RBAC Middleware

```typescript
// rbac.middleware.ts
function rbac(...allowedRoles: Role[]) {
  return (req, res, next) => {
    if (!req.user) throw AppError(401, "Not authenticated");
    if (!allowedRoles.includes(req.user.role)) {
      throw AppError(403, "Insufficient permissions");
    }
    next();
  };
}

// Usage in routes
router.post("/products", authenticate, rbac("ADMIN"), validate(createProduct), productController.create);
router.get("/cart", authenticate, rbac("CUSTOMER"), cartController.get);
router.get("/orders/:id", authenticate, orderController.getById); // ownership check in service
```

### 7.3 RBAC Decision Flow

```mermaid
flowchart TD
    A[Incoming Request] --> B{Public route?}
    B -->|Yes| Z[Controller]
    B -->|No| C{Valid JWT?}
    C -->|No| E[401 Unauthorized]
    C -->|Yes| D{Role allowed?}
    D -->|No| F[403 Forbidden]
    D -->|Yes| G{Resource ownership check?}
    G -->|N/A| Z
    G -->|Required| H{User owns resource?}
    H -->|No + not ADMIN| F
    H -->|Yes or ADMIN| Z
    Z --> I[Service Layer]
```

### 7.4 Ownership Checks (Service Layer)

RBAC alone is not enough for order detail:

```typescript
// order.service.ts — getById
async getById(orderId: string, user: AuthUser) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw AppError(404);

  // CUSTOMER can only see own orders; ADMIN sees all
  if (user.role === "CUSTOMER" && order.userId !== user.id) {
    throw AppError(403);
  }
  return order;
}
```

### 7.5 Frontend RBAC Guards

| Layer | Mechanism |
|-------|-----------|
| **middleware.ts** | Block `/admin/*` without token; decode role from JWT payload |
| **admin/layout.tsx** | Client-side: if `user.role !== "ADMIN"` → redirect `/` |
| **Header** | Show "Admin" link only for ADMIN; show "Account" for authenticated |
| **API** | Always enforce on backend — frontend guards are UX only |

---

## 8. Order Status Lifecycle

```
PENDING ──(Stripe webhook)──► PAID ──► PROCESSING ──► SHIPPED ──► DELIVERED
   │
   └──────────────────────────────► CANCELLED (admin or timeout)
```

| Status | Set by | Trigger |
|--------|--------|---------|
| PENDING | System | Order created, awaiting payment |
| PAID | Webhook | `checkout.session.completed` |
| PROCESSING | Admin | Manual status update |
| SHIPPED | Admin | Manual status update |
| DELIVERED | Admin | Manual status update |
| CANCELLED | Admin | Manual or unpaid timeout |

---

## 9. Security Summary

| Threat | Mitigation |
|--------|------------|
| XSS stealing tokens | httpOnly refresh cookie; short access TTL |
| SQL injection | Prisma parameterized queries |
| Brute force login | Rate limiting on `/auth/*` |
| CSRF | SameSite cookies; CORS whitelist |
| File upload abuse | Multer: max 5MB, images only |
| Stripe spoofing | Webhook signature verification |
| Privilege escalation | RBAC middleware + service ownership checks |
| Password leaks | bcrypt (12 rounds), never log passwords |

---

## 10. Deployment Topology (Production)

```
                    ┌─────────────┐
                    │   Vercel    │  frontend (Next.js)
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │ Railway /   │  backend (Express)
                    │ Render      │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │ Neon /   │ │Cloudinary│ │  Stripe  │
        │ Supabase │ │          │ │          │
        └──────────┘ └──────────┘ └──────────┘
```

---

## 11. Implementation Order

1. **Prisma schema + migrations + seed**
2. **Express core** — app, error handler, env validation
3. **Auth module** — register, login, refresh, logout, JWT middleware
4. **Catalog** — categories, products (public read, admin write)
5. **Upload** — Multer + Cloudinary
6. **Cart + Orders** — customer flow
7. **Stripe** — checkout session + webhook
8. **Frontend** — storefront → auth → cart → checkout → admin
