# Orvella

Full-stack fashion e-commerce platform built as a modular monolith on Next.js 16 (App Router), React 19, MongoDB, NextAuth, and Stripe. Covers men's, ladies', and kids' apparel browsing with variant-aware carts, light/dark theming, dual checkout (Cash on Delivery and Stripe BDT), automated A4 PDF receipt emails, and a role-based admin suite.

Live demo: https://orvella-zeta.vercel.app

## Table of Contents

- [Architectural Snapshot](#architectural-snapshot)
- [Software Architecture](#software-architecture)
  - [System Context Diagram](#system-context-diagram)
  - [Layered Boundaries and Dependency Rules](#layered-boundaries-and-dependency-rules)
  - [Architecture Decision Records](#architecture-decision-records)
  - [Data Model](#data-model)
  - [Core Runtime Flows](#core-runtime-flows)
  - [Security and Trust Boundaries](#security-and-trust-boundaries)
  - [Business and Pricing Rules](#business-and-pricing-rules)
- [Project File Architecture](#project-file-architecture)
- [API Endpoints and Server Actions](#api-endpoints-and-server-actions)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Known Limitations and Roadmap](#known-limitations-and-roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## Architectural Snapshot

| Attribute | Choice |
| --- | --- |
| Architectural Style | Modular monolith (single Next.js 16 App Router deployment) |
| Rendering Model | Hybrid SSR / Server Components for reads, Client Components for interactivity |
| Mutation Surface | Next.js Server Actions for internal RPC; Route Handlers for OAuth and Stripe |
| Persistence | MongoDB Atlas via native driver (`ServerApiVersion.v1`, `strict: true`) |
| Identity & Sessions | NextAuth JWT sessions (Credentials + Google OAuth with verified account linking) |
| Payments | Cash on Delivery and Stripe Hosted Checkout (BDT default, coupon-based discounts) |
| Document & Email Pipeline | Zero-dependency Node.js A4 `%PDF-1.4` generator attached via Nodemailer SMTP |
| Design System | Tailwind CSS v4 + DaisyUI v5, orange gradient accent (`#F97316` to `#EA580C`), light/dark |
| Codebase Convention | 130 JS/JSX modules under `src/`, every module strictly under 200 lines |

## Software Architecture

Orvella avoids premature microservice overhead by isolating storefront presentation, backend RPC mutations, HTTP integrations, and domain helpers inside strict folder boundaries within one deployable Next.js application. Server Components read directly from MongoDB with zero client waterfall, while write operations pass through authenticated Server Actions or Route Handlers that enforce pricing, ownership, and role invariants on the server.

### System Context Diagram

```mermaid
flowchart TB
  subgraph Client["Client Layer (Browser)"]
    StoreUI["Storefront UI (React 19, Theme & Wishlist)"]
    AdminUI["Admin Console UI (Dashboard, Orders, Studio)"]
    EventBus["Browser Event Bus (orvella:cart-updated)"]
  end

  subgraph Edge["Route Guard Layer"]
    Proxy["src/proxy.js (NextAuth JWT Guard)"]
  end

  subgraph App["Application Layer (Next.js 16 App Router)"]
    Pages["App Router Pages (SSR & Loading Boundaries)"]
    Actions["Server Actions (auth, Product, cart, order)"]
    APIs["Route Handlers (nextauth, create-checkout, verify-payment)"]
  end

  subgraph Domain["Domain & Integration Layer (src/lib/)"]
    AuthLib["authOptions.js"]
    Helpers["productHelpers, orderServerHelpers, stripeHelpers, analyticsHelpers"]
    DB["dbConnect.js (MongoDB Strict Client)"]
    PDF["receiptPdf.js + pdfPrimitives.js"]
    Mail["sendEmail.js + orderInvoice.js + AdminInvoice.js"]
  end

  subgraph External["External Services"]
    Mongo["MongoDB Atlas"]
    Google["Google OAuth 2.0"]
    Stripe["Stripe Checkout & Coupons API"]
    SMTP["Gmail SMTP"]
  end

  StoreUI --> Proxy
  AdminUI --> Proxy
  StoreUI <--> EventBus
  Proxy --> Pages
  StoreUI --> Actions
  AdminUI --> Actions
  StoreUI --> APIs

  Pages --> Helpers
  Pages --> DB
  Actions --> AuthLib
  Actions --> Helpers
  Actions --> DB
  APIs --> AuthLib
  APIs --> Helpers
  APIs --> DB

  Helpers --> PDF
  Helpers --> Mail
  AuthLib --> Google
  DB --> Mongo
  APIs --> Stripe
  Mail --> SMTP
```

### Layered Boundaries and Dependency Rules

| Layer | Location | Primary Responsibility | Allowed Dependencies |
| --- | --- | --- | --- |
| Route Guard | `src/proxy.js` | Redirects unauthenticated traffic away from `/dashboard`, `/cart`, `/checkout`, and `/my-orders` | `next-auth/jwt`, `next/server` |
| App Router Pages | `src/app/` | Route composition, metadata/SEO, loading skeletons, error boundaries, server-side role gates | Components, Server Actions, `src/lib/` |
| Chrome & Shells | `src/components/layouts/`, `src/components/admin/AdminShell.jsx` | Storefront navigation/footer (`SiteShell`), print hiding, distraction-free auth shell, admin sidebar | UI components, session state, `navData.js` |
| Feature UI Modules | `src/components/` | Domain-grouped UI containers and sub-components (`home/`, `products/`, `payment/`, `admin/`, `auth/`, `Cards/`, `Links/`, `contact/`, `ui/`) | Shared libs (`orderMeta.js`), Server Actions, APIs |
| Static Content Data | `src/data/` | Structured FAQ and marketing content decoupled from JSX templates | Icons only where required |
| Server Actions | `src/actions/server/` | Authenticated RPC queries and mutations with validation, authorization, and `revalidatePath()` | `src/lib/`, MongoDB, NextAuth session |
| Route Handlers | `src/app/api/` | NextAuth endpoints and Stripe HTTP JSON checkout/verification contracts | `src/lib/`, Stripe SDK, MongoDB |
| Domain & Libs | `src/lib/` | Pure helpers, database driver, auth callbacks, PDF byte-stream builder, email memos, SMTP transport | Environment config, external SDKs |

### Architecture Decision Records

| ID | Decision | Rationale |
| --- | --- | --- |
| ADR-001 | Modular monolith with `< 200` lines per `.js`/`.jsx` file | Keeps components easy to review, locate, and change without introducing network boundaries between domains. |
| ADR-002 | Authoritative server-side pricing and re-pricing | Cart, COD, and Stripe routes recompute unit prices, shipping, and 5% discounts from MongoDB so client payloads cannot tamper with totals. |
| ADR-003 | MongoDB `ServerApiVersion.v1` with `strict: true` | Avoids deprecated commands such as `collection.distinct()`; filter options are derived using projected `find()` queries. |
| ADR-004 | Verified-email Google OAuth account linking | Lets users with an existing email/password account sign in with Google when `profile.email_verified === true`, preserving `_id`, role, password, cart, and order history. |
| ADR-005 | Two-phase `pending_orders` collection for Stripe | Avoids Stripe's 500-character metadata limit by storing only the 24-character `pendingOrderId` on the session; rolls back on session error and clears `cart` after verification. |
| ADR-006 | Zero-dependency Node.js PDF receipt generator | Emits valid multi-page A4 `%PDF-1.4` buffers with exact `xref` byte offsets in `receiptPdf.js` + `pdfPrimitives.js` without Chromium or heavy PDF binaries. |
| ADR-007 | Selective `unoptimized` for external `http(s)` images | Prevents `/_next/image` proxy 500/504 errors from slow third-party image hosts while keeping local assets optimized. |
| ADR-008 | Lightweight browser event (`orvella:cart-updated`) | Synchronizes Navbar bag counts across `CartButton`, `CartItem`, `CheckOut`, and `payment-success` without Redux or extra network polling. |

### Data Model

```mermaid
erDiagram
  USERS ||--o{ CART : owns
  USERS ||--o{ ORDERS : places
  PRODUCTS ||--o{ CART : referenced_by
  ORDERS o|--o| PAYMENTS : settled_by
  PENDING_ORDERS o|--o| ORDERS : promoted_to

  USERS {
    ObjectId _id
    string email
    string password
    string provider
    array providers
    string role
    string name
    string image
  }

  PRODUCTS {
    ObjectId _id
    string title
    string category
    string subcategory
    string brand
    number price
    number discount
    number finalPrice
    number stock
    number sold
    array sizes
    array colors
  }

  CART {
    ObjectId _id
    ObjectId productId
    string email
    number quantity
    number price
    string selectedColor
    string selectedSize
  }

  ORDERS {
    ObjectId _id
    string userEmail
    array items
    number subtotal
    number shippingCost
    number discount
    number totalPrice
    string currency
    string paymentMethod
    string paymentStatus
    string status
    string transactionId
  }

  PAYMENTS {
    ObjectId _id
    string customerEmail
    number amount
    string currency
    string transactionId
    string sessionId
    string paymentStatus
    date paidAt
  }

  PENDING_ORDERS {
    ObjectId _id
    string userEmail
    object shippingDetails
    array items
    number subtotal
    number shippingCost
    number discount
    number totalPrice
    date createdAt
  }
```

### Core Runtime Flows

#### Stripe Hosted Checkout and Receipt Pipeline

```mermaid
sequenceDiagram
  autonumber
  actor Customer
  participant Checkout as CheckOut UI
  participant CreateAPI as POST /api/create-checkout-session
  participant DB as MongoDB Atlas
  participant Stripe as Stripe Checkout API
  participant SuccessUI as /payment-success
  participant VerifyAPI as POST /api/verify-payment
  participant Mail as Gmail SMTP

  Customer->>Checkout: Submit shipping form (Stripe)
  Checkout->>CreateAPI: Post items & shipping details
  CreateAPI->>DB: Load authoritative product prices
  CreateAPI->>CreateAPI: Compute subtotal, shipping, 5% discount
  opt Discount applies (>= 10,000 BDT)
    CreateAPI->>Stripe: Create one-time coupon
  end
  CreateAPI->>DB: Insert temporary pending_orders record
  CreateAPI->>Stripe: Create Checkout Session (metadata: pendingOrderId)
  Stripe-->>CreateAPI: Return session.url
  CreateAPI-->>Checkout: JSON { url, sessionId }
  Checkout->>Stripe: Redirect customer to hosted payment page

  Stripe-->>SuccessUI: Redirect with ?session_id=...
  SuccessUI->>VerifyAPI: Verify session_id
  VerifyAPI->>Stripe: Retrieve Checkout Session
  VerifyAPI->>DB: Check payments for existing transactionId
  alt Already processed (page refresh)
    VerifyAPI-->>SuccessUI: Return existing receipt payload
  else First verified completion
    VerifyAPI->>DB: Read pending_orders, insert payments & orders
    VerifyAPI->>DB: Delete pending_orders & clear user cart
    VerifyAPI->>VerifyAPI: Generate A4 PDF receipt buffer
    VerifyAPI->>Mail: Send customer invoice + PDF and admin memo
    VerifyAPI-->>SuccessUI: Return full receipt payload
  end
  SuccessUI->>Customer: Render printable boutique receipt
```

#### Authentication and Account Linking Flow

```mermaid
flowchart LR
  Start["User Sign-In Attempt"] --> Provider{"Provider"}
  Provider -->|Credentials| Bcrypt["Verify email + bcrypt hash (auth.js)"]
  Provider -->|Google OAuth| Lookup["Find user by lowercase email"]
  Lookup --> Exists{"Account exists?"}
  Exists -->|No| CreateUser["Insert new user (role: user)"]
  Exists -->|Yes| Match{"Same provider?"}
  Match -->|Yes| IssueJWT["Issue NextAuth JWT (role, email)"]
  Match -->|No| Verified{"profile.email_verified === true?"}
  Verified -->|Yes| Link["$addToSet providers (keep _id, role, data)"]
  Verified -->|No| Mismatch["Redirect /provider-mismatch"]
  Bcrypt --> IssueJWT
  CreateUser --> IssueJWT
  Link --> IssueJWT
```

#### Additional Operational Flows

- **Cash on Delivery (COD):** `/checkout` calls `createOrder()` which validates required fields, reads the user's MongoDB cart, computes totals server-side, writes `orders` (`status: "confirmed"`, `paymentStatus: "unpaid"`), clears `cart`, and triggers `sendOrderCreatedEmails()` with the generated PDF receipt attached. Email errors are logged without failing order creation.
- **Catalog Filtering and Live Search:** `/products` hydrates distinct filter facets via `getFilterOptions()` (projected `find()`) and queries `getFilteredProducts()` with category, size, color, price range, sale flag, debounced search, sort order, and pagination. `Navbar` debounces quick search (250 ms) against `searchProducts()` using escaped regex matching.
- **Admin Analytics and Fulfillment:** `/dashboard` executes pure `aggregateDashboardData()` server-side over live orders and products to feed KPI cards and `RevenueChart` (`14D`, `4M`, `6M`, `1Y` defaulting to `1Y`). `/orders` updates statuses through an allowlisted Server Action that dispatches status-change email memos. `/add-product` performs admin-guarded CRUD with `revalidatePath()`.

### Security and Trust Boundaries

| Boundary | Enforcement Mechanism | Location |
| --- | --- | --- |
| Private route navigation | JWT token verification redirecting guests to `/login?callbackUrl=...` | `src/proxy.js` |
| Admin pages | Server-side `getServerSession(authOptions)` checking `role === "admin"` | `src/app/dashboard/page.jsx`, `orders/page.jsx`, `add-product/page.jsx` |
| Admin mutations | Session role gate before every product write and order status update | `src/actions/server/Product.js`, `src/actions/server/order.js` |
| ObjectId & input safety | 24-hex validation, status allowlist, payload sanitization, regex escaping | `src/lib/productHelpers.js`, `src/lib/orderServerHelpers.js`, `cart.js` |
| Cross-site scripting in email | HTML entity escaping before interpolating user data into email templates | `src/lib/invoiceShared.js` |
| Password & secret storage | `bcryptjs` (14 rounds), `.env` gitignored, lazy Stripe initialization | `src/actions/server/auth.js`, `.gitignore`, API routes |
| Payment integrity | Server re-pricing, `payment_status === "paid"` check, `transactionId` idempotency | `src/lib/stripeHelpers.js`, `src/app/api/verify-payment/route.js` |

### Business and Pricing Rules

| Rule | Implementation |
| --- | --- |
| Standard Shipping | `100 BDT` for order subtotals below `5,000 BDT` |
| Free Shipping Threshold | `0 BDT` when subtotal is `5,000 BDT` or higher |
| Automatic Bulk Discount | `5%` off subtotal (`Math.floor(subtotal * 0.05)`) at `10,000 BDT` or higher |
| Cart Quantity Cap | `1` to `10` units per product/variant combination |
| Stripe Currency & Minimum | Defaults to `BDT` (`STRIPE_CURRENCY` override); enforces `100 BDT` minimum charge |

## Project File Architecture

```text
orvella/
├── public/
│   ├── assets/
│   │   ├── image1.jpg .. image5.jpg
│   │   ├── orvella1.jpg
│   │   └── orvella-logo.png
│   ├── apple-touch-icon.png
│   ├── favicon.ico
│   ├── favicon-16x16.png
│   ├── favicon-32x32.png
│   ├── icon.svg
│   ├── placeholder-product.svg
│   ├── safari-pinned-tab.svg
│   └── site.webmanifest
├── src/
│   ├── proxy.js                                   # NextAuth JWT route guard
│   ├── actions/
│   │   └── server/
│   │       ├── auth.js                            # postUser, loginUser
│   │       ├── cart.js                            # variant-aware cart CRUD
│   │       ├── order.js                           # COD create, status, get, cancel, delete
│   │       └── Product.js                         # catalog queries, filters, search, admin CRUD
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.js
│   │   │   ├── create-checkout-session/route.js
│   │   │   └── verify-payment/route.js
│   │   ├── about/page.jsx
│   │   ├── add-product/page.jsx                   # Admin product management (protected)
│   │   ├── cart/page.jsx
│   │   ├── checkout/page.jsx
│   │   ├── contact/page.jsx
│   │   ├── dashboard/page.jsx                     # Admin analytics dashboard (protected)
│   │   ├── faq/page.jsx
│   │   ├── forgot-password/page.jsx
│   │   ├── kids/page.jsx
│   │   ├── ladies/page.jsx
│   │   ├── login/page.jsx                         # Distraction-free auth shell
│   │   ├── men/page.jsx
│   │   ├── my-orders/
│   │   │   ├── loading.jsx
│   │   │   └── page.jsx
│   │   ├── orders/page.jsx                        # Admin order management (protected)
│   │   ├── payment-cancelled/page.jsx
│   │   ├── payment-success/page.jsx
│   │   ├── products/
│   │   │   ├── [id]/
│   │   │   │   ├── loading.jsx
│   │   │   │   └── page.jsx
│   │   │   ├── loading.jsx
│   │   │   └── page.jsx
│   │   ├── provider-mismatch/page.jsx
│   │   ├── register/page.jsx                      # Distraction-free auth shell
│   │   ├── update-admin/page.jsx
│   │   ├── why-choose-us/page.jsx
│   │   ├── wishlist/page.jsx
│   │   ├── error.jsx
│   │   ├── favicon.ico
│   │   ├── globals.css                            # Tailwind v4 + DaisyUI theme tokens
│   │   ├── icon.svg
│   │   ├── layout.jsx                             # Root layout, providers, SiteShell
│   │   ├── not-found.jsx
│   │   └── page.jsx                               # Storefront homepage
│   ├── components/
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   │   ├── AnalyticsWidgets.jsx
│   │   │   │   ├── DashboardFeeds.jsx
│   │   │   │   └── RevenueChart.jsx               # Interactive 14D / 4M / 6M / 1Y chart
│   │   │   ├── orders/
│   │   │   │   ├── OrderDetailsModal.jsx
│   │   │   │   ├── OrderItemsBreakdown.jsx
│   │   │   │   ├── OrdersMobileCards.jsx
│   │   │   │   ├── OrdersOverviewCard.jsx
│   │   │   │   ├── OrdersTable.jsx
│   │   │   │   └── OrdersToolbar.jsx
│   │   │   ├── products/
│   │   │   │   ├── ProductLivePreview.jsx
│   │   │   │   ├── ProductPreviewModal.jsx
│   │   │   │   ├── ProductsCatalog.jsx
│   │   │   │   ├── ProductsGrid.jsx
│   │   │   │   ├── ProductsToolbar.jsx
│   │   │   │   ├── ProductStudioFields.jsx
│   │   │   │   └── ProductStudioModal.jsx
│   │   │   ├── AdminShell.jsx
│   │   │   ├── AdminSidebarBody.jsx
│   │   │   ├── DashboardAnalytics.jsx
│   │   │   ├── Orders.jsx
│   │   │   └── Products.jsx
│   │   ├── auth/
│   │   │   ├── AuthBrandPanel.jsx                 # Shared split-panel visual for login/register
│   │   │   ├── authValidation.js                  # Shared password rules and OAuth error map
│   │   │   ├── LoginForm.jsx
│   │   │   ├── RegisterForm.jsx
│   │   │   └── SocialButton.jsx
│   │   ├── Cards/
│   │   │   ├── CartItem.jsx
│   │   │   ├── CartItemActions.jsx
│   │   │   └── ProductCard.jsx
│   │   ├── contact/
│   │   │   └── ContactForm.jsx
│   │   ├── home/
│   │   │   ├── checkout/
│   │   │   │   ├── CheckoutFormSections.jsx
│   │   │   │   ├── CheckoutOrderSummary.jsx
│   │   │   │   ├── OrderConfirmedModal.jsx        # Boutique receipt confirmation modal
│   │   │   │   └── PaymentMethodSection.jsx
│   │   │   ├── orders/
│   │   │   │   ├── MyOrderCard.jsx
│   │   │   │   ├── MyOrderDetailsModal.jsx
│   │   │   │   ├── MyOrderItemsAndTotals.jsx
│   │   │   │   └── orderFormatters.js
│   │   │   ├── BestSellers.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── CategoryCards.jsx
│   │   │   ├── CheckOut.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── MyOrders.jsx
│   │   │   ├── NewArrivals.jsx
│   │   │   └── Products.jsx
│   │   ├── layouts/
│   │   │   ├── AnnouncementBar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── FooterNewsletter.jsx
│   │   │   ├── Logo.jsx
│   │   │   ├── MobileDrawerFooter.jsx
│   │   │   ├── MobileNavDrawer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── NavbarSearchModal.jsx
│   │   │   ├── navData.js
│   │   │   ├── ShopDropdown.jsx
│   │   │   └── SiteShell.jsx
│   │   ├── Links/
│   │   │   ├── AccountMenuDropdown.jsx
│   │   │   ├── AuthButtons.jsx
│   │   │   ├── CartButton.jsx
│   │   │   ├── NavLink.jsx
│   │   │   └── ThemeToggle.jsx
│   │   ├── payment/
│   │   │   ├── PaymentReceiptCard.jsx
│   │   │   ├── PaymentStatusCards.jsx
│   │   │   └── ReceiptItemsSummary.jsx
│   │   ├── products/
│   │   │   ├── ProductDetailsClient.jsx
│   │   │   ├── ProductsChipsAndPagination.jsx
│   │   │   ├── ProductsFilterBar.jsx
│   │   │   ├── ProductsFilterDrawer.jsx
│   │   │   ├── ProductSpecsSection.jsx
│   │   │   └── SizeChartModal.jsx
│   │   ├── providers/
│   │   │   ├── NextAuthProvider.jsx
│   │   │   ├── ThemeProvider.jsx
│   │   │   └── WishlistProvider.jsx
│   │   ├── skeleton/
│   │   │   └── ProductSkeleton.jsx
│   │   └── ui/
│   │       └── OrvellaSelect.jsx                  # Themed accessible select dropdown
│   ├── data/
│   │   ├── faqData.js
│   │   └── whyChooseUsData.js
│   └── lib/
│       ├── AdminInvoice.js                        # Admin notification email HTML memo
│       ├── analyticsHelpers.js                    # Pure MongoDB order/product aggregator
│       ├── authOptions.js                         # NextAuth providers and account linking
│       ├── dbConnect.js                           # MongoDB strict client and collection map
│       ├── invoiceShared.js                       # Shared email HTML escaping and formatters
│       ├── orderInvoice.js                        # Customer invoice email HTML memo
│       ├── orderMeta.js                           # Shared order status styles and formatters
│       ├── orderServerHelpers.js                  # Validation, serialization, email dispatch
│       ├── pdfPrimitives.js                       # Low-level PDF text/wrap/assembly helpers
│       ├── productHelpers.js                      # Product filter, sort, and payload sanitizer
│       ├── receiptPdf.js                          # Pure Node.js A4 PDF receipt generator
│       ├── sendEmail.js                           # Nodemailer SMTP wrapper with attachments
│       ├── stripe.js                              # Client Stripe loader
│       └── stripeHelpers.js                       # Server re-pricing, line items, receipt builder
├── eslint.config.mjs
├── jsconfig.json
├── next.config.mjs
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── README.md
└── STRIPE_SETUP.md
```

## API Endpoints and Server Actions

### API Route Handlers

| Method | Path | Auth | Responsibility |
| --- | --- | --- | --- |
| `GET` / `POST` | `/api/auth/[...nextauth]` | Public | NextAuth sign-in, callback, session, and CSRF handlers |
| `POST` | `/api/create-checkout-session` | Optional session | Re-prices items from MongoDB, applies shipping/coupon rules, inserts `pending_orders`, returns Stripe `{ url, sessionId }` |
| `POST` | `/api/verify-payment?session_id=...` | Stripe session proof | Verifies `paid` status, deduplicates on `transactionId`, writes `payments` & `orders`, clears `cart`, sends emails + PDF receipt, returns `receipt` |

### Server Actions

| Module | Exported Actions |
| --- | --- |
| `src/actions/server/auth.js` | `postUser(payload)`, `loginUser(payload)` |
| `src/actions/server/Product.js` | `getProducts(page, limit)`, `getSingleProduct(id)`, `getBestSellers(limit)`, `getNewArrivals(limit)`, `searchProducts(query, limit)`, `getFilterOptions()`, `getFilteredProducts(params)`, `createProduct(payload)`, `updateProduct(id, payload)`, `deleteProduct(id)` |
| `src/actions/server/cart.js` | `handleCart(productId, quantity, variant)`, `getCart()`, `increaseItemDb(id, quantity)`, `decreaseItemDb(id, quantity)`, `deleteItemsFromCart(id)`, `clearCart()` |
| `src/actions/server/order.js` | `createOrder(payload)`, `updateOrderStatus(orderId, newStatus)`, `getOrders()`, `cancelOrder(orderId)`, `deleteOrder(orderId)` |

## Features

**Storefront and Customer Features**
- Editorial homepage with crossfade hero slider (single-line mobile CTAs), category banners (`Men Wear`, `Ladies Wear`, `Kids Wear`), Best Sellers, New Arrivals, About section, and split Contact section
- Full catalog filtering (`/products`) by category, size, color, price range, sale status, search, and sort order, plus dedicated category pages (`/men`, `/ladies`, `/kids`)
- Product detail page with ratings, specifications (`material`, `fit`, `gender`, `brand`), care instructions, Q&A, tags, stock indicator, size chart modal, wishlist toggle, and variant-aware Add to Cart
- Persistent client wishlist (`/wishlist`) and light/dark theme toggle stored in `localStorage`
- Persistent shopping cart with color/size variant pills, quantity stepping (1 to 10), item removal, and live navbar badge sync
- Dual checkout (COD and Stripe BDT) with automatic free shipping (`>= 5,000 BDT`) and 5% bulk discount (`>= 10,000 BDT`)
- Printable boutique receipt page (`/payment-success`) and automated PDF receipt email attachment
- Order history (`/my-orders`) with 15-second polling, status-change toasts, detail modal, cancellation (before dispatch), and deletion of eligible orders
- Authentication with email/password, Google OAuth, and verified-email account linking
- Informational routes: `/about`, `/contact`, `/faq`, `/why-choose-us`, `/forgot-password`

**Admin Features**
- Protected sidebar shell (`AdminShell`) shared across `/dashboard`, `/orders`, and `/add-product`
- Live analytics dashboard (`/dashboard`) with KPI cards, interactive revenue bar chart (`14D`, `4M`, `6M`, `1Y` defaulting to `1Y`), order status distribution, payment mix, recent orders, top sellers, category breakdown, and low-stock watchlist
- Order management console (`/orders`) with pipeline counts, status filtering, search, copyable order IDs, fulfillment progress bar, detail modal, and email-triggering status updates
- Product catalog studio (`/add-product`) with Grid/Table toggle, stock filters, live product-card preview modal, size/color presets, and MongoDB-backed create/update/delete actions

## Tech Stack

| Package | Version | Role |
| --- | --- | --- |
| `next` | `16.1.2` | App Router framework, SSR, Server Actions, Route Handlers |
| `react` / `react-dom` | `19.2.3` | UI rendering |
| `mongodb` | `7.0.0` | Native MongoDB driver (`ServerApiVersion.v1`, `strict: true`) |
| `next-auth` | `4.24.13` | Credentials and Google OAuth with JWT sessions |
| `stripe` | `20.4.0` | Server-side Checkout Sessions, coupons, and payment verification |
| `@stripe/stripe-js` | `8.8.0` | Client-side Stripe loader |
| `nodemailer` | `7.0.12` | Transactional emails and PDF receipt attachments via Gmail SMTP |
| `bcryptjs` | `3.0.3` | Password hashing |
| `tailwindcss` | `4.1.18` | Utility-first styling (`@tailwindcss/postcss`) |
| `daisyui` | `5.5.14` | Theme plugin and utility primitives |
| `swiper` | `12.0.3` | Hero carousel with fade effect |
| `sweetalert2` | `11.26.17` | Themed confirmation dialogs and toast notifications |
| `react-icons` / `@heroicons/react` | `5.5.0` / `2.2.0` | UI icon sets |

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm
- MongoDB Atlas cluster (or local MongoDB instance)
- Google Cloud OAuth 2.0 credentials
- Stripe account (test mode keys for development)
- Gmail account with an App Password for SMTP

### Installation

```bash
git clone https://github.com/SiratimMChy/Orvella.git
cd Orvella
npm install
```

Create a `.env` file in the project root using the template below, then start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint across the project |

## Environment Variables

```env
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
MONGODB_DB=orvelladb

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=replace_with_generated_secret

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Email (Gmail SMTP)
EMAIL_USER=your_gmail_address@gmail.com
EMAIL_PASS=your_gmail_app_password
ADMIN_EMAIL=admin_notification_email@gmail.com

# Stripe
STRIPE_SECRET_KEY=sk_test_your_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
# Optional override (defaults to bdt)
# STRIPE_CURRENCY=bdt
```

Notes:
- Generate `NEXTAUTH_SECRET` with `openssl rand -base64 32`.
- Configure `http://localhost:3000/api/auth/callback/google` and your production callback URL in Google Cloud Console.
- When running locally while `.env` points `NEXTAUTH_URL` to production, override `NEXTAUTH_URL=http://localhost:3000` inside `.env.local` so OAuth cookies match localhost.
- `EMAIL_PASS` must be a Gmail App Password (requires 2-Step Verification).
- Never commit `.env` files to version control; `.env` and `.env*` are ignored via `.gitignore`.
- See [STRIPE_SETUP.md](./STRIPE_SETUP.md) for test card numbers and Stripe dashboard setup.

## Deployment

Orvella is deployed on Vercel:

1. Import the repository into Vercel.
2. Add all environment variables above, setting `NEXTAUTH_URL` to the production domain.
3. Add the production Google OAuth redirect URI (`https://<your-domain>/api/auth/callback/google`).
4. Ensure MongoDB Atlas network access permits connections from your deployment environment.
5. Deploy and verify sign-in, catalog queries, COD orders, Stripe checkout, and PDF receipt delivery.

## Known Limitations and Roadmap

Current gaps before scaling to high-volume production traffic:
- Stripe orders finalize on `/api/verify-payment` after browser redirect; adding a signed `checkout.session.completed` webhook will guarantee fulfillment if a customer closes the tab early.
- Wishlist persistence (`WishlistProvider`) is stored in browser `localStorage` instead of syncing to MongoDB across devices.
- Newsletter, contact, and `/forgot-password` forms currently submit client-side without persistent backend endpoints or reset tokens.
- Remote product images reside on `i.ibb.co.com`; migrating to a dedicated image CDN (Cloudinary or S3) would improve uptime and caching.

Planned improvements:
- Signed Stripe webhook handler (`checkout.session.completed`)
- MongoDB-backed wishlist sync and customer address book
- Password reset token flow and persistent contact/newsletter APIs
- Automated unit and integration tests for pricing rules, cart operations, and authorization guards

## Contributing

This repository is proprietary and not open for public contributions. Pull requests or forks require prior written permission from the author.

## License

Copyright (c) 2026 Siratim Mustakim Chowdhury. All Rights Reserved.

This project, including its source code, UI/UX design, visual identity, layout, logo, graphics, and documentation, is the exclusive intellectual property of the author. No part of this repository or design may be copied, reproduced, modified, distributed, republished, sublicensed, or used—in whole or in part, for personal, educational, or commercial purposes—without prior written permission from the author.

## Contact

Siratim Mustakim Chowdhury

- Email: chowdhurysiratimmustakim@gmail.com
- GitHub: https://github.com/SiratimMChy
- LinkedIn: https://www.linkedin.com/in/siratim-mustakim-chowdhury/
- Live Demo: https://orvella-zeta.vercel.app
