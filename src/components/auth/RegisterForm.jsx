"use client";

import Link from "next/link";
import { useState } from "react";
import { postUser } from "@/actions/server/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import Swal from "sweetalert2";
import { FcGoogle } from "react-icons/fc";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import {
  FiArrowLeft,
  FiGift,
  FiLoader,
  FiLock,
  FiMail,
  FiShield,
  FiTruck,
  FiUser,
} from "react-icons/fi";
import Logo from "../layouts/Logo";

const MEMBER_PERKS = [
  { icon: FiGift, text: "Early access to seasonal drops & offers" },
  { icon: FiTruck, text: "Live order tracking from checkout to doorstep" },
  { icon: FiShield, text: "Safe & seamless online shopping experience" },
];

export const RegisterForm = () => {
  const params = useSearchParams();
  const router = useRouter();
  const callbackUrl = params.get("callbackUrl") || "/";
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!form.email.endsWith("gmail.com")) {
      Swal.fire({
        title: "We only Accept Gmail",
        text: "Please use a Gmail account",
        icon: "error",
        confirmButtonColor: "#EF7426",
      });
      setLoading(false);
      return;
    }

    const uppercase = /[A-Z]/;
    const lowercase = /[a-z]/;

    if (form.password.length < 6) {
      Swal.fire({
        title: "Password Error",
        text: "Password must be at least 6 characters long.",
        icon: "error",
        confirmButtonColor: "#EF7426",
      });
      setLoading(false);
      return;
    }
    if (!uppercase.test(form.password)) {
      Swal.fire({
        title: "Password Error",
        text: "Password must contain at least one uppercase letter.",
        icon: "error",
        confirmButtonColor: "#EF7426",
      });
      setLoading(false);
      return;
    }
    if (!lowercase.test(form.password)) {
      Swal.fire({
        title: "Password Error",
        text: "Password must contain at least one lowercase letter.",
        icon: "error",
        confirmButtonColor: "#EF7426",
      });
      setLoading(false);
      return;
    }

    const result = await postUser(form);

    if (result.acknowledged) {
      const signInResult = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
        callbackUrl: callbackUrl,
      });
      if (signInResult?.ok) {
        Swal.fire({
          title: "Success",
          text: "Registered successfully",
          icon: "success",
          confirmButtonColor: "#EF7426",
        });
        router.push(callbackUrl);
      }
      setLoading(false);
    } else {
      Swal.fire({
        title: "Error",
        text: "This email already has an account. Please login.",
        icon: "error",
        confirmButtonColor: "#EF7426",
      });
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    await signIn("google", {
      callbackUrl: callbackUrl,
    });
  };

  return (
    <div className="min-h-svh py-4 sm:py-6 px-3 sm:px-4 flex flex-col items-center justify-center bg-gradient-to-b from-orange-50/40 via-white to-white dark:from-[#0B0C0F] dark:via-[#0B0C0F] dark:to-[#0B0C0F]">
      <div className="w-full max-w-[780px] mb-2.5 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          Back to store
        </Link>
      </div>
      {loading && (
        <div className="fixed inset-0 z-50 bg-white/80 dark:bg-[#0B0C0F]/80 backdrop-blur-xs flex flex-col justify-center items-center gap-3">
          <FiLoader className="w-9 h-9 animate-spin text-[#EA580C]" />
          <p className="text-sm font-bold text-gray-800 dark:text-gray-100 tracking-wide">
            Creating your account...
          </p>
        </div>
      )}

      <div className="w-full max-w-[780px] rounded-2xl overflow-hidden bg-white dark:bg-[#14161B] border border-gray-200/80 dark:border-white/10 shadow-[0_20px_54px_-22px_rgba(234,88,12,0.2)] grid lg:grid-cols-12">
        {/* Left Orange Gradient Brand Panel */}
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
              Start your style journey with Orvella.
            </h2>
            <p className="text-xs text-orange-50 leading-relaxed">
              Create your free account in seconds and shop effortlessly.
            </p>
          </div>

          <div className="relative z-10 space-y-2.5">
            {MEMBER_PERKS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2.5 text-[11.5px] font-semibold text-white/95">
                <span className="h-6 w-6 rounded-md bg-white/15 flex items-center justify-center shrink-0">
                  <Icon className="w-3 h-3" />
                </span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-4 sm:p-7 flex flex-col justify-center">
          <div className="mb-3.5">
            <div className="lg:hidden mb-3">
              <Logo className="h-8 w-auto" />
            </div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-orange-50 text-[#EA580C] text-[10.5px] font-bold uppercase tracking-wider mb-1.5">
              Join Orvella
            </span>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Create Account
            </h1>
            <p className="text-xs sm:text-[13px] text-gray-500 dark:text-gray-400 mt-0.5">
              Sign up with Gmail or continue with Google.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2.5">
            {/* Full Name Field */}
            <div>
              <label
                htmlFor="register-name"
                className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1"
              >
                Full Name
              </label>
              <div className="relative">
                <FiUser className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full h-10 pl-9 pr-3.5 text-sm font-medium text-gray-900 bg-gray-50/60 focus:bg-white border border-gray-200 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all placeholder:text-gray-400 dark:bg-white/[0.05] dark:focus:bg-white/[0.08] dark:border-white/15 dark:text-white"
                  placeholder="Enter your full name"
                  required
                />
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1"
              >
                Gmail Address
              </label>
              <div className="relative">
                <FiMail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full h-10 pl-9 pr-3.5 text-sm font-medium text-gray-900 bg-gray-50/60 focus:bg-white border border-gray-200 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all placeholder:text-gray-400 dark:bg-white/[0.05] dark:focus:bg-white/[0.08] dark:border-white/15 dark:text-white"
                  placeholder="you@gmail.com"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1"
              >
                Password
              </label>
              <div className="relative">
                <FiLock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full h-10 pl-9 pr-10 text-sm font-medium text-gray-900 bg-gray-50/60 focus:bg-white border border-gray-200 rounded-xl focus:border-[#EF7426] focus:ring-3 focus:ring-orange-500/15 outline-none transition-all placeholder:text-gray-400 dark:bg-white/[0.05] dark:focus:bg-white/[0.08] dark:border-white/15 dark:text-white"
                  placeholder="Create a strong password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-[#EA580C] transition-colors"
                >
                  {showPassword ? <FaEyeSlash className="w-3.5 h-3.5" /> : <FaEye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <p className="text-[11px] font-medium text-gray-500 mt-1">
                6+ characters with uppercase &amp; lowercase letters.
              </p>
            </div>

            {/* Submit Button */}
            <button
              disabled={loading}
              type="submit"
              className="w-full h-10 mt-0.5 bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-sm font-bold rounded-xl shadow-md shadow-orange-500/20 hover:shadow-lg hover:shadow-orange-500/25 transition-all duration-200 disabled:opacity-60 cursor-pointer"
            >
              Create Account
            </button>

            {/* Divider */}
            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-white/10" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-2.5 bg-white dark:bg-[#14161B] text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
                  Or continue with
                </span>
              </div>
            </div>

            {/* Google Register */}
            <button
              type="button"
              onClick={handleGoogleRegister}
              className="w-full h-10 flex items-center justify-center gap-2.5 bg-white dark:bg-white/[0.05] border border-gray-200 dark:border-white/15 hover:border-[#EF7426]/60 hover:bg-orange-50/40 dark:hover:bg-white/[0.1] text-gray-800 dark:text-gray-100 text-[13px] font-semibold rounded-xl transition-all duration-200 cursor-pointer"
            >
              <FcGoogle className="text-lg" />
              Continue with Google
            </button>

            {/* Login Switch */}
            <p className="text-center text-xs sm:text-[13px] text-gray-600 dark:text-gray-400 pt-1">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-[#EA580C] font-bold hover:text-[#C2410C] hover:underline transition-colors"
              >
                Sign In
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};
