export const PRIVACY_POLICY_SECTIONS = [
  {
    id: "information-collected",
    title: "Information We Collect",
    paragraphs: [
      "When you browse or shop on Orvella, we collect only the information needed to run your account, process orders, and provide support:",
    ],
    bullets: [
      "Account details: your name, email address, and securely hashed password (never stored as plain text).",
      "Google sign-in: basic profile details (name, email, and profile image) when you choose Google OAuth.",
      "Order & delivery details: shipping address, city, postal code, phone number, and ordered items.",
      "Saved preferences: shopping cart items and wishlist products synced to your account.",
      "Support & updates: messages sent through our Contact form and email addresses submitted to our newsletter.",
    ],
  },
  {
    id: "how-we-use",
    title: "How We Use Your Information",
    bullets: [
      "Process, ship, and manage your orders, returns, and exchanges.",
      "Send order confirmations, payment receipts, password reset links, and support replies.",
      "Sync your wishlist and cart smoothly across sessions after you sign in.",
      "Prevent fraudulent orders, protect accounts, and improve store performance.",
      "Send new-arrival updates only when you opt in to our newsletter.",
    ],
  },
  {
    id: "payments",
    title: "Payment Security",
    paragraphs: [
      "Online card payments are handled directly through Stripe Checkout over encrypted HTTPS connections. Orvella does not collect, process, or store your full card number, CVV, or bank credentials on our servers.",
      "For Cash on Delivery (COD) orders, we share only the necessary delivery contact details with our courier partner to complete fulfillment.",
    ],
  },
  {
    id: "auth-security",
    title: "Account & Password Security",
    paragraphs: [
      "Authentication sessions are managed through NextAuth.js with protected customer and admin routes. Password reset links use single-use, SHA-256 hashed tokens that expire after 30 minutes and are sent only upon request.",
    ],
  },
  {
    id: "cookies-storage",
    title: "Cookies & Local Storage",
    paragraphs: [
      "We use essential cookies to keep you signed in and maintain site functionality. Guest cart items, guest wishlist selections, and your light or dark theme preference may be stored in your browser's local storage for convenience.",
    ],
  },
  {
    id: "data-sharing",
    title: "Third-Party Services & Sharing",
    paragraphs: [
      "We never sell or rent your personal information. We share limited data only with trusted services required to operate Orvella:",
    ],
    bullets: [
      "Stripe for secure card payment processing and verification.",
      "Google OAuth when you opt to sign in with Google.",
      "MongoDB hosting and Vercel infrastructure for storing app data and serving the website.",
      "Email delivery services (Nodemailer / SMTP) for transactional order and reset emails.",
    ],
  },
  {
    id: "your-rights",
    title: "Your Choices & Data Requests",
    paragraphs: [
      "You can review your orders and manage your wishlist from your account at any time. To unsubscribe from newsletter emails or request correction or deletion of your account data, email us at hello@orvella.com.",
    ],
  },
];
