import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/authOptions";
import { collections, dbConnect } from "@/lib/dbConnect";
import { aggregateDashboardData } from "@/lib/analyticsHelpers";
import AdminShell from "@/components/admin/AdminShell";
import DashboardAnalytics from "@/components/admin/DashboardAnalytics";

export const metadata = {
  title: "Dashboard - Orvella Admin",
  description: "Sales analytics, order status, and catalog health for Orvella.",
};

export const dynamic = "force-dynamic";

const DashboardPage = async () => {
  const session = await getServerSession(authOptions);

  if (!session || session.user?.role !== "admin") {
    redirect("/");
  }

  let orders = [];
  let products = [];
  let totalCustomers = 0;

  try {
    const [rawOrders, rawProducts, userCount] = await Promise.all([
      dbConnect(collections.ORDER).find({}).sort({ createdAt: -1 }).toArray(),
      dbConnect(collections.PRODUCTS).find({}).toArray(),
      dbConnect(collections.USERS).countDocuments(),
    ]);
    orders = rawOrders;
    products = rawProducts;
    totalCustomers = userCount;
  } catch (error) {
    console.error("Error loading admin dashboard analytics:", error);
  }

  const data = aggregateDashboardData({ orders, products, totalCustomers });

  return (
    <AdminShell active="dashboard">
      <DashboardAnalytics {...data} />
    </AdminShell>
  );
};

export default DashboardPage;
