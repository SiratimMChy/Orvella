"use client";

import React, { useState } from "react";
import { FiArrowRight, FiLoader } from "react-icons/fi";
import Swal from "sweetalert2";
import { submitContactMessage } from "@/actions/server/contact";

const TOPICS = [
  "Order Help",
  "Product Question",
  "Return / Exchange",
  "Size Help",
  "Other",
];

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "Order Help",
    message: "",
  });

  const [sending, setSending] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await submitContactMessage(formData);
      if (res?.success) {
        Swal.fire({
          title: "Message Sent",
          text: res.message,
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
      } else {
        Swal.fire({
          title: "Could Not Send",
          text: res?.message || "Please check your details and try again.",
          icon: "error",
          confirmButtonColor: "#EF7426",
        });
      }
    } catch {
      Swal.fire({
        title: "Error",
        text: "Something went wrong. Please try again.",
        icon: "error",
        confirmButtonColor: "#EF7426",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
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
                onClick={() => setFormData((prev) => ({ ...prev, subject: topic }))}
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

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-gray-400">
          Average response time: under 24 hours.
        </p>
        <button
          type="submit"
          disabled={sending}
          className="group self-start sm:self-auto inline-flex items-center justify-center gap-2 h-9 sm:h-10 px-5 sm:px-6 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs sm:text-[13px] font-bold whitespace-nowrap shadow-sm shadow-orange-500/25 hover:shadow-md hover:shadow-orange-500/30 disabled:opacity-60 transition-all duration-200 cursor-pointer"
        >
          {sending ? "Sending..." : "Send Message"}
          {sending ? (
            <FiLoader className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <FiArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          )}
        </button>
      </div>
    </form>
  );
};

export default ContactForm;
