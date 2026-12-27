import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import { getOrders } from "@/actions/server/order";
import MyOrders from "@/components/home/MyOrders";
import { HiOutlineShoppingBag, HiOutlineArrowLeft } from "react-icons/hi2";
import Link from "next/link";

export const metadata = {
  title: 'My Orders',
  description: 'Track and manage your order history at Orvella.',
};

const MyOrdersPage = async () => {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect("/login");
  }

  const ordersResult = await getOrders();
  const orders = ordersResult.success ? ordersResult.orders : [];

  // Format orders for client component
  const formattedOrders = orders.map((order) => ({
    _id: order._id.toString(),
    createdAt: order.createdAt,
    totalPrice: order.totalPrice,
    status: order.status || 'pending',
    firstName: order.firstName || '',
    lastName: order.lastName || '',
    email: order.email || order.userEmail || '',
    phone: order.phone || '',
    address: order.address || '',
    city: order.city || '',
    postalCode: order.postalCode || '',
    paymentMethod: order.paymentMethod || 'cod',
    specialInstructions: order.specialInstructions || '',
    userEmail: order.userEmail || '',
    userName: order.userName || '',
    items: (order.items || []).map((item, index) => ({
      _id: item._id ? item._id.toString() : `item-${index}`,
      productId: item.productId ? (typeof item.productId === 'object' ? item.productId.toString() : item.productId) : '',
      title: item.title || '',
      quantity: item.quantity || 0,
      price: item.price || 0,
      image: item.image || '',
      username: item.username || '',
      email: item.email || '',
      selectedColor: item.selectedColor || '',
      selectedSize: item.selectedSize || '',
    })),
  }));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B0C0F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Link 
              href="/" 
              className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-[#EA580C] transition-colors"
            >
              <HiOutlineArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </Link>
          </div>
          
          <div className="flex items-center gap-3">
            <HiOutlineShoppingBag className="w-7 h-7 text-[#EA580C]" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">My Orders</h1>
              <p className="text-sm text-gray-500 mt-0.5">Track and manage your order history</p>
            </div>
          </div>
        </div>

        {/* Orders Content */}
        <div className="bg-white dark:bg-[#14161B] rounded-2xl shadow-sm border border-gray-200 dark:border-white/10">
          <MyOrders orders={formattedOrders} />
        </div>
      </div>
    </div>
  );
};

export default MyOrdersPage;