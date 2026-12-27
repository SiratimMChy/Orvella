"use client";

import {
  FiCheckCircle,
  FiGift,
  FiShield,
  FiTruck,
} from "react-icons/fi";
import Logo from "../layouts/Logo";

const CONTENT = {
  login: {
    heading: "Dress with confidence, every single day.",
    subheading: "Sign in to track orders and enjoy faster checkout at Orvella.",
    items: [
      { icon: FiCheckCircle, text: "Curated fashion for men, women & kids" },
      { icon: FiTruck, text: "Fast & reliable delivery across Bangladesh" },
      { icon: FiShield, text: "Secure checkout with COD & card payments" },
    ],
  },
  register: {
    heading: "Start your style journey with Orvella.",
    subheading: "Create your free account in seconds and shop effortlessly.",
    items: [
      { icon: FiGift, text: "Early access to seasonal drops & offers" },
      { icon: FiTruck, text: "Live order tracking from checkout to doorstep" },
      { icon: FiShield, text: "Safe & seamless online shopping experience" },
    ],
  },
};

const AuthBrandPanel = ({ variant = "login" }) => {
  const { heading, subheading, items } = CONTENT[variant] || CONTENT.login;

  return (
    <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-7 bg-gradient-to-br from-[#F97316] via-[#EF7426] to-[#C2410C] text-white overflow-hidden">
      <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-white/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-14 w-52 h-52 rounded-full bg-orange-300/20 blur-2xl" />

      <div className="relative z-10">
        <div className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-md shadow-black/10">
          <Logo variant="light" className="h-7 w-auto" />
        </div>
      </div>

      <div className="relative z-10 space-y-3 my-5">
        <h2 className="text-2xl font-extrabold leading-tight tracking-tight">
          {heading}
        </h2>
        <p className="text-xs text-orange-50 leading-relaxed">{subheading}</p>
      </div>

      <div className="relative z-10 space-y-2.5">
        {items.map(({ icon: Icon, text }) => (
          <div
            key={text}
            className="flex items-center gap-2.5 text-[11.5px] font-semibold text-white/95"
          >
            <span className="h-6 w-6 rounded-md bg-white/15 flex items-center justify-center shrink-0">
              <Icon className="w-3 h-3" />
            </span>
            <span>{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AuthBrandPanel;
