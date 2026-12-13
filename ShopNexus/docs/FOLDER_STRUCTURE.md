# ShopNexus — Folder Structure Reference

Generated scaffold as of project initialization.

```
ShopNexus/
│
├── .gitignore
├── docker-compose.yml
├── README.md
│
├── docs/
│   ├── ARCHITECTURE.md          # System design, API, data model
│   └── FOLDER_STRUCTURE.md      # This file
│
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   │
│   ├── prisma/
│   │   ├── schema.prisma        # Database models
│   │   ├── migrations/          # (created by prisma migrate)
│   │   └── seed.ts              # Seed data
│   │
│   ├── uploads/                 # Multer temp storage
│   │
│   └── src/
│       ├── server.ts            # HTTP entry point
│       ├── app.ts               # Express app factory
│       │
│       ├── config/
│       │   ├── env.ts
│       │   ├── database.ts
│       │   ├── cloudinary.ts
│       │   └── stripe.ts
│       │
│       ├── controllers/
│       │   ├── auth.controller.ts
│       │   ├── product.controller.ts
│       │   ├── category.controller.ts
│       │   ├── cart.controller.ts
│       │   ├── order.controller.ts
│       │   ├── payment.controller.ts
│       │   ├── upload.controller.ts
│       │   └── user.controller.ts
│       │
│       ├── middleware/
│       │   ├── auth.middleware.ts
│       │   ├── rbac.middleware.ts
│       │   ├── error.middleware.ts
│       │   ├── validate.middleware.ts
│       │   └── upload.middleware.ts
│       │
│       ├── routes/
│       │   ├── index.ts
│       │   ├── auth.routes.ts
│       │   ├── product.routes.ts
│       │   ├── category.routes.ts
│       │   ├── cart.routes.ts
│       │   ├── order.routes.ts
│       │   ├── payment.routes.ts
│       │   ├── upload.routes.ts
│       │   └── user.routes.ts
│       │
│       ├── services/
│       │   ├── auth.service.ts
│       │   ├── product.service.ts
│       │   ├── category.service.ts
│       │   ├── cart.service.ts
│       │   ├── order.service.ts
│       │   ├── payment.service.ts
│       │   ├── upload.service.ts
│       │   └── user.service.ts
│       │
│       ├── validators/
│       │   ├── auth.validator.ts
│       │   ├── product.validator.ts
│       │   ├── category.validator.ts
│       │   ├── cart.validator.ts
│       │   ├── order.validator.ts
│       │   └── user.validator.ts
│       │
│       ├── types/
│       │   ├── express.d.ts
│       │   └── index.ts
│       │
│       └── utils/
│           ├── apiResponse.ts
│           ├── appError.ts
│           ├── jwt.ts
│           └── slugify.ts
│
└── frontend/
    ├── .env.example
    ├── next.config.ts
    ├── package.json
    ├── postcss.config.mjs
    ├── tsconfig.json
    │
    ├── public/
    │   └── images/
    │
    └── src/
        ├── middleware.ts         # Auth route guards
        │
        ├── app/
        │   ├── layout.tsx        # Root layout
        │   ├── globals.css
        │   ├── not-found.tsx
        │   │
        │   ├── (shop)/           # Public storefront
        │   │   ├── layout.tsx
        │   │   ├── page.tsx
        │   │   ├── products/
        │   │   │   ├── page.tsx
        │   │   │   └── [slug]/page.tsx
        │   │   ├── cart/page.tsx
        │   │   └── checkout/
        │   │       ├── page.tsx
        │   │       └── success/page.tsx
        │   │
        │   ├── (auth)/           # Login / Register
        │   │   ├── layout.tsx
        │   │   ├── login/page.tsx
        │   │   └── register/page.tsx
        │   │
        │   ├── admin/            # Admin dashboard
        │   │   ├── layout.tsx
        │   │   ├── page.tsx
        │   │   ├── products/
        │   │   │   ├── page.tsx
        │   │   │   ├── new/page.tsx
        │   │   │   └── [id]/edit/page.tsx
        │   │   ├── categories/page.tsx
        │   │   └── orders/
        │   │       ├── page.tsx
        │   │       └── [id]/page.tsx
        │   │
        │   └── account/          # Customer account
        │       ├── layout.tsx
        │       ├── page.tsx
        │       └── orders/
        │           ├── page.tsx
        │           └── [id]/page.tsx
        │
        ├── components/
        │   ├── ui/               # Button, Input, Card, Badge…
        │   ├── layout/           # Header, Footer, Sidebar
        │   ├── shop/             # ProductCard, CartItem, Filters
        │   ├── admin/            # DataTable, ProductForm, Stats
        │   └── auth/             # LoginForm, RegisterForm
        │
        ├── lib/
        │   ├── api/
        │   │   ├── client.ts
        │   │   ├── auth.ts
        │   │   ├── products.ts
        │   │   ├── cart.ts
        │   │   ├── orders.ts
        │   │   └── upload.ts
        │   ├── auth.ts
        │   └── utils.ts
        │
        ├── hooks/
        │   ├── useAuth.ts
        │   ├── useCart.ts
        │   └── useDebounce.ts
        │
        ├── providers/
        │   ├── AuthProvider.tsx
        │   └── CartProvider.tsx
        │
        └── types/
            ├── api.ts
            ├── product.ts
            ├── order.ts
            └── user.ts
```

## Module Ownership

| Concern            | Backend module              | Frontend module                |
|--------------------|-----------------------------|--------------------------------|
| Authentication     | `auth.*`                    | `(auth)/`, `AuthProvider`      |
| Product catalog    | `product.*`, `category.*`   | `(shop)/products/`             |
| Shopping cart      | `cart.*`                    | `cart/`, `CartProvider`        |
| Orders & checkout  | `order.*`, `payment.*`      | `checkout/`, `account/orders/` |
| Admin management   | RBAC on all admin routes    | `admin/`                       |
| File uploads       | `upload.*` + Multer         | `admin/products/` forms        |
| User profile       | `user.*`                    | `account/`                     |
