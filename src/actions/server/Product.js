"use server";

import { collections, dbConnect } from "@/lib/dbConnect";
import { authOptions } from "@/lib/authOptions";
import { ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

const isValidObjectId = (id) =>
  typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

const parseListField = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || "").trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

export const getProducts = async (page = 1, limit = 9) => {
  const skip = (page - 1) * limit;
  
  const [products, total] = await Promise.all([
    dbConnect(collections.PRODUCTS).find().skip(skip).limit(limit).toArray(),
    dbConnect(collections.PRODUCTS).countDocuments()
  ]);
  
  return {
    products: products.map(product => ({
      ...product,
      _id: product._id.toString()
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit)
  };
};

export const getSingleProduct = async (id) => {
  if (!isValidObjectId(id)) {
    return {};
  }
  const query = { _id: new ObjectId(id) };

  const product = await dbConnect(collections.PRODUCTS).findOne(query);

  if (!product) {
    return {};
  }

  return { ...product, _id: product._id.toString() } || {};
};

export const getBestSellers = async (limit = 8) => {
  const products = await dbConnect(collections.PRODUCTS)
    .find()
    .sort({ sold: -1 })
    .limit(limit)
    .toArray();
  
  return products.map(product => ({
    ...product,
    _id: product._id.toString()
  }));
};

export const getNewArrivals = async (limit = 4) => {
  const products = await dbConnect(collections.PRODUCTS)
    .find()
    .sort({ _id: -1 })
    .limit(limit)
    .toArray();
  
  return products.map(product => ({
    ...product,
    _id: product._id.toString()
  }));
};

export const searchProducts = async (query, limit = 6) => {
  const trimmed = typeof query === "string" ? query.trim() : "";
  if (!trimmed) return [];

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, "i");

  const products = await dbConnect(collections.PRODUCTS)
    .find({
      $or: [
        { title: regex },
        { category: regex },
        { brand: regex },
        { subcategory: regex },
      ],
    })
    .limit(limit)
    .toArray();

  return products.map((product) => {
    const price = Number(product.price) || 0;
    const discount = Number(product.discount) || 0;
    const finalPrice =
      Number(product.finalPrice) || Math.round(price - (price * discount) / 100);

    return {
      _id: product._id.toString(),
      title: product.title || "",
      image: product.image || "/placeholder-product.svg",
      category: product.category || "",
      price,
      discount,
      finalPrice,
    };
  });
};

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

export const getFilterOptions = async () => {
  const col = dbConnect(collections.PRODUCTS);
  // Use find + projection instead of distinct() because MongoDB apiStrict:true rejects distinct
  const docs = await col
    .find({}, { projection: { sizes: 1, colors: 1, category: 1 } })
    .toArray();

  const sizeSet = new Set();
  const colorSet = new Set();
  const categorySet = new Set();

  for (const doc of docs) {
    if (Array.isArray(doc.sizes)) {
      doc.sizes.forEach((s) => {
        const val = String(s || "").trim();
        if (val) sizeSet.add(val);
      });
    } else if (doc.sizes) {
      const val = String(doc.sizes).trim();
      if (val) sizeSet.add(val);
    }

    if (Array.isArray(doc.colors)) {
      doc.colors.forEach((c) => {
        const val = String(c || "").trim();
        if (val) colorSet.add(val);
      });
    } else if (doc.colors) {
      const val = String(doc.colors).trim();
      if (val) colorSet.add(val);
    }

    if (doc.category) {
      const val = String(doc.category).trim();
      if (val) categorySet.add(val);
    }
  }

  const sizes = Array.from(sizeSet).sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a.toUpperCase());
    const ib = SIZE_ORDER.indexOf(b.toUpperCase());
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  const colors = Array.from(colorSet).sort((a, b) => a.localeCompare(b));
  const categories = Array.from(categorySet).sort((a, b) => a.localeCompare(b));

  return { sizes, colors, categories };
};

