# Orvella

Orvella is a modern fashion e-commerce store I designed and built for men's, ladies', and kids' clothing. Shoppers can browse products with smart filters, pick sizes and colors, save favorites to a wishlist, switch between light and dark mode, pay with Cash on Delivery or Stripe, and automatically receive a clean PDF receipt by email. Admins get their own dashboard to track sales, manage orders, and add or edit products.

Live demo: https://orvella-zeta.vercel.app

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Software Architecture](#software-architecture)
  - [System Architecture](#system-architecture)
  - [Software Architectural Design](#software-architectural-design)
  - [Data Flow Diagram (DFD)](#data-flow-diagram-dfd)
- [Project File Architecture](#project-file-architecture)
- [API Endpoints and Server Actions](#api-endpoints-and-server-actions)
- [Features](#features)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Known Limitations and Next Steps](#known-limitations-and-next-steps)
- [License](#license)
- [Contact](#contact)

## Overview

The whole store lives inside a single Next.js 16 app so it is simple to run, update, and deploy. Pages that just display data load straight from MongoDB on the server, while actions like signing in, updating the cart, placing an order, or managing products run safely on the backend with real checks for prices, stock, and user roles.

On the design side, Orvella uses an orange gradient accent (`#F97316` to `#EA580C`) across both light and dark themes, a responsive 2/3/4 column product grid, distraction-free login and register pages, and a clean sidebar dashboard for admins. Under the hood, all 130 `.js` and `.jsx` source files in `src/` are split into small, easy-to-read modules—every single file is under 200 lines.

## Tech Stack

| Category | Technologies |
| --- | --- |
| Frontend & Framework | Next.js 16 (App Router), React 19, Tailwind CSS v4, DaisyUI v5 |
| Database | MongoDB Atlas (native `mongodb` driver, strict API v1) |
| Authentication | NextAuth v4 (Email/Password with `bcryptjs` + Google OAuth) |
| Payments | Stripe Checkout & Coupons (BDT default) + Cash on Delivery |
| Emails & Receipts | Nodemailer (Gmail SMTP) + custom zero-dependency A4 PDF generator |
| UI Utilities | Swiper (hero slider), SweetAlert2 (alerts & toasts), React Icons, Heroicons |

| Package | Version | What It Does |
| --- | --- | --- |
| `next` | `16.1.2` | Pages, server rendering, Server Actions, and API routes |
| `react` / `react-dom` | `19.2.3` | Powers all interactive UI components |
| `mongodb` | `7.0.0` | Connects directly to MongoDB Atlas collections |
| `next-auth` | `4.24.13` | Handles login sessions for email/password and Google |
| `stripe` | `20.4.0` | Creates checkout sessions, applies coupons, and verifies payments |
| `@stripe/stripe-js` | `8.8.0` | Loads Stripe tools on the client side |
| `nodemailer` | `7.0.12` | Sends order emails and attaches the PDF receipt |
| `bcryptjs` | `3.0.3` | Hashes and checks user passwords safely |
| `tailwindcss` | `4.1.18` | Utility-first styling and responsive layout (`@tailwindcss/postcss`) |
| `daisyui` | `5.5.14` | Theme plugin and handy UI styling primitives |
| `swiper` | `12.0.3` | Smooth crossfade slider in the homepage hero section |
| `sweetalert2` | `11.26.17` | Styled confirmation popups and toast notifications |
| `react-icons` / `@heroicons/react` | `5.5.0` / `2.2.0` | Interface icons across the storefront and admin panel |

## Software Architecture

Everything is organized cleanly by job so a developer can jump into any part of the project right away. Client components handle clicks and forms, a route guard keeps private pages protected, Server Actions and API routes handle business logic and security, and helper files in `src/lib/` talk to MongoDB, Stripe, Google, and Gmail.

### System Architecture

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

### Software Architectural Design

| Layer | Location | What It Handles | Uses |
| --- | --- | --- | --- |
| Route Guard | `src/proxy.js` | Sends signed-out visitors to `/login` when opening `/dashboard`, `/cart`, `/checkout`, or `/my-orders` | `next-auth/jwt`, `next/server` |
| App Router Pages | `src/app/` | Page layouts, SEO metadata, loading states, error screens, and admin access checks | Components, Server Actions, `src/lib/` |
| Chrome & Shells | `src/components/layouts/`, `src/components/admin/AdminShell.jsx` | Storefront navbar/footer (`SiteShell`), clean auth screens, printable view hiding, and admin sidebar | UI components, session state, `navData.js` |
| Feature UI Modules | `src/components/` | Small, focused components grouped by feature (`home/`, `products/`, `payment/`, `admin/`, `auth/`, `Cards/`, `Links/`, `contact/`, `ui/`) | Shared libs (`orderMeta.js`), Server Actions, APIs |
| Static Content Data | `src/data/` | Plain data arrays for FAQ and Why Choose Us pages | Icons only where needed |
| Server Actions | `src/actions/server/` | Secure server functions for login, products, cart, and orders with role and input checks | `src/lib/`, MongoDB, NextAuth session |
| Route Handlers | `src/app/api/` | NextAuth login endpoints and Stripe checkout/verification routes | `src/lib/`, Stripe SDK, MongoDB |
| Domain & Libs | `src/lib/` | Database helper, auth rules, PDF builder, email templates, and Gmail SMTP wrapper | Environment config, external SDKs |

### Data Flow Diagram (DFD)

```mermaid
flowchart LR
  Customer["Customer"]
  Admin["Admin"]
  Google["Google OAuth"]
  Stripe["Stripe API"]
  SMTP["Gmail SMTP"]

  P1("1.0 Auth and Sessions")
  P2("2.0 Catalog and Search")
  P3("3.0 Cart and Pricing")
  P4("4.0 Checkout and Payment")
  P5("5.0 Orders and Analytics")
  P6("6.0 PDF Receipt and Email")

  D1[("users")]
  D2[("products")]
  D3[("cart")]
  D4[("pending_orders")]
  D5[("orders")]
  D6[("payments")]

  Customer -->|Credentials / Google sign-in| P1
  P1 <--> Google
  P1 <--> D1
  P1 -->|JWT session| Customer
  P1 -->|Admin JWT session| Admin

  Customer -->|Browse / filter / search| P2
  Admin -->|Create / update / delete product| P2
  P2 <--> D2
  P2 -->|Product listings & details| Customer

  Customer -->|Add / update / remove variant| P3
  D2 -->|Authoritative price & stock| P3
  P3 <--> D3

  Customer -->|Shipping & payment choice| P4
  D3 -->|Cart items| P4
  D2 -->|Server re-pricing| P4
  P4 -->|Temp checkout payload| D4
  P4 <--> Stripe
  P4 -->|Verified payment record| D6
  P4 -->|Confirmed order| D5
  P4 -->|Clear cart & temp order| D3
  P4 -->|Remove pending record| D4
  P4 -->|Order summary| P6

  Admin -->|View metrics / update status| P5
  Customer -->|View / cancel / delete order| P5
  P5 <--> D5
  D2 -->|Stock & category mix| P5
  P5 -->|Status update event| P6

  P6 -->|Invoice + A4 PDF receipt| SMTP
  SMTP -->|Email notifications| Customer
  SMTP -->|Order alerts| Admin
```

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
│   │   ├── login/page.jsx                         # Clean auth screen (no header/footer)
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
│   │   ├── register/page.jsx                      # Clean auth screen (no header/footer)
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
│   │   │   ├── AuthBrandPanel.jsx                 # Shared split panel for login/register
│   │   │   ├── authValidation.js                  # Password rules and OAuth error messages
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
│   │   │   │   ├── OrderConfirmedModal.jsx        # Receipt-style order confirmation popup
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
│   │       └── OrvellaSelect.jsx                  # Custom themed dropdown select
│   ├── data/
│   │   ├── faqData.js
│   │   └── whyChooseUsData.js
│   └── lib/
│       ├── AdminInvoice.js                        # Admin order alert HTML email
│       ├── analyticsHelpers.js                    # Order and product analytics aggregator
│       ├── authOptions.js                         # NextAuth providers and account linking
│       ├── dbConnect.js                           # MongoDB client and collection map
│       ├── invoiceShared.js                       # Shared email escaping and formatters
│       ├── orderInvoice.js                        # Customer invoice HTML email
│       ├── orderMeta.js                           # Shared order status styles and formatters
│       ├── orderServerHelpers.js                  # Order validation, formatting, email sending
│       ├── pdfPrimitives.js                       # Low-level PDF text and layout helpers
│       ├── productHelpers.js                      # Filter, sort, and product payload helpers
│       ├── receiptPdf.js                          # Pure Node.js A4 PDF receipt builder
│       ├── sendEmail.js                           # Nodemailer SMTP helper with attachments
│       ├── stripe.js                              # Client Stripe loader
│       └── stripeHelpers.js                       # Server re-pricing and receipt builder
├── eslint.config.mjs
├── jsconfig.json
├── LICENSE.md
├── next.config.mjs
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── README.md
└── STRIPE_SETUP.md
```

## API Endpoints and Server Actions

### API Route Handlers

| Method | Path | Access | What It Does |
| --- | --- | --- | --- |
| `GET` / `POST` | `/api/auth/[...nextauth]` | Public | Handles sign-in, Google OAuth callbacks, sessions, and CSRF protection |
| `POST` | `/api/create-checkout-session` | Optional session | Re-checks product prices in MongoDB, applies shipping/coupon rules, saves a temporary `pending_orders` record, and returns Stripe's checkout URL |
| `POST` | `/api/verify-payment?session_id=...` | Stripe session proof | Confirms payment succeeded, avoids duplicates, saves `payments` and `orders`, clears the cart, emails the PDF receipt, and returns receipt data |

### Server Actions

| Module | Exported Actions |
| --- | --- |
| `src/actions/server/auth.js` | `postUser(payload)`, `loginUser(payload)` |
| `src/actions/server/Product.js` | `getProducts(page, limit)`, `getSingleProduct(id)`, `getBestSellers(limit)`, `getNewArrivals(limit)`, `searchProducts(query, limit)`, `getFilterOptions()`, `getFilteredProducts(params)`, `createProduct(payload)`, `updateProduct(id, payload)`, `deleteProduct(id)` |
| `src/actions/server/cart.js` | `handleCart(productId, quantity, variant)`, `getCart()`, `increaseItemDb(id, quantity)`, `decreaseItemDb(id, quantity)`, `deleteItemsFromCart(id)`, `clearCart()` |
| `src/actions/server/order.js` | `createOrder(payload)`, `updateOrderStatus(orderId, newStatus)`, `getOrders()`, `cancelOrder(orderId)`, `deleteOrder(orderId)` |

## Features

**For Shoppers**
- Clean homepage with a fade hero slider, category cards (`Men Wear`, `Ladies Wear`, `Kids Wear`), Best Sellers, New Arrivals, About, and Contact sections
- Full product catalog (`/products`) with search, sorting, and filters for category, size, color, price range, and sale items, plus dedicated `/men`, `/ladies`, and `/kids` pages
- Detailed product pages with ratings, fabric/fit specs, care instructions, Q&A, stock status, a size chart popup, wishlist toggle, and color/size selection before adding to cart
- Saved wishlist (`/wishlist`) and light/dark mode toggle remembered in `localStorage`
- Persistent shopping cart with variant tags, quantity controls (1 to 10), item removal, and live navbar bag count
- Checkout with both Cash on Delivery and Stripe card payment in BDT, free shipping from `5,000 BDT`, and an automatic 5% discount from `10,000 BDT`
- Printable receipt page (`/payment-success`) plus an emailed A4 PDF receipt
- Order tracking page (`/my-orders`) with automatic refresh, status-change alerts, order details popup, and cancel/delete options before shipping
- Email/password login and Google sign-in that safely links verified emails without losing existing cart or order history

**For Admins**
- Dedicated sidebar layout (`AdminShell`) connecting `/dashboard`, `/orders`, and `/add-product`
- Live analytics dashboard (`/dashboard`) with sales KPIs, an interactive revenue chart (`14D`, `4M`, `6M`, `1Y` defaulting to `1Y`), order status breakdown, payment split, recent orders, top sellers, category mix, and low-stock watchlist
- Order management (`/orders`) with status tabs, search, copyable order IDs, progress bar, full order popup, and status updates that email the customer automatically
- Product studio (`/add-product`) with Grid/Table views, stock filters, live card preview, size/color presets, and full MongoDB create, edit, and delete support

## Getting Started

### What You Need

- Node.js 18 or higher and npm
- A MongoDB Atlas cluster (or local MongoDB)
- Google Cloud OAuth 2.0 credentials
- A Stripe account (test mode keys work great for local dev)
- A Gmail account with an App Password for sending emails

### Run It Locally

```bash
git clone https://github.com/SiratimMChy/Orvella.git
cd Orvella
npm install
```

Add a `.env` file in the project root (see below), then start the dev server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the local Next.js development server |
| `npm run build` | Builds the production bundle |
| `npm start` | Runs the built app in production mode |
| `npm run lint` | Checks the codebase with ESLint |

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

Helpful notes:
- Generate `NEXTAUTH_SECRET` with `openssl rand -base64 32`.
- Add `http://localhost:3000/api/auth/callback/google` and your live domain callback URL in Google Cloud Console.
- If `.env` uses your live URL for `NEXTAUTH_URL`, put `NEXTAUTH_URL=http://localhost:3000` in `.env.local` while testing Google login locally.
- `EMAIL_PASS` must be a Gmail App Password (requires 2-Step Verification).
- Never push `.env` files to GitHub—they are ignored by `.gitignore`.
- Check [STRIPE_SETUP.md](./STRIPE_SETUP.md) for test cards and Stripe dashboard setup.

## Deployment

Orvella is deployed on Vercel:

1. Import the repository into Vercel.
2. Add all environment variables above with `NEXTAUTH_URL` pointing to your live domain.
3. Add your live Google OAuth redirect URI (`https://<your-domain>/api/auth/callback/google`).
4. Make sure MongoDB Atlas allows connections from your deployment.
5. Deploy and test login, browsing, COD orders, Stripe checkout, and email PDF receipts.

## Known Limitations and Next Steps

A few things I still plan to improve:
- Stripe orders currently finish inside `/api/verify-payment` after redirect—adding a Stripe webhook (`checkout.session.completed`) will cover cases where a buyer closes the tab before returning.
- The wishlist is saved in browser `localStorage` instead of syncing across devices in MongoDB.
- The newsletter, contact, and forgot-password forms currently submit on the client side without saving to the database or sending reset tokens yet.
- Product images are hosted on `i.ibb.co.com`; moving them to a dedicated CDN like Cloudinary or S3 will make loading even more reliable.
- Automated tests for pricing rules, cart checks, and admin permissions are planned next.

## License

Copyright (c) 2026 Siratim Mustakim Chowdhury. All rights reserved. This project and its design are my personal work—please do not copy, modify, or reuse any part of it without written permission. Read [LICENSE.md](./LICENSE.md) for the full notice.

## Contact

Siratim Mustakim Chowdhury

- Email: chysiratimmustakim@gmail.com
- GitHub: https://github.com/SiratimMChy
- LinkedIn: https://www.linkedin.com/in/siratim-mustakim-chowdhury/
- Live Demo: https://orvella-zeta.vercel.app
