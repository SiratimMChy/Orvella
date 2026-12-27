import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import AdminOrders from "@/components/admin/Orders";
import AdminShell from "@/components/admin/AdminShell";

const { dbConnect, collections } = require("@/lib/dbConnect");
const orderCollection = dbConnect(collections.ORDER);

const OrdersPage = async () => {
  const session = await getServerSession(authOptions);
  
  // Check if user is authenticated and is admin
  if (!session || session.user?.role !== "admin") {
    redirect("/");
  }

  // Fetch all orders for admin
  let orders = [];
  try {
    const ordersData = await orderCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    
    // Format orders for client component
    orders = ordersData.map((order) => ({
      _id: order._id.toString(),
      createdAt: order.createdAt,
      totalPrice: order.totalPrice,
      status: order.status || 'confirmed',
      firstName: order.firstName || '',
      lastName: order.lastName || '',
      email: order.email || order.userEmail || '',
      phone: order.phone || '',
      address: order.address || '',
      city: order.city || '',
      postalCode: order.postalCode || '',
      paymentMethod: order.paymentMethod || 'cod',
      paymentStatus: order.paymentStatus || (order.paymentMethod === 'stripe' ? 'paid' : 'unpaid'),
      transactionId: order.transactionId || '',
      subtotal: typeof order.subtotal === 'number' ? order.subtotal : order.totalPrice,
      shippingCost: typeof order.shippingCost === 'number' ? order.shippingCost : 0,
      discount: typeof order.discount === 'number' ? order.discount : 0,
      specialInstructions: order.specialInstructions || '',
      userEmail: order.userEmail || '',
      userName: order.userName || '',
      items: order.items?.map((item) => ({
        _id: item._id ? item._id.toString() : '',
        productId: item.productId ? item.productId.toString() : '',
        title: item.title || '',
        quantity: item.quantity || 0,
        price: item.price || 0,
        image: item.image || '',
        username: item.username || '',
        email: item.email || '',
        selectedColor: item.selectedColor || '',
        selectedSize: item.selectedSize || '',
      })) || [],
    }));
  } catch (error) {
    console.error("Error fetching orders:", error);
  }

  return (
    <AdminShell active="orders">
      <AdminOrders orders={orders} />
    </AdminShell>
  );
};

export default OrdersPage;