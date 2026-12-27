export const STATUS_META = {
  pending: {
    label: "Pending",
    badge:
      "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/25",
    dot: "bg-amber-500",
    bar: "bg-amber-400",
  },
  confirmed: {
    label: "Confirmed",
    badge:
      "bg-orange-50 text-[#C2410C] border-orange-200/80 dark:bg-orange-500/10 dark:text-[#FB923C] dark:border-orange-500/25",
    dot: "bg-[#EF7426]",
    bar: "bg-[#F97316]",
  },
  processing: {
    label: "Processing",
    badge:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/[0.08] dark:text-slate-200 dark:border-white/15",
    dot: "bg-slate-500",
    bar: "bg-slate-400",
  },
  shipped: {
    label: "Shipped",
    badge:
      "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/25",
    dot: "bg-sky-500",
    bar: "bg-sky-500",
  },
  delivered: {
    label: "Delivered",
    badge:
      "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/25",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    badge:
      "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/25",
    dot: "bg-rose-500",
    bar: "bg-rose-500",
  },
};

export const STATUS_OPTIONS = [
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export const PIPELINE_STEPS = ["confirmed", "processing", "shipped", "delivered"];

export const getStatusStyle = (status) =>
  STATUS_META[String(status || "confirmed").toLowerCase()] || STATUS_META.confirmed;

export const getPaymentLabel = (order) =>
  String(order?.paymentMethod || "").toLowerCase() === "stripe"
    ? "Stripe Card"
    : "Cash on Delivery";

export const formatMoney = (amount) =>
  `৳${(Number(amount) || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;

export const formatDate = (dateString) => {
  if (!dateString) return "—";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const formatTime = (dateString) => {
  if (!dateString) return "";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
};