export const getFilteredProducts = async (params = {}) => {
  const {
    page = 1,
    limit = 12,
    search = "",
    category = "",
    size = "",
    color = "",
    minPrice = "",
    maxPrice = "",
    onSale = false,
    sort = "newest",
  } = params;

  const filter = {};
  const trimmedSearch = typeof search === "string" ? search.trim() : "";

  if (trimmedSearch) {
    const escaped = trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [
      { title: regex },
      { category: regex },
      { brand: regex },
      { subcategory: regex },
    ];
  }

  if (category) {
    filter.category = category;
  }

  if (size) {
    filter.sizes = size;
  }

  if (color) {
    filter.colors = color;
  }

  if (onSale) {
    filter.discount = { $gt: 0 };
  }

  const min = minPrice !== "" && Number.isFinite(Number(minPrice)) ? Number(minPrice) : null;
  const max = maxPrice !== "" && Number.isFinite(Number(maxPrice)) ? Number(maxPrice) : null;

  if (min !== null || max !== null) {
    const priceRange = {};
    if (min !== null) priceRange.$gte = min;
    if (max !== null) priceRange.$lte = max;
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { finalPrice: priceRange },
          { finalPrice: { $exists: false }, price: priceRange },
        ],
      },
    ];
  }

  let sortStage = { _id: -1 };
  switch (sort) {
    case "best_selling":
      sortStage = { sold: -1, _id: -1 };
      break;
    case "price_asc":
      sortStage = { finalPrice: 1, price: 1 };
      break;
    case "price_desc":
      sortStage = { finalPrice: -1, price: -1 };
      break;
    case "rating_desc":
      sortStage = { ratings: -1, reviews: -1 };
      break;
    default:
      sortStage = { _id: -1 };
      break;
  }

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.max(1, Math.min(48, Number(limit) || 12));
  const skip = (safePage - 1) * safeLimit;

  const col = dbConnect(collections.PRODUCTS);
  const [products, total] = await Promise.all([
    col.find(filter).sort(sortStage).skip(skip).limit(safeLimit).toArray(),
    col.countDocuments(filter),
  ]);

  return {
    products: products.map((product) => ({
      ...product,
      _id: product._id.toString(),
    })),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
};

const requireAdmin = async () => {
  const { user } = (await getServerSession(authOptions)) || {};
  if (!user || user.role !== "admin") {
    return null;
  }
  return user;
};

const sanitizeProductPayload = (payload = {}) => {
  const title = String(payload.title || "").trim();
  const category = String(payload.category || "").trim();
  const description = String(payload.description || "").trim();
  const image = String(payload.image || "").trim();
  const price = Number(payload.price);
  const discount = Math.max(0, Math.min(100, Number(payload.discount) || 0));
  const stock = Math.max(0, Math.floor(Number(payload.stock) || 0));
  const featured = Boolean(payload.featured);
  const sizes = parseListField(payload.sizes);
  const colors = parseListField(payload.colors);

  if (!title || !category) {
    return { error: "Product title and category are required." };
  }
  if (!Number.isFinite(price) || price <= 0) {
    return { error: "Please enter a valid positive price." };
  }

  const finalPrice = Math.round(price - (price * discount) / 100);

  return {
    data: {
      title,
      category,
      description,
      image,
      price,
      discount,
      finalPrice,
      stock,
      featured,
      sizes,
      colors,
    },
  };
};

export const createProduct = async (payload = {}) => {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return { success: false, message: "Unauthorized: Admin access required" };
    }

    const { data, error } = sanitizeProductPayload(payload);
    if (error) {
      return { success: false, message: error };
    }

    const doc = {
      ...data,
      ratings: 0,
      reviews: 0,
      sold: 0,
      createdAt: new Date().toISOString(),
    };

    const result = await dbConnect(collections.PRODUCTS).insertOne(doc);
    if (!result.insertedId) {
      return { success: false, message: "Failed to add product." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/add-product");

    return {
      success: true,
      message: "Product added successfully.",
      product: { ...doc, _id: result.insertedId.toString() },
    };
  } catch (error) {
    console.error("Create product error:", error);
    return { success: false, message: "Failed to add product." };
  }
};

export const updateProduct = async (id, payload = {}) => {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return { success: false, message: "Unauthorized: Admin access required" };
    }

    if (!isValidObjectId(id)) {
      return { success: false, message: "Invalid product ID." };
    }

    const { data, error } = sanitizeProductPayload(payload);
    if (error) {
      return { success: false, message: error };
    }

    const result = await dbConnect(collections.PRODUCTS).updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...data,
          updatedAt: new Date().toISOString(),
        },
      }
    );

    if (!result.matchedCount) {
      return { success: false, message: "Product not found." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/add-product");

    return {
      success: true,
      message: "Product updated successfully.",
      product: { ...data, _id: id },
    };
  } catch (error) {
    console.error("Update product error:", error);
    return { success: false, message: "Failed to update product." };
  }
};

export const deleteProduct = async (id) => {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return { success: false, message: "Unauthorized: Admin access required" };
    }

    if (!isValidObjectId(id)) {
      return { success: false, message: "Invalid product ID." };
    }

    const result = await dbConnect(collections.PRODUCTS).deleteOne({
      _id: new ObjectId(id),
    });

    if (!result.deletedCount) {
      return { success: false, message: "Product not found." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/add-product");

    return { success: true, message: "Product deleted successfully." };
  } catch (error) {
    console.error("Delete product error:", error);
    return { success: false, message: "Failed to delete product." };
  }
};