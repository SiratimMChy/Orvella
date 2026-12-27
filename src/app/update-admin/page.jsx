import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/authOptions";

const UpdateAdminPage = async () => {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  if (session.user?.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="min-h-[70svh] bg-gray-50 dark:bg-[#0B0C0F] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#14161B] border border-gray-200 dark:border-white/10 p-6 sm:p-8 rounded-2xl shadow-sm max-w-md w-full text-center">
        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white mb-2">
          Admin Access Disabled
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          Automatic self-promotion has been disabled for security. Manage admin
          roles directly in the MongoDB <code className="font-semibold">users</code>{" "}
          collection.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/orders"
            className="flex-1 h-10 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-sm font-bold transition-all"
          >
            Admin Orders
          </Link>
          <Link
            href="/"
            className="flex-1 h-10 inline-flex items-center justify-center rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1C1F26] text-gray-800 dark:text-gray-100 hover:border-[#EF7426] text-sm font-semibold transition-colors"
          >
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UpdateAdminPage;
