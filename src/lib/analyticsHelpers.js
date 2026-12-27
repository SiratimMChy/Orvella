const buildMonthSeries = (count, baseDate) => {
  const map = new Map();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    map.set(key, {
      key,
      label: d.toLocaleDateString("en-US", {
        month: "short",
        ...(count === 12 ? { year: "2-digit" } : {}),
      }),
      revenue: 0,
      orders: 0,
    });
  }
  return map;
};

export const aggregateDashboardData = ({
  orders = [],
  products = [],
  totalCustomers = 0,
}) => {
  const statusCounts = {
    pending: 0,
    confirmed: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  };

  let totalRevenue = 0;
  let paidRevenue = 0;
  let activeOrdersCount = 0;
  const paymentMap = {
    stripe: { method: "stripe", label: "Stripe Card", count: 0, revenue: 0 },
    cod: { method: "cod", label: "Cash on Delivery", count: 0, revenue: 0 },
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dailyMap = new Map();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dailyMap.set(d.toISOString().slice(0, 10), {
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-US", { day: "numeric", month: "short" }),
      revenue: 0,
      orders: 0,
    });
  }
  const month4Map = buildMonthSeries(4, today);
  const month6Map = buildMonthSeries(6, today);
  const year1Map = buildMonthSeries(12, today);

  for (const order of orders) {
    const status = String(order.status || "confirmed").toLowerCase();
    if (status in statusCounts) statusCounts[status] += 1;

    const total = Number(order.totalPrice) || 0;
    if (status === "cancelled") continue;

    totalRevenue += total;
    activeOrdersCount += 1;

    const methodKey =
      String(order.paymentMethod || "").toLowerCase() === "stripe"
        ? "stripe"
        : "cod";
    paymentMap[methodKey].count += 1;
    paymentMap[methodKey].revenue += total;

    if (String(order.paymentStatus || "").toLowerCase() === "paid") {
      paidRevenue += total;
    }

    const rawDate = order.createdAt ? new Date(order.createdAt) : null;
    if (!rawDate || Number.isNaN(rawDate.getTime())) continue;

    const dayKey = rawDate.toISOString().slice(0, 10);
    if (dailyMap.has(dayKey)) {
      const b = dailyMap.get(dayKey);
      b.revenue += total;
      b.orders += 1;
    }

    const monthKey = `${rawDate.getFullYear()}-${String(rawDate.getMonth() + 1).padStart(2, "0")}`;
    for (const map of [month4Map, month6Map, year1Map]) {
      if (map.has(monthKey)) {
        const b = map.get(monthKey);
        b.revenue += total;
        b.orders += 1;
      }
    }
  }

  const formattedProducts = products.map((p) => ({
    _id: p._id.toString(),
    title: p.title || "",
    category: p.category || "Uncategorized",
    image: p.image || "",
    price: Number(p.finalPrice) || Number(p.price) || 0,
    sold: Number(p.sold) || 0,
    stock: Number(p.stock) || 0,
  }));

  const categoryCounts = new Map();
  for (const p of formattedProducts) {
    categoryCounts.set(p.category, (categoryCounts.get(p.category) || 0) + 1);
  }

  const totalOrders = orders.length;
  return {
    stats: {
      totalRevenue,
      paidRevenue,
      avgOrderValue: activeOrdersCount > 0 ? Math.round(totalRevenue / activeOrdersCount) : 0,
      totalOrders,
      deliveredRate: totalOrders > 0 ? Math.round((statusCounts.delivered / totalOrders) * 100) : 0,
      totalProducts: products.length,
      lowStockCount: formattedProducts.filter((p) => p.stock <= 5).length,
      totalCustomers,
    },
    statusCounts,
    revenueSeries: {
      "14d": Array.from(dailyMap.values()),
      "4m": Array.from(month4Map.values()),
      "6m": Array.from(month6Map.values()),
      "1y": Array.from(year1Map.values()),
    },
    paymentBreakdown: [paymentMap.cod, paymentMap.stripe],
    categoryBreakdown: Array.from(categoryCounts.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count),
    topProducts: [...formattedProducts].sort((a, b) => b.sold - a.sold).slice(0, 5),
    lowStockProducts: formattedProducts
      .filter((p) => p.stock <= 5)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5),
    recentOrders: orders.slice(0, 5).map((order) => ({
      _id: order._id.toString(),
      customerName:
        order.userName ||
        `${order.firstName || ""} ${order.lastName || ""}`.trim() ||
        order.userEmail ||
        "Customer",
      status: order.status || "confirmed",
      totalPrice: Number(order.totalPrice) || 0,
      createdAt:
        order.createdAt instanceof Date ? order.createdAt.toISOString() : order.createdAt || "",
    })),
  };
};
