"use client";

import React, { useState } from "react";
import { FaFacebookF, FaInstagram } from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import Swal from "sweetalert2";

const TOPICS = [
  "Order Help",
  "Product Question",
  "Return / Exchange",
  "Size Help",
  "Other",
];

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "Order Help",
    message: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    Swal.fire({
      title: "Message Sent!",
      text: "Thank you for contacting Orvella! We'll get back to you soon.",
      icon: "success",
      confirmButtonColor: "#EF7426",
      confirmButtonText: "Done",
    });

    setFormData({
      name: "",
      email: "",
      subject: "Order Help",
      message: "",
    });
  };

  return (
    <section className="w-full px-3 sm:px-4 md:px-0 py-7 lg:py-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-12 rounded-2xl overflow-hidden border border-gray-200/80 dark:border-white/10 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.2)]">
          {/* Left Obsidian Editorial Column */}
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

            {/* Direct Info List — Clean Hairlines */}
            <div className="relative z-10 my-7 divide-y divide-white/10 border-y border-white/10">
              <div className="py-3.5 flex flex-col min-[380px]:flex-row min-[380px]:items-baseline justify-between gap-0.5 min-[380px]:gap-4">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-gray-400 shrink-0">
                  Studio
                </span>
                <span className="text-[13px] sm:text-sm font-semibold text-white min-[380px]:text-right">
                  212 Fashion Street, Dhaka 1212
                </span>
              </div>
              <div className="py-3.5 flex flex-col min-[380px]:flex-row min-[380px]:items-baseline justify-between gap-0.5 min-[380px]:gap-4">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-gray-400 shrink-0">
                  Phone
                </span>
                <a
                  href="tel:+8801700123456"
                  className="text-[13px] sm:text-sm font-semibold text-white hover:text-[#FB923C] transition-colors"
                >
                  +880 1700-123456
                </a>
              </div>
              <div className="py-3.5 flex flex-col min-[380px]:flex-row min-[380px]:items-baseline justify-between gap-0.5 min-[380px]:gap-4">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-gray-400 shrink-0">
                  Email
                </span>
                <a
                  href="mailto:hello@orvella.com"
                  className="text-[13px] sm:text-sm font-semibold text-white hover:text-[#FB923C] break-all transition-colors"
                >
                  hello@orvella.com
                </a>
              </div>
              <div className="py-3.5 flex flex-col min-[380px]:flex-row min-[380px]:items-baseline justify-between gap-0.5 min-[380px]:gap-4">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-gray-400 shrink-0">
                  Hours
                </span>
                <span className="text-[13px] sm:text-sm font-semibold text-white min-[380px]:text-right">
                  9 AM &ndash; 9 PM &bull; Daily
                </span>
              </div>
            </div>

            {/* Social Links */}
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

          {/* Right Minimalist Underline Form Column */}
          <div className="lg:col-span-7 bg-white dark:bg-[#14161B] p-5 sm:p-8 lg:p-10 flex flex-col justify-center">
            <div className="mb-6">
              <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                Drop us a line
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Select a topic and share a few details — we&apos;ll take care of the rest.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name & Email Row */}
              <div className="grid sm:grid-cols-2 gap-6 sm:gap-8">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-1"
                  >
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Ayesha Rahman"
                    className="w-full py-2.5 bg-transparent border-0 border-b-2 border-gray-200 dark:border-white/15 focus:border-[#EF7426] text-[15px] font-semibold text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 placeholder:font-normal outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-1"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="you@example.com"
                    className="w-full py-2.5 bg-transparent border-0 border-b-2 border-gray-200 dark:border-white/15 focus:border-[#EF7426] text-[15px] font-semibold text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 placeholder:font-normal outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Interactive Topic Pills */}
              <div>
                <p className="block text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-3">
                  What can we help with?
                </p>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((topic) => {
                    const active = formData.subject === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, subject: topic }))
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                          active
                            ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white shadow-sm shadow-orange-500/25"
                            : "bg-gray-100 text-gray-700 hover:bg-orange-50 hover:text-[#EA580C] dark:bg-white/[0.06] dark:text-gray-300 dark:hover:bg-orange-500/15 dark:hover:text-[#FB923C]"
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-1"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Tell us about your order, sizing question, or request..."
                  className="w-full py-2.5 bg-transparent border-0 border-b-2 border-gray-200 dark:border-white/15 focus:border-[#EF7426] text-[15px] font-medium text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 placeholder:font-normal outline-none resize-none transition-colors"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-gray-400">
                  Average response time: under 24 hours.
                </p>
                <button
                  type="submit"
                  className="group self-start sm:self-auto inline-flex items-center justify-center gap-2 h-9 sm:h-10 px-5 sm:px-6 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs sm:text-[13px] font-bold whitespace-nowrap shadow-sm shadow-orange-500/25 hover:shadow-md hover:shadow-orange-500/30 transition-all duration-200 cursor-pointer"
                >
                  Send Message
                  <FiArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
