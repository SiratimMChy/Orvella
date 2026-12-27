"use client";

import React, { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { updateOrderStatus } from "@/actions/server/order";
import { STATUS_META, STATUS_OPTIONS, getStatusStyle } from "@/lib/orderMeta";
import OrdersOverviewCard, { OrdersEmptyState } from "./orders/OrdersOverviewCard";
import OrdersToolbar from "./orders/OrdersToolbar";
import OrdersTable from "./orders/OrdersTable";
import OrderDetailsModal from "./orders/OrderDetailsModal";

const AdminOrders = ({ orders = [] }) => {
  const [orderList, setOrderList] = useState(orders);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (!selectedOrder) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setSelectedOrder(null);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedOrder]);

  const counts = useMemo(() => {
    const map = { all: orderList.length, confirmed: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 };
    for (const o of orderList) {
      const s = String(o.status || "").toLowerCase();
      if (s in map) map[s] += 1;
    }
    return map;
  }, [orderList]);

  const totalRevenue = useMemo(
    () =>
      orderList
        .filter((o) => String(o.status || "").toLowerCase() !== "cancelled")
        .reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0),
    [orderList]
  );

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orderList.filter((o) => {
      if (filterStatus !== "all" && String(o.status || "").toLowerCase() !== filterStatus) return false;
      if (!q) return true;
      return (
        o._id?.toLowerCase().includes(q) ||
        o.userName?.toLowerCase().includes(q) ||
        o.userEmail?.toLowerCase().includes(q) ||
        o.phone?.toLowerCase().includes(q)
      );
    });
  }, [orderList, filterStatus, searchTerm]);

  const handleCopyId = async (shortId) => {
    try {
      await navigator.clipboard.writeText(shortId);
      setCopiedId(shortId);
      setTimeout(() => setCopiedId((prev) => (prev === shortId ? null : prev)), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    const current = orderList.find((o) => o._id === orderId);
    if (!newStatus || current?.status === newStatus) return;

    const result = await Swal.fire({
      title: "Update Order Status",
      text: `Change order #${orderId.slice(-8).toUpperCase()} to ${getStatusStyle(newStatus).label}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Update",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    setUpdatingId(orderId);
    try {
      const res = await updateOrderStatus(orderId, newStatus);
      if (!res?.success) throw new Error(res?.message || res?.error || "Failed to update status.");
      setOrderList((prev) => prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o)));
      setSelectedOrder((prev) => (prev && prev._id === orderId ? { ...prev, status: newStatus } : prev));
      Swal.mixin({ toast: true, position: "top-end", showConfirmButton: false, timer: 2600, timerProgressBar: true }).fire({
        icon: "success",
        title: `Marked as ${getStatusStyle(newStatus).label}`,
      });
    } catch (error) {
      Swal.fire({ title: "Update Failed", text: error?.message || "Failed to update status.", icon: "error" });
    } finally {
      setUpdatingId(null);
    }
  };

  const statusTabs = [
    { key: "all", label: "All", count: counts.all },
    ...STATUS_OPTIONS.map((key) => ({ key, label: STATUS_META[key].label, count: counts[key] })),
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C] dark:text-[#FB923C] mb-1">
            Fulfillment
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-[-0.025em]">
            Manage Orders
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Track customer fulfillment, payment status, and order details.
          </p>
        </div>
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 tabular-nums">
          Showing {filteredOrders.length} of {counts.all}
        </p>
      </div>

      <OrdersOverviewCard counts={counts} totalRevenue={totalRevenue} />

      <OrdersToolbar
        statusTabs={statusTabs}
        filterStatus={filterStatus}
        onFilterChange={setFilterStatus}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {filteredOrders.length === 0 ? (
        <OrdersEmptyState />
      ) : (
        <OrdersTable
          orders={filteredOrders}
          copiedId={copiedId}
          updatingId={updatingId}
          onCopyId={handleCopyId}
          onStatusChange={handleStatusUpdate}
          onSelectOrder={setSelectedOrder}
        />
      )}

      <OrderDetailsModal
        order={selectedOrder}
        updatingId={updatingId}
        onStatusChange={handleStatusUpdate}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
};

export default AdminOrders;
