import { collections, dbConnect } from "@/lib/dbConnect";
import { ObjectId } from "mongodb";

export const isValidObjectId = (id) =>
  typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

export const parseListField = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || "").trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  return [];
};

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

export const serializeProduct = (product) => ({
  ...product,
  _id: product._id.toString(),
});

export const extractFilterOptions = (docs = []) => {
  const sizeSet = new Set();
  const colorSet = new Set();
  const categorySet = new Set();

  for (const doc of docs) {
    for (const s of parseListField(doc.sizes)) sizeSet.add(s);
    for (const c of parseListField(doc.colors)) colorSet.add(c);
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

  return {
    sizes,
    colors: Array.from(colorSet).sort((a, b) => a.localeCompare(b)),
    categories: Array.from(categorySet).sort((a, b) => a.localeCompare(b)),
  };
};

export const buildProductFilter = ({
  search = "",
  category = "",
  size = "",
  color = "",
  minPrice = "",
  maxPrice = "",
  onSale = false,
}) => {
  const filter = {};
  const trimmedSearch = typeof search === "string" ? search.trim() : "";

  if (trimmedSearch) {
    const escaped = trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ title: regex }, { category: regex }, { brand: regex }, { subcategory: regex }];
  }
  if (category) filter.category = category;
  if (size) filter.sizes = size;
  if (color) filter.colors = color;
  if (onSale) filter.discount = { $gt: 0 };

  const min = minPrice !== "" && Number.isFinite(Number(minPrice)) ? Number(minPrice) : null;
  const max = maxPrice !== "" && Number.isFinite(Number(maxPrice)) ? Number(maxPrice) : null;
  if (min !== null || max !== null) {
    const priceRange = {};
    if (min !== null) priceRange.$gte = min;
    if (max !== null) priceRange.$lte = max;
    filter.$and = [
      ...(filter.$and || []),
      { $or: [{ finalPrice: priceRange }, { finalPrice: { $exists: false }, price: priceRange }] },
    ];
  }
  return filter;
};

export const getProductSort = (sort) => {
  switch (sort) {
    case "best_selling": return { sold: -1, _id: -1 };
    case "price_asc": return { finalPrice: 1, price: 1 };
    case "price_desc": return { finalPrice: -1, price: -1 };
    case "rating_desc": return { ratings: -1, reviews: -1 };
    default: return { _id: -1 };
  }
};

export const sanitizeProductPayload = (payload = {}) => {
  const title = String(payload.title || "").trim();
  const category = String(payload.category || "").trim();
  const description = String(payload.description || "").trim();
  const image = String(payload.image || "").trim();
  const price = Number(payload.price);
  const discount = Math.max(0, Math.min(100, Number(payload.discount) || 0));
  const stock = Math.max(0, Math.floor(Number(payload.stock) || 0));

  if (!title || !category) return { error: "Product title and category are required." };
  if (!Number.isFinite(price) || price <= 0) return { error: "Please enter a valid positive price." };

  return {
    data: {
      title,
      category,
      description,
      image,
      price,
      discount,
      finalPrice: Math.round(price - (price * discount) / 100),
      stock,
      featured: Boolean(payload.featured),
      sizes: parseListField(payload.sizes),
      colors: parseListField(payload.colors),
    },
  };
};

export const findDbProductById = (id) =>
  dbConnect(collections.PRODUCTS).findOne({ _id: new ObjectId(id) });
