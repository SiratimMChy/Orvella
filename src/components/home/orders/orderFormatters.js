export const formatOrder = (order) => ({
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
});
