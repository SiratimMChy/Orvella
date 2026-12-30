import Link from "next/link";
import { FiArrowLeft, FiMail } from "react-icons/fi";
import Logo from "@/components/layouts/Logo";

export const metadata = {
  title: "Forgot Password - Orvella",
  description: "Get help recovering access to your Orvella account.",
};

const RECOVERY_OPTIONS = [
  {
    title: "Signed up with Google",
    body: "Go back to Sign In and choose Continue with Google to access your account right away.",
  },
  {
    title: "Signed up with Email & Password",
    body: "Automated reset emails aren't enabled yet. Reach out to our support team and we'll help you restore access.",
  },
];

const ForgotPasswordPage = () => {
  return (
    <div className="min-h-svh py-6 px-3 sm:px-4 flex flex-col items-center justify-center bg-gradient-to-b from-orange-50/40 via-white to-white dark:from-[#0B0C0F] dark:via-[#0B0C0F] dark:to-[#0B0C0F]">
      <div className="w-full max-w-[440px] mb-2.5 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          Back to store
        </Link>
      </div>

      <div className="w-full max-w-[440px] rounded-2xl bg-white dark:bg-[#14161B] border border-gray-200/80 dark:border-white/10 shadow-[0_20px_54px_-22px_rgba(234,88,12,0.18)] p-5 sm:p-8 text-left">
        <div className="pb-5 mb-5 border-b border-gray-100 dark:border-white/10">
          <Logo className="h-8 w-auto" />
        </div>

        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-[10.5px] font-bold uppercase tracking-wider mb-2">
          Account Recovery
        </span>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Forgot your password?
        </h1>
        <p className="text-xs sm:text-[13px] text-gray-500 dark:text-gray-400 mt-1.5 leading-relaxed">
          Here are the quickest ways to get back into your Orvella account.
        </p>

        <div className="mt-5 space-y-2.5">
          {RECOVERY_OPTIONS.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-gray-200/80 dark:border-white/10 bg-gray-50/70 dark:bg-white/[0.03] px-4 py-3"
            >
              <p className="text-xs font-bold text-gray-900 dark:text-white">
                {item.title}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          <Link
            href="/contact"
            className="flex-1 h-10 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13px] font-bold shadow-sm shadow-orange-500/20 transition-all whitespace-nowrap"
          >
            <FiMail className="w-4 h-4" />
            Contact Support
          </Link>
          <Link
            href="/login"
            className="flex-1 h-10 inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1C1F26] text-gray-800 dark:text-gray-100 hover:border-[#EF7426] hover:text-[#EA580C] dark:hover:text-[#FB923C] text-[13px] font-semibold transition-colors whitespace-nowrap"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
