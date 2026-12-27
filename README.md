# Orvella

Full-stack fashion e-commerce platform built with Next.js 16 App Router, React 19, MongoDB, NextAuth, and Stripe. Supports men's, ladies', and kids' apparel browsing with persistent cart variants, client wishlist, light/dark theming, dual checkout (Cash on Delivery and Stripe), automated PDF receipt generation via email, and a role-based admin suite.

Live demo: https://orvella-zeta.vercel.app

## Table of Contents

- [Overview](#overview)
- [Software Architecture](#software-architecture)
  - [Layered Overview](#layered-overview)
  - [Design Principles](#design-principles)
  - [Request and Integration Diagram](#request-and-integration-diagram)
  - [Core Application Flows](#core-application-flows)
- [Project File Architecture](#project-file-architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Database Collections](#database-collections)
- [Server Actions and API Routes](#server-actions-and-api-routes)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Known Limitations and Roadmap](#known-limitations-and-roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## Overview

Orvella runs both storefront rendering and backend mutations inside a single Next.js 16 repository. Read-heavy routes query MongoDB directly through Server Components and Server Actions, while Stripe checkout session creation and payment verification execute through dedicated Route Handlers. Authentication uses NextAuth JWT sessions supporting both email/password credentials and Google OAuth with verified-email account linking.

The interface follows a consistent orange-gradient accent palette (`#F97316` to `#EA580C`) across light (`white` / `#F7F7F8`) and dark (`#0B0C0F` / `#14161B`) themes, with a responsive 2/3/4 column product grid, an inline vector Fabric Loop logo (`Logo.jsx`), custom themed dropdowns (`OrvellaSelect`), a distraction-free auth shell on `/login` and `/register`, and a dedicated sidebar shell (`AdminShell`) for `/dashboard`, `/orders`, and `/add-product`.

## Software Architecture

### Layered Overview

| Layer | Location | Responsibility |
| --- | --- | --- |
| Route Protection | `src/proxy.js` | JWT token check via `next-auth/jwt` redirecting unauthenticated requests on `/dashboard`, `/cart`, `/checkout`, and `/my-orders` to `/login` |
| App Shell and Routing | `src/app/` | App Router pages, route-level loading skeletons, error boundaries, SEO metadata, and favicons |
| Storefront and Admin Chrome | `src/components/layouts/`, `src/components/admin/` | `SiteShell` (hides storefront chrome on auth/admin routes and print output), sticky `Navbar`, compact `Footer`, and `AdminShell` with responsive sidebar |
| Feature UI Modules | `src/components/` | Focused client/server modules grouped by domain (`home/`, `products/`, `payment/`, `admin/`, `auth/`, `Cards/`, `Links/`, `contact/`, `ui/`, `providers/`, `skeleton/`) |
| Static Content Data | `src/data/` | Structured content arrays for FAQ and Why Choose Us pages |
| Server Actions | `src/actions/server/` | Authenticated RPC-style queries and mutations for auth, products, cart, and orders |
| API Route Handlers | `src/app/api/` | NextAuth handler plus Stripe Checkout session creation and payment verification endpoints |
| Domain Libraries and Helpers | `src/lib/` | MongoDB connection, NextAuth options, server helpers, pure analytics aggregation, HTML email memos, SMTP wrapper, and zero-dependency PDF receipt generator |

### Design Principles

- **Strict Modularity (< 200 lines per source file):** Every `.js` and `.jsx` module under `src/` is split by single responsibility and kept strictly under 200 lines (130 modules total). Feature directories group related sub-components alongside thin container entries (for example, `admin/orders/`, `admin/products/`, `admin/dashboard/`, `home/checkout/`, `home/orders/`, `components/payment/`).
- **MongoDB Strict API Compatibility:** `src/lib/dbConnect.js` configures `ServerApiVersion.v1` with `strict: true`, so deprecated commands such as `collection.distinct()` are avoided in favor of projected `find()` queries and `countDocuments()`.
- **Server-Side Pricing Authority:** Cart additions, COD order creation, and Stripe session initialization all recalculate unit prices, shipping (`100 BDT` under `5,000 BDT`), and the 5% bulk discount (`>= 10,000 BDT`) on the server from authoritative MongoDB product records.
- **Event-Driven Cart Sync Without Heavy Global State:** Successful cart mutations dispatch a lightweight `orvella:cart-updated` browser event so `Navbar` updates its bag count immediately without full reloads or Redux boilerplate.
- **Zero-Dependency Receipt Generation:** `src/lib/receiptPdf.js` and `src/lib/pdfPrimitives.js` emit valid multi-page A4 `%PDF-1.4` buffers directly in Node.js with exact `xref` byte offsets, keeping deployment bundles small and self-contained.
- **Editorial Visual Restraint:** Receipts, confirmation modals, transactional email memos, and admin consoles rely on hairline borders, typography, and brand tokens rather than decorative badges or emojis.

### Request and Integration Diagram

```text
Browser (Client Components)
  |
  |-- Protected route check ---------> src/proxy.js (NextAuth JWT guard)
  |
  |-- Page navigation & SSR ---------> Next.js App Router (src/app/)
  |                                       |
  |                                       +-- Server Components (Home, Product Details,
  |                                       |   Cart, My Orders, Admin Dashboard, Orders,
  |                                       |   Add Product)
  |                                       |
  |-- Form & UI mutations -----------> Server Actions (src/actions/server/)
  |   (auth, catalog, cart, orders)       |-- auth.js    (register/login, bcryptjs)
  |                                       |-- Product.js (queries, filters, admin CRUD)
  |                                       |-- cart.js    (variant-aware cart ops)
  |                                       +-- order.js   (COD create, status, cancel, delete)
  |                                       |
  |-- HTTP JSON requests ------------> API Route Handlers (src/app/api/)
  |                                       |-- auth/[...nextauth]/route.js
  |                                       |-- create-checkout-session/route.js
  |                                       +-- verify-payment/route.js
  |
  +---------------------------------------+
                                          |
                   +----------------------+----------------------+
                   |                      |                      |
             MongoDB Atlas             Stripe API            Gmail SMTP
       (users, products, cart,     (Checkout Sessions,     (Nodemailer memos
        orders, payments,           Coupons, Payment        + attached A4 PDF
        pending_orders)             Intents)                receipt)
```

### Core Application Flows

**Authentication and Verified Account Linking**
- Credentials signup hashes passwords with `bcryptjs` (14 rounds) and assigns `role: "user"`.
- Google OAuth checks for an existing user by lowercase email. If a credentials account already exists and Google reports `profile.email_verified === true`, the provider is linked via `$addToSet: { providers: ... }` without replacing `_id`, `password`, `role`, cart items, or orders. Unverified cross-provider attempts redirect to `/provider-mismatch`.
- NextAuth JWT and session callbacks attach `role` and lowercase `email` to `session.user`.
- `src/app/dashboard/page.jsx`, `src/app/orders/page.jsx`, and `src/app/add-product/page.jsx` verify `session?.user?.role === "admin"` on the server and redirect unauthorized visitors.
- `SiteShell` hides storefront header/footer chrome on `/login`, `/register`, `/forgot-password`, and admin routes (`/dashboard`, `/orders`, `/add-product`), and applies `print:hidden` during PDF printing on `/payment-success`.

**Catalog Discovery, Variants, and Live Cart Sync**
- Listing routes (`/products`, `/men`, `/ladies`, `/kids`) render a responsive 2-column (mobile), 3-column (tablet), and 4-column (desktop) grid backed by `ProductCard`.
- `/products` loads available sizes, colors, and categories via `getFilterOptions()`, supports debounced search, category/size/color/price/sale filters, sorting, active filter chips, and pagination through `getFilteredProducts()`.
- `Navbar` live search debounces user input (250 ms) and invokes `searchProducts()`, which escapes regex input and matches `title`, `category`, `brand`, and `subcategory`.
- Product detail pages pair the Server Component `src/app/products/[id]/page.jsx` with `ProductDetailsClient.jsx` for color/size selection, quantity stepping (`1..10`), size chart modal, and wishlist toggle.
- Remote `http(s)` product images bypass `/_next/image` optimization via `unoptimized` to prevent external host 500/504 errors; broken images fall back to `/placeholder-product.svg`.

**Cash on Delivery (COD) Order Flow**
1. User submits shipping details on `/checkout` with `paymentMethod: "cod"`.
2. Client calls `createOrder()` in `src/actions/server/order.js`.
3. Server validates the session and required fields, reads the user's cart from MongoDB, computes `subtotal`, `shippingCost`, `discount`, and `totalPrice`, inserts the order with `status: "confirmed"` and `paymentStatus: "unpaid"`, and clears the cart.
4. `sendOrderCreatedEmails()` sends the customer invoice memo (with generated A4 PDF receipt attached) and admin notification via Nodemailer. Email failures are logged without failing order placement.

**Stripe Hosted Checkout Flow**
1. User selects Stripe on `/checkout` and posts cart items plus shipping details to `POST /api/create-checkout-session`.
2. `resolveStripeOrder()` re-prices every item from MongoDB, calculates shipping (`100 BDT` under `5,000 BDT`) and 5% discount (`>= 10,000 BDT`), and defaults currency to `BDT` (overridable via `STRIPE_CURRENCY`, enforcing Stripe's `100 BDT` minimum).
3. If a discount applies, a one-time Stripe coupon is created dynamically. The complete payload is stored in `pending_orders` so Stripe metadata holds only the 24-character `pendingOrderId`.
4. Redirect URLs derive from the request origin with `NEXTAUTH_URL` fallback. On failure, the temporary `pending_orders` entry is rolled back.
5. On `/payment-success`, the client calls `POST /api/verify-payment?session_id=...`. The server confirms `payment_status === "paid"`, guards against duplicate writes by checking `transactionId` (returning the saved `receipt` payload on page refresh), writes `payments` and `orders`, removes `pending_orders`, clears the user's `cart`, and sends confirmation memos with the PDF receipt attached.

**Admin Analytics and Operations**
- `/dashboard` aggregates live orders and products via pure `aggregateDashboardData()` in `src/lib/analyticsHelpers.js`.
- `RevenueChart` provides interactive `14D`, `4M`, `6M`, and `1Y` ranges (defaulting to `1Y`), paired with Order Status breakdown, Payment Methods, Recent Orders, Top Sellers, Category Mix, and Low Stock Watchlist.
- `/orders` provides pipeline summary metrics, status filter tabs, search, copyable order IDs, a 4-step fulfillment progress bar, inline `OrvellaSelect` status updates (sending customer update emails), and a full details modal.
- `/add-product` provides Grid/Table catalog views, stock filtering, a live-preview two-column Product Studio modal for creating/editing products, and real admin-guarded CRUD Server Actions with `revalidatePath()`.

**Pricing Rules**
- Shipping is `100 BDT` for subtotals below `5,000 BDT` and free at `5,000 BDT` or above.
- Checkout applies an automatic 5% discount when subtotal is `10,000 BDT` or above.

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

## Features

**Storefront and Customer Features**
- Editorial homepage with crossfade hero slider (single-line mobile CTAs), category banners (`Men Wear`, `Ladies Wear`, `Kids Wear`), Best Sellers, New Arrivals, About section, and split Contact section
- Full catalog filtering (`/products`) by category, size, color, price range, sale status, search, and sort order, plus dedicated category pages (`/men`, `/ladies`, `/kids`)
- Product detail page with image preview, ratings, specifications (`material`, `fit`, `gender`, `brand`), care instructions, Q&A, tags, stock indicator, size chart modal, wishlist toggle, and variant-aware Add to Cart
- Persistent client wishlist (`/wishlist`) and light/dark theme toggle stored in `localStorage`
- Persistent shopping cart with color/size variant pills, quantity stepping (1 to 10), item removal, and live navbar badge sync
- Checkout supporting Cash on Delivery and Stripe Checkout in BDT with automatic free shipping (`>= 5,000 BDT`) and 5% bulk discount (`>= 10,000 BDT`)
- Printable boutique receipt page (`/payment-success`) and automated PDF receipt email attachment
- Order history (`/my-orders`) with 15-second polling, status-change toasts, detail modal, cancellation (before dispatch), and deletion of eligible orders
- Authentication with email/password, Google OAuth, and verified-email account linking
- Informational pages: `/about`, `/contact`, `/faq`, `/why-choose-us`, `/forgot-password`

**Admin Features**
- Protected sidebar shell (`AdminShell`) shared across `/dashboard`, `/orders`, and `/add-product`
- Live analytics dashboard (`/dashboard`) with KPI cards, interactive revenue bar chart (`14D`, `4M`, `6M`, `1Y` defaulting to `1Y`), order status distribution, payment mix, recent orders, top sellers, category breakdown, and low-stock watchlist
- Order management console (`/orders`) with pipeline counts, status filtering, search, copyable order IDs, fulfillment progress bar, detail modal, and email-triggering status updates (`confirmed`, `processing`, `shipped`, `delivered`, `cancelled`)
- Product catalog studio (`/add-product`) with Grid/Table toggle, stock filters, live product-card preview modal, size/color presets, and MongoDB-backed create/update/delete actions

## Tech Stack

| Package | Version | Role |
| --- | --- | --- |
| `next` | `16.1.2` | App Router framework, SSR, Server Actions, API routes |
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

## Database Collections

All collections reside in the database specified by `MONGODB_DB`.

| Collection | Key Fields | Notes |
| --- | --- | --- |
| `users` | `provider`, `providers`, `name`, `email`, `password`, `image`, `role` | `email` stored lowercase; `providers` tracks linked sign-in methods; `role` is `"user"` or `"admin"` |
| `products` | `title`, `price`, `discount`, `finalPrice`, `category`, `subcategory`, `brand`, `description`, `material`, `fit`, `gender`, `sizes`, `colors`, `washCare`, `tags`, `qna`, `image`, `stock`, `ratings`, `reviews`, `sold`, `featured` | `category` uses `"Men Wear"`, `"Ladies Wear"`, `"Kids Wear"` |
| `cart` | `productId`, `email`, `title`, `quantity`, `image`, `price`, `username`, `selectedColor`, `selectedSize` | `price` stores discounted unit price; unique per user/product/variant |
| `orders` | `userId`, `userEmail`, `userName`, `firstName`, `lastName`, `phone`, `address`, `city`, `postalCode`, `specialInstructions`, `items`, `subtotal`, `shippingCost`, `discount`, `totalPrice`, `currency`, `paymentMethod`, `paymentStatus`, `transactionId`, `status`, `createdAt`, `updatedAt`, `cancelledAt` | `paymentMethod` is `"cod"` or `"stripe"` |
| `payments` | `customerName`, `customerEmail`, `amount`, `currency`, `transactionId`, `paymentStatus`, `sessionId`, `paidAt` | Written after Stripe Checkout verification |
| `pending_orders` | `userEmail`, `customerName`, `customerEmail`, `shippingDetails`, `items`, `subtotal`, `shippingCost`, `discount`, `totalPrice`, `currency`, `createdAt` | Temporary payload referenced by Stripe metadata; deleted after verification or rollback |

## Server Actions and API Routes

### API Route Handlers

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` / `POST` | `/api/auth/[...nextauth]` | NextAuth authentication and session endpoints |
| `POST` | `/api/create-checkout-session` | Re-prices cart from MongoDB, applies shipping/coupon rules, inserts `pending_orders`, and creates a Stripe Checkout Session |
| `POST` | `/api/verify-payment?session_id=...` | Verifies Stripe payment status, deduplicates by `transactionId`, writes `payments` and `orders`, clears `cart`, sends email memos with attached PDF receipt, and returns the structured `receipt` payload |

### Server Actions

**`src/actions/server/auth.js`**
- `postUser(payload)` — hashes password, inserts user, sends welcome email
- `loginUser(payload)` — verifies email and password against bcrypt hash (guards missing password on OAuth-only accounts)

**`src/actions/server/Product.js`**
- `getProducts(page = 1, limit = 9)` — paginated catalog query returning `{ products, total, page, totalPages }`
- `getSingleProduct(id)` — fetches a single product by validated 24-hex ObjectId
- `getBestSellers(limit = 8)` — sorts by `sold` descending
- `getNewArrivals(limit = 4)` — sorts by `_id` descending
- `searchProducts(query, limit = 6)` — escaped case-insensitive regex match across `title`, `category`, `brand`, `subcategory`
- `getFilterOptions()` — extracts sorted `sizes`, `colors`, and `categories` using projected `find()`
- `getFilteredProducts(params)` — filtered, sorted, paginated query for `/products`
- `createProduct(payload)` / `updateProduct(id, payload)` / `deleteProduct(id)` — admin-guarded CRUD mutations with payload sanitization and `revalidatePath()`

**`src/actions/server/cart.js`**
- `handleCart(productId, quantity = 1, variant = {})` — adds item or increments matching variant quantity (capped at 10)
- `getCart()` — returns cached, serialized cart items for the current authenticated user
- `increaseItemDb(id, quantity)` / `decreaseItemDb(id, quantity)` — updates cart quantity with ownership and bounds checks
- `deleteItemsFromCart(id)` — removes a single item owned by the current user
- `clearCart()` — deletes all cart items for the current user

**`src/actions/server/order.js`**
- `createOrder(payload)` — creates a COD order from the user's cart with server-calculated totals, clears cart, and emails memos + PDF receipt
- `updateOrderStatus(orderId, newStatus)` — admin-guarded status update with allowlist check and customer status email
- `getOrders()` — fetches serialized orders for the signed-in user sorted newest first
- `cancelOrder(orderId)` — cancels a user's `pending` or `confirmed` order with email notice
- `deleteOrder(orderId)` — deletes a user's order if not `shipped` or `delivered`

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
- Configure `http://localhost:3000/api/auth/callback/google` and your production domain callback URL in Google Cloud Console.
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
5. Deploy and verify sign-in, catalog queries, COD orders, Stripe checkout, and email PDF receipts.

## Known Limitations and Roadmap

Current items worth addressing before scaling to full production volume:
- Stripe checkout fulfills orders inside `/api/verify-payment` after browser redirect; adding a signed Stripe webhook handler will ensure fulfillment even if a customer closes the tab before returning.
- The wishlist (`WishlistProvider`) is persisted in browser `localStorage` rather than synced across devices in MongoDB.
- The footer newsletter form, contact form, and `/forgot-password` form currently handle submissions client-side without backend database/email endpoints.
- Product image hosting uses external URLs (`i.ibb.co.com`); moving assets to a dedicated CDN (such as Cloudinary or S3) would improve reliability and caching.

Planned improvements:
- Signed Stripe webhook handler (`checkout.session.completed`)
- MongoDB-backed wishlist sync and customer address book
- Password reset token flow and persistent contact/newsletter endpoints
- Automated unit and integration tests for pricing rules, cart operations, and authorization guards

## Contributing

1. Fork the repository and create a feature branch.
2. Keep modules focused and under 200 lines per source file, matching the repository convention.
3. Run `npm run lint` before submitting.
4. Open a pull request describing what changed and how it was verified.

## License

This project is open-source for viewing, learning, and community contributions with attribution to the original author. Commercial use requires permission from the author.

## Contact

Siratim Mustakim Chowdhury

- Email: chowdhurysiratimmustakim@gmail.com
- GitHub: https://github.com/SiratimMChy
- LinkedIn: https://www.linkedin.com/in/siratim-mustakim-chowdhury/
- Live Demo: https://orvella-zeta.vercel.app
