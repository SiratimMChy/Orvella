"use server";

import { ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { collections, dbConnect } from "@/lib/dbConnect";

const isValidObjectId = (id) =>
  typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

const serializeWishlistProduct = (product) => {
  const price = Number(product.price) || 0;
  const discount = Number(product.discount) || 0;
  const finalPrice =
    typeof product.finalPrice === "number"
      ? product.finalPrice
      : Math.round(price - (price * discount) / 100);

  return {
    _id: product._id.toString(),
    title: product.title || "",
    image: product.image || "/placeholder-product.svg",
    category: product.category || "",
    price,
    discount,
    finalPrice,
    ratings: Number(product.ratings) || 0,
    reviews: Number(product.reviews) || 0,
    sold: Number(product.sold) || 0,
    stock: typeof product.stock === "number" ? product.stock : 1,
  };
};

const fetchOrderedProducts = async (productIds = []) => {
  const validIds = productIds.filter(isValidObjectId).map((id) => new ObjectId(id));
  if (validIds.length === 0) return [];

  const docs = await dbConnect(collections.PRODUCTS)
    .find({ _id: { $in: validIds } })
    .toArray();
  const byId = new Map(docs.map((doc) => [doc._id.toString(), serializeWishlistProduct(doc)]));
  return productIds.map((id) => byId.get(id)).filter(Boolean);
};

const requireEmail = async () => {
  const { user } = (await getServerSession(authOptions)) || {};
  return user?.email ? user.email.toLowerCase() : null;
};

export const getWishlist = async () => {
  const email = await requireEmail();
  if (!email) return { success: false, items: [] };

  try {
    const doc = await dbConnect(collections.WISHLIST).findOne({ email });
    const ids = Array.isArray(doc?.productIds) ? doc.productIds : [];
    const items = await fetchOrderedProducts(ids);
    return { success: true, items };
  } catch (error) {
    console.error("getWishlist error:", error?.message || error);
    return { success: false, items: [] };
  }
};

export const syncGuestWishlist = async (guestIds = []) => {
  const email = await requireEmail();
  if (!email) return { success: false, items: [] };

  try {
    const safeGuest = Array.isArray(guestIds)
      ? Array.from(new Set(guestIds.map(String).filter(isValidObjectId)))
      : [];
    const col = dbConnect(collections.WISHLIST);
    const existing = await col.findOne({ email });
    const dbIds = Array.isArray(existing?.productIds) ? existing.productIds : [];
    const merged = Array.from(new Set([...safeGuest, ...dbIds])).slice(0, 100);

    await col.updateOne(
      { email },
      { $set: { productIds: merged, updatedAt: new Date().toISOString() } },
      { upsert: true }
    );

    const items = await fetchOrderedProducts(merged);
    return { success: true, items };
  } catch (error) {
    console.error("syncGuestWishlist error:", error?.message || error);
    return { success: false, items: [] };
  }
};

export const toggleWishlistDb = async (productId) => {
  const email = await requireEmail();
  const id = String(productId || "");
  if (!email || !isValidObjectId(id)) return { success: false };

  try {
    const col = dbConnect(collections.WISHLIST);
    const doc = await col.findOne({ email });
    const ids = Array.isArray(doc?.productIds) ? doc.productIds : [];
    const exists = ids.includes(id);
    const next = exists ? ids.filter((x) => x !== id) : [id, ...ids].slice(0, 100);

    await col.updateOne(
      { email },
      { $set: { productIds: next, updatedAt: new Date().toISOString() } },
      { upsert: true }
    );
    return { success: true, added: !exists };
  } catch (error) {
    console.error("toggleWishlistDb error:", error?.message || error);
    return { success: false };
  }
};

export const removeWishlistDb = async (productId) => {
  const email = await requireEmail();
  const id = String(productId || "");
  if (!email || !isValidObjectId(id)) return { success: false };

  try {
    await dbConnect(collections.WISHLIST).updateOne(
      { email },
      { $pull: { productIds: id }, $set: { updatedAt: new Date().toISOString() } }
    );
    return { success: true };
  } catch (error) {
    console.error("removeWishlistDb error:", error?.message || error);
    return { success: false };
  }
};

export const clearWishlistDb = async () => {
  const email = await requireEmail();
  if (!email) return { success: false };

  try {
    await dbConnect(collections.WISHLIST).updateOne(
      { email },
      { $set: { productIds: [], updatedAt: new Date().toISOString() } }
    );
    return { success: true };
  } catch (error) {
    console.error("clearWishlistDb error:", error?.message || error);
    return { success: false };
  }
};
