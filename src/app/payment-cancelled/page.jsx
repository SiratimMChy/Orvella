import Link from "next/link";
import Logo from "@/components/layouts/Logo";

export const metadata = {
  title: "Payment Cancelled - Orvella",
  description: "Your payment was cancelled. Your cart items remain saved.",
};

const PaymentCancelledPage = () => {
  return (
    <div className="min-h-[75svh] bg-[#F7F7F8] dark:bg-[#0B0C0F] flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-[460px] bg-white dark:bg-[#14161B] rounded-xl border border-gray-200 dark:border-white/10 shadow-[0_24px_64px_-28px_rgba(0,0,0,0.22)] p-6 sm:p-8 text-left">
        <div className="pb-5 border-b border-gray-200 dark:border-white/10">
          <Logo className="h-6 w-auto" />
        </div>

        <div className="py-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C] dark:text-[#FB923C] mb-2">
            Payment Cancelled
          </p>
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-gray-900 dark:text-white tracking-[-0.025em] leading-[1.15]">
            No charges were made.
          </h1>
          <p className="text-[13px] text-gray-600 dark:text-gray-400 mt-2.5 leading-relaxed">
            Your checkout session ended before payment completed. All items remain
            safely in your cart whenever you&apos;re ready to try again.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-5 border-t border-gray-200 dark:border-white/10">
          <Link
            href="/cart"
            className="h-10 px-6 inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13px] font-bold transition-all whitespace-nowrap"
          >
            Return to Cart
          </Link>
          <Link
            href="/products"
            className="h-10 px-4 inline-flex items-center justify-center text-[13px] font-semibold text-gray-700 dark:text-gray-300 hover:text-[#EA580C] dark:hover:text-[#FB923C] underline underline-offset-4 decoration-gray-300 dark:decoration-white/25 hover:decoration-[#EA580C] transition-colors whitespace-nowrap"
          >
            Continue Shopping
          </Link>
        </div>

        <p className="mt-6 pt-4 border-t border-gray-100 dark:border-white/[0.08] text-[11px] text-gray-500 dark:text-gray-400">
          Need help?{" "}
          <Link
            href="/contact"
            className="font-semibold text-gray-800 dark:text-gray-200 underline underline-offset-2"
          >
            Contact support
          </Link>{" "}
          or check{" "}
          <Link
            href="/faq"
            className="font-semibold text-gray-800 dark:text-gray-200 underline underline-offset-2"
          >
            FAQs
          </Link>
          .
        </p>
      </div>
    </div>
  );
};

export default PaymentCancelledPage;
