"use server";

import { collections, dbConnect } from "@/lib/dbConnect";
import { ObjectId } from "mongodb";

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
  if (!id || typeof id !== 'string' || id.length !== 24) {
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