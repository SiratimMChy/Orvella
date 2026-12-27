import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FiArrowUpRight } from "react-icons/fi";

export const metadata = {
  title: "About Us",
  description:
    "Learn about Orvella - your style companion. Discover our mission, vision, and values in providing quality fashion for everyone.",
};

const PILLARS = [
  {
    num: "01",
    title: "Our Mission",
    body: "Make thoughtfully crafted, comfortable, and modern clothing accessible to everyone — regardless of age, style, or budget.",
  },
  {
    num: "02",
    title: "Our Vision",
    body: "Grow into Bangladesh's go-to fashion destination where everyday dressing feels effortless, expressive, and dependable.",
  },
  {
    num: "03",
    title: "Our Standard",
    body: "From fabric weight to stitch finish, every piece is checked for lasting quality, honest pricing, and real-world comfort.",
  },
];

const AboutPage = () => {
  return (
    <section className="w-full px-3 sm:px-4 md:px-0 py-7 lg:py-10">
      <div className="max-w-7xl mx-auto">
        {/* Asymmetric Editorial Masthead */}
        <div className="grid lg:grid-cols-12 gap-5 lg:gap-8 items-end mb-6 lg:mb-8">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-[2px] w-8 bg-gradient-to-r from-[#F97316] to-[#EA580C]" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#EA580C]">
                About Orvella
              </span>
            </div>
            <h2 className="text-2xl min-[380px]:text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white tracking-[-0.03em] leading-[1.08]">
              Crafted for real life,{" "}
              <span className="bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
                styled for every moment.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-1 space-y-4">
            <p className="text-sm sm:text-[15.5px] text-gray-600 dark:text-gray-400 leading-relaxed">
              Orvella is built around a simple idea: great clothing should feel effortless the moment you put it on. Across men&apos;s, ladies&apos;, and kids&apos; collections, we pair contemporary silhouettes with lasting everyday comfort.
            </p>
            <Link
              href="/products"
              className="group inline-flex items-center gap-1.5 text-sm font-bold text-gray-900 dark:text-gray-100 hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors"
            >
              <span className="border-b-2 border-gray-900 dark:border-gray-300 group-hover:border-[#EA580C] dark:group-hover:border-[#FB923C] pb-0.5 transition-colors">
                Explore the Collection
              </span>
              <FiArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Modern Editorial Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-4 mb-8">
          {/* Primary Hero Feature Tile */}
          <div className="lg:col-span-7 relative h-[240px] sm:h-[290px] lg:h-[320px] rounded-2xl overflow-hidden group">
            <Image
              src="/assets/image1.jpg"
              alt="Orvella curated fashion boutique"
              fill
              loading="eager"
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-[center_20%] group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FB923C] mb-1.5">
                  Men &bull; Ladies &bull; Kids
                </p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Made for Your Everyday Look
                </h3>
              </div>
              <Link
                href="/products"
                aria-label="Shop all products"
                className="shrink-0 h-11 w-11 rounded-full bg-white text-gray-900 hover:bg-gradient-to-r hover:from-[#F97316] hover:to-[#EA580C] hover:text-white flex items-center justify-center transition-all duration-200"
              >
                <FiArrowUpRight className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* Right Stacked Bento Column */}
          <div className="lg:col-span-5 grid grid-rows-2 gap-3.5 lg:gap-4 h-auto lg:h-[320px]">
            {/* Top Editorial Photo Stat */}
            <div className="relative min-h-[150px] rounded-2xl overflow-hidden group">
              <Image
                src="/assets/image5.jpg"
                alt="Curated garments on hangers"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/35 to-black/10" />
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <p className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-none">
                  500+
                </p>
                <p className="text-xs sm:text-sm font-semibold text-gray-200 mt-1.5 uppercase tracking-wider">
                  Curated Seasonal Styles
                </p>
              </div>
            </div>

            {/* Bottom Split Contrast Metric Tiles */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:gap-4 min-h-[120px]">
              <div className="rounded-2xl bg-gradient-to-br from-[#F97316] via-[#EF7426] to-[#EA580C] p-3.5 sm:p-5 flex flex-col justify-between text-white min-w-0">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.14em] text-orange-100 truncate">
                  Community
                </span>
                <div>
                  <p className="text-2xl min-[380px]:text-3xl sm:text-4xl font-black tracking-tight leading-none">
                    10K+
                  </p>
                  <p className="text-[11px] sm:text-[13px] font-semibold text-orange-50 mt-1">
                    Happy Customers
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#0F1114] dark:bg-[#181B22] dark:border dark:border-white/10 p-3.5 sm:p-5 flex flex-col justify-between text-white min-w-0">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.14em] text-[#FB923C] truncate">
                  Promise
                </span>
                <div>
                  <p className="text-2xl min-[380px]:text-3xl sm:text-4xl font-black tracking-tight leading-none">
                    100%
                  </p>
                  <p className="text-[11px] sm:text-[13px] font-semibold text-gray-300 mt-1">
                    Quality Checked
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hairline Typographic Pillars (No Box Soup) */}
        <div className="grid md:grid-cols-3 gap-8 lg:gap-12 pt-8 border-t border-gray-200 dark:border-white/10">
          {PILLARS.map((item) => (
            <div key={item.num} className="group">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-sm font-black bg-gradient-to-r from-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
                  {item.num}
                </span>
                <span className="h-px flex-1 bg-gray-200 dark:bg-white/10 group-hover:bg-[#EF7426]/60 transition-colors" />
              </div>
              <h3 className="text-xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutPage;
