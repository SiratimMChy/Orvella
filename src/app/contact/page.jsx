"use client";

import React from "react";
import { FaFacebookF, FaInstagram } from "react-icons/fa";
import ContactForm from "@/components/contact/ContactForm";

const CONTACT_INFO = [
  { label: "Studio", value: "212 Fashion Street, Dhaka 1212" },
  { label: "Phone", value: "+880 1700-123456", href: "tel:+8801700123456" },
  { label: "Email", value: "hello@orvella.com", href: "mailto:hello@orvella.com", breakAll: true },
  { label: "Hours", value: "9 AM \u2013 9 PM \u2022 Daily" },
];

const ContactPage = () => {
  return (
    <section className="w-full px-3 sm:px-4 md:px-0 py-7 lg:py-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-12 rounded-2xl overflow-hidden border border-gray-200/80 dark:border-white/10 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.2)]">
          <div className="lg:col-span-5 relative bg-[#0F1114] text-white p-5 sm:p-8 lg:p-9 flex flex-col justify-between overflow-hidden">
            <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#EF7426]/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-20 w-56 h-56 rounded-full bg-[#F97316]/15 blur-3xl" />

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-5">
                <span className="h-[2px] w-8 bg-gradient-to-r from-[#F97316] to-[#EA580C]" />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#FB923C]">
                  Get in Touch
                </span>
              </div>

              <h2 className="text-2xl min-[380px]:text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-[1.1] mb-4">
                Let&apos;s talk style,{" "}
                <span className="bg-gradient-to-r from-[#F97316] to-[#FB923C] bg-clip-text text-transparent">
                  orders &amp; sizing.
                </span>
              </h2>
              <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
                Whether you need help picking the right size or tracking a parcel, our team replies within 24 hours.
              </p>
            </div>

            <div className="relative z-10 my-7 divide-y divide-white/10 border-y border-white/10">
              {CONTACT_INFO.map((row) => (
                <div
                  key={row.label}
                  className="py-3.5 flex flex-col min-[380px]:flex-row min-[380px]:items-baseline justify-between gap-0.5 min-[380px]:gap-4"
                >
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-gray-400 shrink-0">
                    {row.label}
                  </span>
                  {row.href ? (
                    <a
                      href={row.href}
                      className={`text-[13px] sm:text-sm font-semibold text-white hover:text-[#FB923C] transition-colors ${
                        row.breakAll ? "break-all" : ""
                      }`}
                    >
                      {row.value}
                    </a>
                  ) : (
                    <span className="text-[13px] sm:text-sm font-semibold text-white min-[380px]:text-right">
                      {row.value}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="relative z-10 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Follow Us
              </span>
              <div className="flex items-center gap-2.5">
                <a
                  href="#"
                  aria-label="Orvella Facebook"
                  className="h-10 w-10 rounded-full border border-white/15 hover:border-transparent hover:bg-gradient-to-r hover:from-[#F97316] hover:to-[#EA580C] text-white flex items-center justify-center transition-all duration-200"
                >
                  <FaFacebookF className="w-3.5 h-3.5" />
                </a>
                <a
                  href="#"
                  aria-label="Orvella Instagram"
                  className="h-10 w-10 rounded-full border border-white/15 hover:border-transparent hover:bg-gradient-to-r hover:from-[#F97316] hover:to-[#EA580C] text-white flex items-center justify-center transition-all duration-200"
                >
                  <FaInstagram className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-[#14161B] p-5 sm:p-8 lg:p-10 flex flex-col justify-center">
            <div className="mb-6">
              <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                Drop us a line
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Select a topic and share a few details — we&apos;ll take care of the rest.
              </p>
            </div>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
