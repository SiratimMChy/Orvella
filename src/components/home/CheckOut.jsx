"use client";

import React, { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { createOrder } from "@/actions/server/order";
import CheckoutFormSections from "./checkout/CheckoutFormSections";
import CheckoutOrderSummary from "./checkout/CheckoutOrderSummary";
import OrderConfirmedModal from "./checkout/OrderConfirmedModal";

const REQUIRED_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "address",
  "city",
];

const CheckOut = ({ cartItems = [] }) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    paymentMethod: "cod",
    specialInstructions: "",
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingStripe, setIsLoadingStripe] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (!confirmedOrder) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [confirmedOrder]);

  const totalItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );
  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );
  const shippingCost = subtotal >= 5000 ? 0 : 100;
  const discount = subtotal >= 10000 ? Math.floor(subtotal * 0.05) : 0;
  const total = subtotal + shippingCost - discount;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleStripeCheckout = async () => {
    setIsLoadingStripe(true);
    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartItems,
          customerEmail: formData.email.trim(),
          customerName: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
          totalAmount: total,
          shippingDetails: {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            phone: formData.phone.trim(),
            address: formData.address.trim(),
            city: formData.city.trim(),
            postalCode: formData.postalCode.trim(),
            specialInstructions: formData.specialInstructions.trim(),
          },
        }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      throw new Error(data.details || data.error || "Failed to create checkout session");
    } catch (error) {
      console.error("Stripe error:", error);
      Swal.fire({
        title: "Payment Error",
        text: error.message || "Failed to initialize payment. Please try again.",
        icon: "error",
      });
    } finally {
      setIsLoadingStripe(false);
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    const hasMissing = REQUIRED_FIELDS.some((field) => !formData[field].trim());
    if (hasMissing) {
      Swal.fire({
        title: "Missing Information",
        text: "Please fill in all required fields.",
        icon: "warning",
      });
      setIsProcessing(false);
      return;
    }

    if (formData.paymentMethod === "stripe") {
      await handleStripeCheckout();
      return;
    }

    try {
      const result = await createOrder({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        postalCode: formData.postalCode.trim(),
        paymentMethod: "cod",
        specialInstructions: formData.specialInstructions.trim(),
      });

      if (result.success) {
        window.dispatchEvent(new Event("orvella:cart-updated"));
        setConfirmedOrder({
          orderId: result.orderId.slice(-8).toUpperCase(),
          email: formData.email.trim(),
          total,
          itemCount: totalItems,
          paymentMethod: "Cash on Delivery",
        });
      } else {
        Swal.fire({
          title: "Order Failed",
          text: result.message || "Something went wrong while processing your order.",
          icon: "error",
        });
      }
    } catch (error) {
      console.error("Order submission error:", error);
      Swal.fire({
        title: "Error",
        text: "An unexpected error occurred. Please try again.",
        icon: "error",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
      <CheckoutFormSections
        formData={formData}
        shippingCost={shippingCost}
        onChange={handleInputChange}
      />
      <CheckoutOrderSummary
        cartItems={cartItems}
        totalItems={totalItems}
        subtotal={subtotal}
        shippingCost={shippingCost}
        discount={discount}
        total={total}
        paymentMethod={formData.paymentMethod}
        isProcessing={isProcessing}
        isLoadingStripe={isLoadingStripe}
      />
      <OrderConfirmedModal confirmedOrder={confirmedOrder} />
    </form>
  );
};

export default CheckOut;
