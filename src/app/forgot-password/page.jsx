import Link from "next/link";
import { FiArrowLeft, FiMail } from "react-icons/fi";
import Logo from "@/components/layouts/Logo";

export const metadata = {
  title: "Forgot Password - Orvella",
  description: "Get help recovering access to your Orvella account.",
};

const ForgotPasswordPage = () => {
  return (
    <div className="min-h-[100svh] bg-[#F7F7F8] dark:bg-[#0B0C0F] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 shadow-[0_20px_50px_-24px_rgba(15,17,20,0.18)] p-6 sm:p-8 text-center">
        <div className="flex justify-center mb-5">
          <Logo size="md" />
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-2">
          Forgot your password?
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
          Self-service password reset emails aren&apos;t enabled yet. If you
          originally signed up with Google, return to Sign In and choose{" "}
          <span className="font-semibold text-gray-900 dark:text-white">
            Continue with Google
          </span>
          . Otherwise, contact our support team to recover your account.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/contact"
            className="flex-1 h-10 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-sm font-bold shadow-sm shadow-orange-500/20 transition-all"
          >
            <FiMail className="w-4 h-4" />
            Contact Support
          </Link>
          <Link
            href="/login"
            className="flex-1 h-10 inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1C1F26] text-gray-800 dark:text-gray-100 hover:border-[#EF7426] hover:text-[#EA580C] text-sm font-semibold transition-colors"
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
