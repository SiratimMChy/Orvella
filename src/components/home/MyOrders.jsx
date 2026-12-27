"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiPackage } from "react-icons/fi";
import Swal from "sweetalert2";
import { cancelOrder, deleteOrder, getOrders } from "@/actions/server/order";
import { getStatusStyle } from "@/lib/orderMeta";
import { formatOrder } from "./orders/orderFormatters";
import MyOrderCard from "./orders/MyOrderCard";
import MyOrderDetailsModal from "./orders/MyOrderDetailsModal";

const MyOrders = ({ orders: initialOrders = [] }) => {
  const [orders, setOrders] = useState(initialOrders);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const previousOrdersRef = useRef(initialOrders);

  useEffect(() => {
    if (!selectedOrder) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setSelectedOrder(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedOrder]);

  useEffect(() => {
    const pollInterval = setInterval(async () => {
      try {
        const result = await getOrders();
        if (result.success && Array.isArray(result.orders)) {
          const formatted = result.orders.map(formatOrder);
          const previous = previousOrdersRef.current;

          formatted.forEach((next) => {
            const old = previous.find((o) => o._id === next._id);
            if (old && old.status !== next.status) {
              Swal.mixin({
                toast: true,
                position: "top-end",
                showConfirmButton: false,
                timer: 4000,
                timerProgressBar: true,
              }).fire({
                icon: next.status === "cancelled" ? "warning" : "success",
                title: `Order #${next._id.slice(-8).toUpperCase()} is now ${getStatusStyle(next.status).label}`,
              });
            }
          });

          setOrders(formatted);
          previousOrdersRef.current = formatted;
          setSelectedOrder((prev) =>
            prev ? formatted.find((o) => o._id === prev._id) || prev : null
          );
        }
      } catch (error) {
        console.error("Error polling orders:", error);
      }
    }, 15000);

    return () => clearInterval(pollInterval);
  }, []);

  const handleCancelOrder = async (orderId, shortId) => {
    const result = await Swal.fire({
      title: "Cancel Order",
      text: `Are you sure you want to cancel order #${shortId}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Cancel Order",
      cancelButtonText: "Keep Order",
    });
    if (!result.isConfirmed) return;

    setIsLoading(true);
    try {
      const response = await cancelOrder(orderId);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to cancel this order.");
      }
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: "cancelled" } : o))
      );
      setSelectedOrder((prev) =>
        prev && prev._id === orderId ? { ...prev, status: "cancelled" } : prev
      );
      Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true,
      }).fire({ icon: "success", title: "Order cancelled" });
    } catch (error) {
      Swal.fire({
        title: "Cannot Cancel",
        text: error?.message || "An error occurred while cancelling the order.",
        icon: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteOrder = async (orderId, shortId) => {
    const result = await Swal.fire({
      title: "Delete Order",
      text: `Permanently delete order #${shortId}? This cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Keep",
    });
    if (!result.isConfirmed) return;

    setIsLoading(true);
    try {
      const response = await deleteOrder(orderId);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to delete this order.");
      }
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
      setSelectedOrder((prev) => (prev?._id === orderId ? null : prev));
      Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true,
      }).fire({ icon: "success", title: "Order deleted" });
    } catch (error) {
      Swal.fire({
        title: "Cannot Delete",
        text: error?.message || "An error occurred while deleting the order.",
        icon: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white dark:bg-[#14161B] rounded-2xl border border-gray-200/80 dark:border-white/10 py-16 px-4 text-center">
        <FiPackage className="w-9 h-9 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
        <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">
          No orders yet
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto mt-1 mb-6">
          Once you place an order, your receipts and delivery updates will appear here.
        </p>
        <Link
          href="/products"
          className="h-10 px-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-sm font-bold transition-all"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3.5">
        {orders.map((order) => (
          <MyOrderCard
            key={order._id}
            order={order}
            isLoading={isLoading}
            onViewDetails={setSelectedOrder}
            onCancel={handleCancelOrder}
            onDelete={handleDeleteOrder}
          />
        ))}
      </div>

      <MyOrderDetailsModal
        order={selectedOrder}
        isLoading={isLoading}
        onCancel={handleCancelOrder}
        onDelete={handleDeleteOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </>
  );
};

export default MyOrders;
