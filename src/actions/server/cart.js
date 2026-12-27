"use server";

import { authOptions } from "@/lib/authOptions";
import { ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { cache } from "react";

const { dbConnect, collections } = require("@/lib/dbConnect");
const cartCollection = dbConnect(collections.CART);

const isValidObjectId = (id) =>
  typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

export const handleCart = async (productId, quantity = 1, variant = {}) => {
  const { user } = (await getServerSession(authOptions)) || {};
  if (!user) return { success: false, message: "Please sign in first" };

  if (!isValidObjectId(productId)) {
    return { success: false, message: "Invalid product ID" };
  }

  const safeQty = Math.max(1, Math.min(10, Number(quantity) || 1));
  const selectedColor =
    typeof variant?.color === "string" ? variant.color.trim() : "";
  const selectedSize =
    typeof variant?.size === "string" ? variant.size.trim() : "";

  const query = {
    email: user?.email,
    productId: new ObjectId(productId),
    selectedColor: selectedColor || { $in: ["", null] },
    selectedSize: selectedSize || { $in: ["", null] },
  };

  const isAdded = await cartCollection.findOne(query);

  if (isAdded) {
    const currentQty = Number(isAdded.quantity) || 0;
    if (currentQty >= 10) {
      return { success: false, message: "Maximum 10 items per product" };
    }
    const nextQty = Math.min(10, currentQty + safeQty);
    const result = await cartCollection.updateOne(
      { _id: isAdded._id },
      { $set: { quantity: nextQty } }
    );
    return { success: Boolean(result.modifiedCount) };
  }

  const product = await dbConnect(collections.PRODUCTS).findOne({
    _id: new ObjectId(productId),
  });

  if (!product) return { success: false };

  const discount = Number(product.discount) || 0;
  const price = Number(product.price) || 0;

  const newData = {
    productId: product._id,
    email: user?.email,
    title: product.title,
    quantity: safeQty,
    image: product.image,
    price: Math.round(price - (price * discount) / 100),
    username: user?.name,
    selectedColor,
    selectedSize,
  };

  const result = await cartCollection.insertOne(newData);
  return { success: result.acknowledged };
};

export const getCart = cache(async () => {
  const { user } = (await getServerSession(authOptions)) || {};
  if (!user) return [];

  const result = await cartCollection.find({ email: user?.email }).toArray();

  return result.map((item) => ({
    _id: item._id.toString(),
    productId: item.productId?.toString() || item.productId,
    email: item.email,
    title: item.title,
    quantity: item.quantity,
    image: item.image,
    price: item.price,
    username: item.username,
    selectedColor: item.selectedColor || "",
    selectedSize: item.selectedSize || "",
  }));
});

export const deleteItemsFromCart = async (id) => {
  const { user } = (await getServerSession(authOptions)) || {};
  if (!user) return { success: false };

  if (!isValidObjectId(id)) return { success: false };

  const result = await cartCollection.deleteOne({
    _id: new ObjectId(id),
    email: user?.email,
  });

  return { success: Boolean(result.deletedCount) };
};

export const increaseItemDb = async (id, quantity) => {
  const { user } = (await getServerSession(authOptions)) || {};
  if (!user) return { success: false };

  if (!isValidObjectId(id)) {
    return { success: false, message: "Invalid cart item ID" };
  }

  if (quantity >= 10) {
    return { success: false, message: "Maximum 10 items per product" };
  }

  const result = await cartCollection.updateOne(
    { _id: new ObjectId(id), email: user?.email },
    { $inc: { quantity: 1 } }
  );

  return { success: Boolean(result.modifiedCount) };
};

export const decreaseItemDb = async (id, quantity) => {
  const { user } = (await getServerSession(authOptions)) || {};
  if (!user) return { success: false };

  if (!isValidObjectId(id)) {
    return { success: false, message: "Invalid cart item ID" };
  }

  if (quantity <= 1) {
    return { success: false, message: "Quantity cannot be less than 1" };
  }

  const result = await cartCollection.updateOne(
    { _id: new ObjectId(id), email: user?.email },
    { $inc: { quantity: -1 } }
  );

  return { success: Boolean(result.modifiedCount) };
};

export const clearCart = async () => {
  const { user } = (await getServerSession(authOptions)) || {};
  if (!user) return { success: false };

  const result = await cartCollection.deleteMany({ email: user?.email });
  return { success: result.deletedCount > 0 };
};
