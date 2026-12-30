import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import { getOrders } from "@/actions/server/order";
import MyOrders from "@/components/home/MyOrders";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

export const metadata = {
  title: "My Orders - Orvella",
  description: "Track and manage your order history at Orvella.",
};

const MyOrdersPage = async () => {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const ordersResult = await getOrders();
  const orders = ordersResult.success ? ordersResult.orders : [];

  const formattedOrders = orders.map((order) => ({
    _id: order._id.toString(),
    createdAt: order.createdAt,
    subtotal: typeof order.subtotal === "number" ? order.subtotal : order.totalPrice,
    shippingCost: typeof order.shippingCost === "number" ? order.shippingCost : 0,
    discount: typeof order.discount === "number" ? order.discount : 0,
    totalPrice: order.totalPrice,
    status: order.status || "confirmed",
    firstName: order.firstName || "",
    lastName: order.lastName || "",
    email: order.email || order.userEmail || "",
    phone: order.phone || "",
    address: order.address || "",
    city: order.city || "",
    postalCode: order.postalCode || "",
    paymentMethod: order.paymentMethod || "cod",
    paymentStatus:
      order.paymentStatus || (order.paymentMethod === "stripe" ? "paid" : "unpaid"),
    transactionId: order.transactionId || "",
    specialInstructions: order.specialInstructions || "",
    userEmail: order.userEmail || "",
    userName: order.userName || "",
    items: (order.items || []).map((item, index) => ({
      _id: item._id ? item._id.toString() : `item-${index}`,
      productId: item.productId
        ? typeof item.productId === "object"
          ? item.productId.toString()
          : item.productId
        : "",
      title: item.title || "",
      quantity: item.quantity || 0,
      price: item.price || 0,
      image: item.image || "",
      selectedColor: item.selectedColor || "",
      selectedSize: item.selectedSize || "",
    })),
  }));

  return (
    <section className="min-h-[75svh] w-full md:w-11/12 max-w-7xl mx-auto px-3 sm:px-4 md:px-0 py-7 lg:py-10">
      <div className="max-w-5xl mx-auto">
        <div className="pb-5 mb-6 border-b border-gray-200 dark:border-white/10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-[#EA580C] dark:hover:text-[#FB923C] transition-colors mb-3"
          >
            <FiArrowLeft className="w-3.5 h-3.5" />
            Back to store
          </Link>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C] dark:text-[#FB923C] mb-1">
            Account
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-[-0.02em]">
            My Orders
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Track status, review receipts, and manage recent purchases.
          </p>
        </div>

        <MyOrders orders={formattedOrders} />
      </div>
    </section>
  );
};

export default MyOrdersPage;
