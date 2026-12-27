# Orvella

Full-stack fashion e-commerce platform built with Next.js 16 App Router, React 19, MongoDB, NextAuth, and Stripe. Designed for browsing men's, ladies', and kids' apparel with cart persistence, dual checkout (Cash on Delivery and Stripe), transactional email invoices, and role-based admin views.

Live demo: https://orvella-zeta.vercel.app

## Table of Contents

- [Overview](#overview)
- [Software Architecture](#software-architecture)
  - [Layered Overview](#layered-overview)
  - [Request and Integration Diagram](#request-and-integration-diagram)
  - [Core Application Flows](#core-application-flows)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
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

Orvella uses a single Next.js 16 repository for both storefront rendering and backend mutations. Read-heavy pages fetch data directly from MongoDB through Server Components and Server Actions, while Stripe payment initialization and verification run through dedicated Route Handlers. Authentication uses NextAuth with JWT sessions supporting email/password credentials and Google OAuth.

The storefront uses a consistent orange-gradient accent palette (`#F97316` to `#EA580C`) paired with white surfaces, dark obsidian contrast panels (`#0F1114`), a responsive 2/3/4 column product grid, an inline vector Fabric Loop logo (`Logo.jsx`), and a distraction-free auth shell that hides navigation and footer chrome on `/login` and `/register`.

## Software Architecture

### Layered Overview

| Layer | Location | Responsibility |
| --- | --- | --- |
| App Shell and Routing | `src/app/` | App Router pages, route-level loading skeletons, error boundaries, and SEO metadata |
| Layout Chrome | `src/components/layouts/` | `SiteShell` (hides header/footer on auth routes), sticky `Navbar` with live search and cart badge, compact dark `Footer`, inline SVG `Logo` |
| UI Components | `src/components/` | Feature-grouped client and server components (`home/`, `Cards/`, `Links/`, `auth/`, `products/`, `admin/`, `skeleton/`) |
| Server Actions | `src/actions/server/` | Authenticated RPC-style mutations and queries for auth, products, cart, and orders |
| API Route Handlers | `src/app/api/` | NextAuth handler plus Stripe checkout session creation and payment verification endpoints |
| Integration Utilities | `src/lib/` | MongoDB client helper, NextAuth configuration, Nodemailer SMTP transport, and HTML email templates |

### Request and Integration Diagram

```text
Browser (Client Components)
  |
  |-- Page navigation & SSR ---------> Next.js App Router (src/app/)
  |                                       |
  |                                       +-- Server Components (Home, Product Details,
  |                                       |   Cart, My Orders, Admin Orders, Add Product)
  |                                       |
  |-- Form & UI mutations -----------> Server Actions (src/actions/server/)
  |   (auth, cart, orders, search)        |-- auth.js    (register/login, bcryptjs)
  |                                       |-- Product.js (queries, pagination, search)
  |                                       |-- cart.js    (add, update qty, delete, clear)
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
       (users, products, cart,     (Checkout Sessions,     (Nodemailer invoices
        orders, payments,           Payment Intents)        & status alerts)
        pending_orders)
```

### Core Application Flows

**Authentication and Role-Based Access**
- Credentials signup hashes passwords with `bcryptjs` (14 rounds) and assigns `role: "user"`.
- Google OAuth checks for an existing user by email and blocks cross-provider sign-in when `provider` does not match.
- NextAuth JWT and session callbacks attach `role` and `email` to `session.user`.
- Admin pages (`/orders`, `/add-product`) validate `session?.user?.role === "admin"` on the server and redirect unauthorized visitors to `/`.
- `SiteShell` reads the active pathname and omits the announcement bar, navbar, and footer on `/login` and `/register`.

**Catalog Discovery and Live Cart Sync**
- Listing routes (`/products`, `/men`, `/ladies`, `/kids`) render a responsive 2-column (mobile), 3-column (tablet), and 4-column (desktop) grid backed by `ProductCard`.
- Navbar live search debounces user input (250 ms) and invokes `searchProducts()`, which escapes regex input and matches `title`, `category`, `brand`, and `subcategory`.
- Product detail pages combine a Server Component (`src/app/products/[id]/page.jsx`) with a client control panel (`ProductDetailsClient.jsx`) for color/size selection, quantity stepping (`1..10` bounded by stock), and wishlist toggle.
- After successful cart mutations in `CartButton` or `CartItem`, a lightweight browser event (`orvella:cart-updated`) notifies `Navbar` to refresh the bag count without requiring full-page reloads or global state libraries.

**Cash on Delivery (COD) Order Flow**
1. User submits shipping details on `/checkout` with `paymentMethod: "cod"`.
2. Client calls the `createOrder()` Server Action.
3. Server verifies the session, reads the user's cart from MongoDB, computes `totalPrice`, inserts an order document with `status: "confirmed"`, and clears the cart.
4. Customer invoice and admin notification emails are sent via Nodemailer (email errors are logged without failing the order).

**Stripe Hosted Checkout Flow**
1. User selects Stripe on `/checkout` and posts cart items plus shipping details to `POST /api/create-checkout-session`.
2. The handler validates items and prices, filters `product_data.images` to valid `http`/`https` URLs, and saves the full order payload in the `pending_orders` collection so Stripe metadata only stores a 24-character `pendingOrderId` (avoiding Stripe's 500-character metadata value limit).
3. Redirect URLs (`success_url`, `cancel_url`) derive from the incoming request origin with a `NEXTAUTH_URL` fallback so both local development and production deployments redirect back accurately.
4. If session creation fails, the inserted `pending_orders` record is removed and the actual Stripe error message is returned to the client.
5. On `/payment-success`, the client calls `POST /api/verify-payment?session_id=...`. The server retrieves the Stripe session, verifies `payment_status === "paid"`, prevents duplicate processing by checking `transactionId`, loads items and shipping details from `pending_orders` (falling back to legacy metadata if present), inserts records into `payments` and `orders`, removes the `pending_orders` entry, and sends confirmation emails.

**Pricing Rules**
- Shipping is `100 BDT` for subtotals below `5,000 BDT` and free for subtotals of `5,000 BDT` or more.
- Checkout applies an automatic 5% discount when subtotal is `10,000 BDT` or more.

## Features

**Storefront and Customer Features**
- Editorial homepage with crossfade hero slider, category banners (`Men Wear`, `Ladies Wear`, `Kids Wear`), Best Sellers, New Arrivals, bento-style About section, and split Contact section
- Category and full catalog pages with search, category filter, pagination, and skeleton loaders
- Product detail page with image preview, rating breakdown, specifications (`material`, `fit`, `gender`, `brand`), care instructions, Q&A, tags, stock indicator, and quantity-aware Add to Cart
- Persistent shopping cart with quantity increment/decrement (1 to 10), item removal, and live navbar badge count
- Checkout supporting Cash on Delivery and Stripe Checkout
- Order history (`/my-orders`) with 10-second polling, toast alerts on status changes, detail modal, cancellation (before shipping), and deletion of eligible orders
- Authentication with email/password and Google OAuth
- Informational pages: `/about`, `/contact`, `/faq`, `/why-choose-us`

**Admin Features**
- Protected order management dashboard (`/orders`) with status counts, search/status filtering, detail modal, and status updates (`confirmed`, `processing`, `shipped`, `delivered`, `cancelled`) that send customer update emails
- Protected product catalog dashboard (`/add-product`) with search, category filter, stats overview, detail modal, and add/edit form modals

## Tech Stack

| Package | Version | Role |
| --- | --- | --- |
| `next` | `16.1.2` | App Router framework, SSR, Server Actions, API routes |
| `react` / `react-dom` | `19.2.3` | UI rendering |
| `mongodb` | `7.0.0` | Native MongoDB driver |
| `next-auth` | `4.24.13` | Credentials and Google OAuth with JWT sessions |
| `stripe` | `20.4.0` | Server-side Checkout Session creation and verification |
| `@stripe/stripe-js` | `8.8.0` | Client-side Stripe loader |
| `nodemailer` | `7.0.12` | Transactional emails via Gmail SMTP |
| `bcryptjs` | `3.0.3` | Password hashing |
| `tailwindcss` | `4.1.18` | Utility-first styling (`@tailwindcss/postcss`) |
| `daisyui` | `5.5.14` | Theme plugin and utility primitives |
| `swiper` | `12.0.3` | Hero carousel with fade effect |
| `sweetalert2` | `11.26.17` | Confirmation dialogs and toast notifications |
| `react-icons` / `@heroicons/react` | `5.5.0` / `2.2.0` | UI icon sets |

## Project Structure

```text
orvella/
├── public/
│   ├── assets/                        # Brand imagery and static hero/category photos
│   ├── placeholder-product.svg        # Fallback image for broken product URLs
│   └── site.webmanifest
├── src/
│   ├── actions/
│   │   └── server/
│   │       ├── auth.js                # postUser, loginUser
│   │       ├── cart.js                # handleCart, getCart, update/delete/clear cart
│   │       ├── order.js               # createOrder, updateOrderStatus, get/cancel/delete order
│   │       └── Product.js             # getProducts, getSingleProduct, best sellers, new arrivals, search
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.js
│   │   │   ├── create-checkout-session/route.js
│   │   │   └── verify-payment/route.js
│   │   ├── about/page.jsx
│   │   ├── add-product/page.jsx       # Admin product management (protected)
│   │   ├── cart/page.jsx
│   │   ├── checkout/page.jsx
│   │   ├── contact/page.jsx
│   │   ├── faq/page.jsx
│   │   ├── kids/page.jsx
│   │   ├── ladies/page.jsx
│   │   ├── login/page.jsx             # Distraction-free auth shell
│   │   ├── men/page.jsx
│   │   ├── my-orders/                 # Customer order history + loading state
│   │   ├── orders/page.jsx            # Admin order management (protected)
│   │   ├── payment-cancelled/page.jsx
│   │   ├── payment-success/page.jsx
│   │   ├── products/                  # Catalog page, loading state, [id] detail route
│   │   ├── provider-mismatch/page.jsx
│   │   ├── register/page.jsx          # Distraction-free auth shell
│   │   ├── update-admin/page.jsx
│   │   ├── why-choose-us/page.jsx
│   │   ├── error.jsx
│   │   ├── globals.css                # Tailwind v4 + DaisyUI theme tokens
│   │   ├── layout.jsx                 # Root layout, metadata, NextAuthProvider, SiteShell
│   │   ├── not-found.jsx
│   │   └── page.jsx                   # Storefront homepage
│   ├── components/
│   │   ├── admin/                     # Orders.jsx, Products.jsx
│   │   ├── auth/                      # LoginForm.jsx, RegisterForm.jsx, SocialButton.jsx
│   │   ├── Cards/                     # ProductCard.jsx, CartItem.jsx
│   │   ├── home/                      # Hero, CategoryCards, BestSellers, NewArrivals, Cart, CheckOut, MyOrders
│   │   ├── layouts/                   # SiteShell.jsx, Navbar.jsx, Footer.jsx, Logo.jsx
│   │   ├── Links/                     # NavLink.jsx, AuthButtons.jsx, CartButton.jsx
│   │   ├── products/                  # ProductDetailsClient.jsx
│   │   ├── providers/                 # NextAuthProvider.jsx, proxy.js
│   │   └── skeleton/                  # ProductSkeleton.jsx
│   └── lib/
│       ├── AdminInvoice.js            # Admin notification HTML template
│       ├── authOptions.js             # NextAuth providers and callbacks
│       ├── dbConnect.js               # MongoDB connection and collection constants
│       ├── orderInvoice.js            # Customer invoice HTML template
│       ├── sendEmail.js               # Nodemailer transport wrapper
│       └── stripe.js                  # Client Stripe loader
├── eslint.config.mjs
├── jsconfig.json
├── next.config.mjs
├── postcss.config.mjs
├── package.json
└── STRIPE_SETUP.md
```

## Database Collections

All collections live in the database configured by `MONGODB_DB`.

| Collection | Key Fields | Notes |
| --- | --- | --- |
| `users` | `provider`, `name`, `email`, `password`, `image`, `role` | `email` stored lowercase; `role` is `"user"` or `"admin"` |
| `products` | `title`, `price`, `discount`, `finalPrice`, `category`, `subcategory`, `brand`, `description`, `material`, `fit`, `gender`, `sizes`, `colors`, `washCare`, `tags`, `qna`, `image`, `stock`, `ratings`, `reviews`, `sold`, `featured` | `category` uses `"Men Wear"`, `"Ladies Wear"`, `"Kids Wear"` |
| `cart` | `productId`, `email`, `title`, `quantity`, `image`, `price`, `username` | `price` stores the unit price after discount |
| `orders` | `userId`, `userEmail`, `userName`, `firstName`, `lastName`, `phone`, `address`, `city`, `postalCode`, `specialInstructions`, `items`, `totalPrice`, `paymentMethod`, `paymentStatus`, `transactionId`, `status`, `createdAt`, `updatedAt`, `cancelledAt` | `paymentMethod` is `"cod"` or `"stripe"` |
| `payments` | `customerName`, `customerEmail`, `amount`, `currency`, `transactionId`, `paymentStatus`, `sessionId`, `paidAt` | Written after Stripe session verification |
| `pending_orders` | `customerName`, `customerEmail`, `shippingDetails`, `items`, `createdAt` | Temporary checkout payload referenced by Stripe metadata; deleted after verification or rollback |

## Server Actions and API Routes

### API Route Handlers

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` / `POST` | `/api/auth/[...nextauth]` | NextAuth authentication and session endpoints |
| `POST` | `/api/create-checkout-session` | Creates `pending_orders` record and Stripe Checkout Session |
| `POST` | `/api/verify-payment?session_id=...` | Verifies Stripe payment status, creates `payments` and `orders` records, sends emails |

### Server Actions

**`src/actions/server/auth.js`**
- `postUser(payload)` — hashes password, inserts user, sends welcome email
- `loginUser(payload)` — verifies email and password against bcrypt hash

**`src/actions/server/Product.js`**
- `getProducts(page = 1, limit = 9)` — returns `{ products, total, page, totalPages }`
- `getSingleProduct(id)` — fetches a single product by 24-char ObjectId string
- `getBestSellers(limit = 8)` — sorts by `sold` descending
- `getNewArrivals(limit = 4)` — sorts by `_id` descending
- `searchProducts(query, limit = 6)` — escaped case-insensitive regex match across `title`, `category`, `brand`, `subcategory`

**`src/actions/server/cart.js`**
- `handleCart(productId, quantity = 1)` — adds item or increments existing cart quantity (capped between 1 and 10 per call)
- `getCart()` — returns serialized cart items for the current authenticated user
- `increaseItemDb(id, quantity)` / `decreaseItemDb(id, quantity)` — updates cart quantity
- `deleteItemsFromCart(id)` — removes a single item owned by the current user
- `clearCart()` — deletes all cart items for the current user

**`src/actions/server/order.js`**
- `createOrder(payload)` — creates COD order from current cart, clears cart, sends customer and admin emails
- `updateOrderStatus(orderId, newStatus)` — updates order status and sends status email
- `getOrders()` — fetches orders for the signed-in user sorted newest first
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
```

Notes:
- Generate `NEXTAUTH_SECRET` with `openssl rand -base64 32`.
- Configure `http://localhost:3000/api/auth/callback/google` (and your production domain callback URL) in Google Cloud Console.
- `EMAIL_PASS` must be a Gmail App Password (requires 2-Step Verification).
- Never commit `.env` files to version control; `.env` and `.env*` are ignored via `.gitignore`.
- See [STRIPE_SETUP.md](./STRIPE_SETUP.md) for test card numbers and Stripe dashboard setup.

## Deployment

Orvella is deployed on Vercel:

1. Import the repository into Vercel.
2. Add all environment variables from the section above, setting `NEXTAUTH_URL` to the production domain.
3. Add the production Google OAuth redirect URI (`https://<your-domain>/api/auth/callback/google`).
4. Ensure MongoDB Atlas network access allows connections from your deployment environment.
5. Deploy and verify sign-in, catalog queries, COD orders, Stripe test-mode checkout, and email delivery.

## Known Limitations and Roadmap

Current implementation notes worth keeping in mind before scaling to live traffic:
- `POST /api/create-checkout-session` charges in `currency: "usd"` using numeric item prices directly (BDT-to-USD conversion is not yet applied).
- `POST /api/verify-payment` removes the `pending_orders` document after creating the order, but does not yet clear the user's `cart` collection or enforce a Stripe webhook fallback if the user closes the tab before redirecting to `/payment-success`.
- On `/products/[id]`, color, size, and wishlist buttons manage client UI state only; the MongoDB cart schema currently stores `productId`, `quantity`, `price`, `title`, and `image` without selected variant attributes.
- The footer newsletter input and contact form display client-side confirmation messages and are not yet backed by database collections or API endpoints.
- In `src/components/admin/Products.jsx`, the add, edit, and delete product modal handlers are wired as UI stubs pending server mutation endpoints.
- `src/components/providers/proxy.js` holds route-protection helper logic but is not registered as a root `src/middleware.js` file; protected pages currently rely on server-side `getServerSession` checks.

Planned improvements:
- BDT-to-USD conversion (or BDT-capable gateway integration) and Stripe webhook fulfillment
- Persisting selected color/size variants in cart and orders, plus a database-backed wishlist
- Server actions for admin product CRUD and contact/newsletter submissions
- Automated tests for cart totals, checkout flows, and server action authorization

## Contributing

1. Fork the repository and create a feature branch.
2. Keep changes focused and run `npm run lint` before submitting.
3. Open a pull request describing what changed and how it was tested.

## License

This project is open-source for viewing, learning, and community contributions with attribution to the original author. Commercial use requires permission from the author.

## Contact

Siratim Mustakim Chowdhury

- Email: chowdhurysiratimmustakim@gmail.com
- GitHub: https://github.com/SiratimMChy
- LinkedIn: https://www.linkedin.com/in/siratim-mustakim-chowdhury/
- Live Demo: https://orvella-zeta.vercel.app
