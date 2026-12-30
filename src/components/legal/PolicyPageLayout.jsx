import React from "react";
import Link from "next/link";

const POLICY_TABS = [
  { href: "/returns", label: "Return Policy" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

const PolicyPageLayout = ({
  activePath,
  titlePrefix,
  titleAccent,
  subtitle,
  lastUpdated = "December 2026",
  highlights = [],
  sections = [],
}) => {
  const fullTitle = `${titlePrefix} ${titleAccent}`.trim();

  return (
    <section className="w-full md:w-11/12 max-w-7xl mx-auto px-3 sm:px-4 md:px-0 py-7 lg:py-10">
      <div className="w-full">
        <header>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
            Orvella Policies &middot; Last updated {lastUpdated}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white tracking-tight mb-2.5">
            {fullTitle}
          </h1>
          <p className="text-sm sm:text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
            {subtitle}
          </p>

          <nav
            aria-label="Policy navigation"
            className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-gray-200 dark:border-white/10"
          >
            {POLICY_TABS.map((tab) => {
              const isActive = tab.href === activePath;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`pb-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
                    isActive
                      ? "border-[#EA580C] dark:border-[#FB923C] text-gray-900 dark:text-white font-semibold"
                      : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 font-medium"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </header>

        {highlights.length > 0 && (
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-6 border-b border-gray-200/80 dark:border-white/10">
            {highlights.map((item) => (
              <div key={item.label}>
                <dt className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">
                  {item.label}
                </dt>
                <dd className="text-sm font-semibold text-gray-900 dark:text-white">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="pt-2">
          {sections.map((section, idx) => (
            <article
              key={section.id}
              id={section.id}
              className={
                idx === 0
                  ? "py-7"
                  : "py-7 border-t border-gray-200/70 dark:border-white/10"
              }
            >
              <h2 className="text-lg sm:text-[19px] font-semibold text-gray-900 dark:text-white tracking-tight mb-3">
                {idx + 1}. {section.title}
              </h2>

              <div className="space-y-3 text-[14.5px] sm:text-[15px] text-gray-600 dark:text-gray-300 leading-[1.72] max-w-4xl">
                {section.paragraphs?.map((text, pIdx) => (
                  <p key={pIdx}>{text}</p>
                ))}
                {section.bullets?.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1.5 marker:text-gray-400 dark:marker:text-gray-500">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>

        <footer className="pt-7 border-t border-gray-200 dark:border-white/10 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          Questions about this policy?{" "}
          <Link
            href="/contact"
            className="font-medium text-[#EA580C] dark:text-[#FB923C] hover:underline underline-offset-2"
          >
            Contact our support team
          </Link>{" "}
          or email{" "}
          <a
            href="mailto:hello@orvella.com"
            className="font-medium text-[#EA580C] dark:text-[#FB923C] hover:underline underline-offset-2"
          >
            hello@orvella.com
          </a>
          . You can also check our{" "}
          <Link
            href="/faq"
            className="font-medium text-[#EA580C] dark:text-[#FB923C] hover:underline underline-offset-2"
          >
            FAQ
          </Link>
          .
        </footer>
      </div>
    </section>
  );
};

export default PolicyPageLayout;
