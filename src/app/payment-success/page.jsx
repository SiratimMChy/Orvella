"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PaymentReceiptCard from "@/components/payment/PaymentReceiptCard";
import {
  PaymentErrorCard,
  PaymentVerifyingCard,
} from "@/components/payment/PaymentStatusCards";

function PaymentSuccessContent() {
  const [isProcessing, setIsProcessing] = useState(true);
  const [paymentData, setPaymentData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    let active = true;

    const verifyPayment = async () => {
      if (!sessionId) {
        router.replace("/cart");
        return;
      }

      try {
        const response = await fetch(
          `/api/verify-payment?session_id=${encodeURIComponent(sessionId)}`,
          { method: "POST" }
        );
        const data = await response.json();

        if (!active) return;

        if (
          response.ok &&
          (data.success || data.message === "Payment already processed")
        ) {
          setPaymentData(data);
          window.dispatchEvent(new Event("orvella:cart-updated"));
        } else {
          setErrorMessage(
            data?.details || data?.error || "We could not verify your payment."
          );
        }
      } catch (error) {
        console.error("Payment verification error:", error);
        if (active) {
          setErrorMessage(
            "A network error occurred while verifying your payment."
          );
        }
      } finally {
        if (active) setIsProcessing(false);
      }
    };

    verifyPayment();
    return () => {
      active = false;
    };
  }, [sessionId, router]);

  if (isProcessing) return <PaymentVerifyingCard />;
  if (errorMessage) return <PaymentErrorCard message={errorMessage} />;
  return <PaymentReceiptCard paymentData={paymentData} />;
}

export default function PaymentSuccess() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[75svh] bg-[#F7F7F8] dark:bg-[#0B0C0F] flex items-center justify-center p-4">
          <div className="w-full max-w-[440px] bg-white dark:bg-[#14161B] rounded-xl border border-gray-200 dark:border-white/10 p-8">
            <p className="text-[13px] font-semibold text-gray-500 dark:text-gray-400">
              Loading receipt...
            </p>
          </div>
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
