"use server";

import { collections, dbConnect } from "@/lib/dbConnect";
import { authOptions } from "@/lib/authOptions";
import { ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import {
  buildProductFilter,
  extractFilterOptions,
  findDbProductById,
  getProductSort,
  isValidObjectId,
  sanitizeProductPayload,
  serializeProduct,
} from "@/lib/productHelpers";

const requireAdmin = async () => {
  const { user } = (await getServerSession(authOptions)) || {};
  return user?.role === "admin" ? user : null;
};

export const getProducts = async (page = 1, limit = 9) => {
  const skip = (page - 1) * limit;
  const col = dbConnect(collections.PRODUCTS);
  const [products, total] = await Promise.all([
    col.find().skip(skip).limit(limit).toArray(),
    col.countDocuments(),
  ]);
  return {
    products: products.map(serializeProduct),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
};

export const getSingleProduct = async (id) => {
  if (!isValidObjectId(id)) return {};
  const product = await findDbProductById(id);
  return product ? serializeProduct(product) : {};
};

export const getBestSellers = async (limit = 8) => {
  const products = await dbConnect(collections.PRODUCTS)
    .find()
    .sort({ sold: -1 })
    .limit(limit)
    .toArray();
  return products.map(serializeProduct);
};

export const getNewArrivals = async (limit = 4) => {
  const products = await dbConnect(collections.PRODUCTS)
    .find()
    .sort({ _id: -1 })
    .limit(limit)
    .toArray();
  return products.map(serializeProduct);
};

export const searchProducts = async (query, limit = 6) => {
  const trimmed = typeof query === "string" ? query.trim() : "";
  if (!trimmed) return [];
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, "i");
  const products = await dbConnect(collections.PRODUCTS)
    .find({ $or: [{ title: regex }, { category: regex }, { brand: regex }, { subcategory: regex }] })
    .limit(limit)
    .toArray();

  return products.map((product) => {
    const price = Number(product.price) || 0;
    const discount = Number(product.discount) || 0;
    return {
      _id: product._id.toString(),
      title: product.title || "",
      image: product.image || "/placeholder-product.svg",
      category: product.category || "",
      price,
      discount,
      finalPrice: Number(product.finalPrice) || Math.round(price - (price * discount) / 100),
    };
  });
};

export const getFilterOptions = async () => {
  const docs = await dbConnect(collections.PRODUCTS)
    .find({}, { projection: { sizes: 1, colors: 1, category: 1 } })
    .toArray();
  return extractFilterOptions(docs);
};

export const getFilteredProducts = async (params = {}) => {
  const { page = 1, limit = 12, sort = "newest" } = params;
  const filter = buildProductFilter(params);
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.max(1, Math.min(48, Number(limit) || 12));
  const col = dbConnect(collections.PRODUCTS);
  const [products, total] = await Promise.all([
    col.find(filter).sort(getProductSort(sort)).skip((safePage - 1) * safeLimit).limit(safeLimit).toArray(),
    col.countDocuments(filter),
  ]);
  return {
    products: products.map(serializeProduct),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
};

export const createProduct = async (payload = {}) => {
  try {
    if (!(await requireAdmin())) return { success: false, message: "Unauthorized: Admin access required" };
    const { data, error } = sanitizeProductPayload(payload);
    if (error) return { success: false, message: error };

    const doc = { ...data, ratings: 0, reviews: 0, sold: 0, createdAt: new Date().toISOString() };
    const result = await dbConnect(collections.PRODUCTS).insertOne(doc);
    if (!result.insertedId) return { success: false, message: "Failed to add product." };

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/add-product");
    return { success: true, message: "Product added successfully.", product: { ...doc, _id: result.insertedId.toString() } };
  } catch (error) {
    console.error("Create product error:", error);
    return { success: false, message: "Failed to add product." };
  }
};

export const updateProduct = async (id, payload = {}) => {
  try {
    if (!(await requireAdmin())) return { success: false, message: "Unauthorized: Admin access required" };
    if (!isValidObjectId(id)) return { success: false, message: "Invalid product ID." };
    const { data, error } = sanitizeProductPayload(payload);
    if (error) return { success: false, message: error };

    const result = await dbConnect(collections.PRODUCTS).updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...data, updatedAt: new Date().toISOString() } }
    );
    if (!result.matchedCount) return { success: false, message: "Product not found." };

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/add-product");
    return { success: true, message: "Product updated successfully.", product: { ...data, _id: id } };
  } catch (error) {
    console.error("Update product error:", error);
    return { success: false, message: "Failed to update product." };
  }
};

export const deleteProduct = async (id) => {
  try {
    if (!(await requireAdmin())) return { success: false, message: "Unauthorized: Admin access required" };
    if (!isValidObjectId(id)) return { success: false, message: "Invalid product ID." };
    const result = await dbConnect(collections.PRODUCTS).deleteOne({ _id: new ObjectId(id) });
    if (!result.deletedCount) return { success: false, message: "Product not found." };

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/add-product");
    return { success: true, message: "Product deleted successfully." };
  } catch (error) {
    console.error("Delete product error:", error);
    return { success: false, message: "Failed to delete product." };
  }
};
