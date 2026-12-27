import React from "react";
import Link from "next/link";
import {
  FaShippingFast,
  FaShieldAlt,
  FaUndo,
  FaHeadset,
  FaStar,
  FaCreditCard,
  FaLeaf,
  FaUsers,
  FaArrowRight,
} from "react-icons/fa";

export const metadata = {
  title: "Why Choose Us",
  description:
    "Discover why Orvella is your trusted fashion destination. Free shipping, secure payment, easy returns, and dedicated support.",
};

const FEATURES = [
  {
    icon: FaShippingFast,
    title: "Free Shipping",
    description:
      "Free delivery on orders above ৳5,000. Fast and reliable shipping across Bangladesh.",
  },
  {
    icon: FaShieldAlt,
    title: "Secure Payment",
    description:
      "Protected payment checkout with encrypted gateways so your information stays safe.",
  },
  {
    icon: FaUndo,
    title: "Easy Returns",
    description:
      "7-day hassle-free return policy. Not satisfied with the fit? Return or exchange easily.",
  },
  {
    icon: FaHeadset,
    title: "Dedicated Support",
    description:
      "Helpful customer support via phone, email, and contact form 7 days a week.",
  },
  {
    icon: FaStar,
    title: "Premium Quality",
    description:
      "Hand-picked fabrics with careful quality inspection for comfort and lasting wear.",
  },
  {
    icon: FaCreditCard,
    title: "Flexible Payment",
    description:
      "Choose Cash on Delivery or secure card payment via Stripe at checkout.",
  },
  {
    icon: FaLeaf,
    title: "Thoughtful Packaging",
    description:
      "Clean, mindful packaging practices designed to protect your order and reduce waste.",
  },
  {
    icon: FaUsers,
    title: "Growing Community",
    description:
      "Join thousands of happy customers across Bangladesh who trust Orvella daily.",
  },
];

const TESTIMONIALS = [
  {
    name: "Sarah Ahmed",
    role: "Verified Customer",
    initials: "SA",
    quote:
      "Amazing quality and fast delivery! The clothes fit perfectly and the fabric feels so comfortable.",
  },
  {
    name: "Rahul Khan",
    role: "Verified Customer",
    initials: "RK",
    quote:
      "Best online shopping experience! Customer service is responsive and exchanges are effortless.",
  },
  {
    name: "Fatima Islam",
    role: "Verified Customer",
    initials: "FI",
    quote:
      "Love the variety and style! My kids' outfits from Orvella are easily their favorites.",
  },
];

const WhyChooseUsPage = () => {
  return (
    <section className="w-full px-4 md:px-0 py-10 lg:py-14">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-orange-50 dark:bg-orange-500/15 border border-orange-200/70 dark:border-orange-500/25 text-[#EA580C] dark:text-[#FB923C] text-xs font-bold uppercase tracking-wider mb-4">
            The Orvella Promise
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-gray-900 dark:text-white tracking-tight mb-3">
            Why Choose{" "}
            <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
              Orvella?
            </span>
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            From the moment you browse our collection to the day your parcel arrives, we make every step seamless and dependable.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group bg-white dark:bg-[#14161B] rounded-3xl border border-gray-200/80 dark:border-white/10 p-6 shadow-xs hover:border-orange-200 dark:hover:border-orange-500/35 hover:shadow-[0_14px_34px_-14px_rgba(234,88,12,0.2)] hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="h-12 w-12 rounded-2xl bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] group-hover:bg-gradient-to-br group-hover:from-[#F97316] group-hover:to-[#EA580C] group-hover:text-white flex items-center justify-center mb-4 transition-all duration-200">
                <Icon className="text-xl" />
              </div>
              <h2 className="text-lg font-extrabold text-gray-900 dark:text-white mb-2">
                {title}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>

        {/* Testimonials */}
        <div className="bg-white dark:bg-[#14161B] rounded-3xl border border-gray-200/80 dark:border-white/10 p-6 sm:p-10 shadow-xs mb-10">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              What Our Customers Say
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.name}
                className="rounded-2xl bg-orange-50/40 dark:bg-white/[0.04] border border-orange-100 dark:border-white/10 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <FaStar key={i} className="text-[#F97316] text-sm" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-5">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-orange-100 dark:border-white/10">
                  <span className="h-10 w-10 rounded-full bg-gradient-to-br from-[#F97316] to-[#EA580C] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {item.initials}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                      {item.name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Banner */}
        <div className="relative rounded-3xl bg-gradient-to-r from-[#F97316] via-[#EF7426] to-[#EA580C] p-8 sm:p-12 text-center text-white overflow-hidden shadow-xl shadow-orange-500/20">
          <div className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-orange-300/25 blur-2xl" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-3">
              Ready to Experience the Difference?
            </h2>
            <p className="text-sm sm:text-base text-orange-50 mb-7">
              Join thousands of satisfied customers and discover your everyday style with Orvella.
            </p>
            <Link
              href="/products"
              className="group inline-flex items-center gap-2 h-10 bg-white text-[#EA580C] hover:bg-orange-50 px-6 rounded-full text-xs sm:text-sm font-bold shadow-sm transition-all"
            >
              Shop Now
              <FaArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUsPage;
