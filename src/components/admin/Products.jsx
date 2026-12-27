"use client";

import React, { useEffect, useMemo, useState } from "react";
import { FiPlus } from "react-icons/fi";
import Swal from "sweetalert2";
import { createProduct, deleteProduct, updateProduct } from "@/actions/server/Product";
import ProductsToolbar, { ProductsEmptyState } from "./products/ProductsToolbar";
import ProductsCatalog from "./products/ProductsCatalog";
import ProductStudioModal from "./products/ProductStudioModal";
import ProductPreviewModal from "./products/ProductPreviewModal";

const EMPTY_FORM = {
  title: "", price: "", discount: "", category: "", description: "",
  image: "", stock: "", sizes: "", colors: "", featured: false,
};

const showToast = (title) =>
  Swal.mixin({ toast: true, position: "top-end", showConfirmButton: false, timer: 2400, timerProgressBar: true }).fire({
    icon: "success",
    title,
  });

const AdminProducts = ({ products = [] }) => {
  const [productList, setProductList] = useState(products);
  const [viewProduct, setViewProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [layoutMode, setLayoutMode] = useState("grid");
  const [isLoading, setIsLoading] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!viewProduct && !formOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") { setViewProduct(null); setFormOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [viewProduct, formOpen]);

  const categories = useMemo(
    () => [...new Set(productList.map((p) => p.category).filter(Boolean))],
    [productList]
  );

  const stats = useMemo(() => {
    const total = productList.length;
    return {
      total,
      inStock: productList.filter((p) => (Number(p.stock) || 0) > 5).length,
      lowStock: productList.filter((p) => { const s = Number(p.stock) || 0; return s > 0 && s <= 5; }).length,
      outOfStock: productList.filter((p) => (Number(p.stock) || 0) === 0).length,
      featured: productList.filter((p) => p.featured).length,
      avgPrice: total > 0 ? Math.round(productList.reduce((sum, p) => sum + (Number(p.price) || 0), 0) / total) : 0,
    };
  }, [productList]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return productList.filter((p) => {
      if (filterCategory !== "all" && p.category !== filterCategory) return false;
      const stock = Number(p.stock) || 0;
      if (stockFilter === "in_stock" && stock <= 5) return false;
      if (stockFilter === "low" && !(stock > 0 && stock <= 5)) return false;
      if (stockFilter === "out" && stock !== 0) return false;
      if (stockFilter === "featured" && !p.featured) return false;
      return !q || p.title?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q);
    });
  }, [productList, searchTerm, filterCategory, stockFilter]);

  const openAdd = () => { setEditingProduct(null); setProductForm(EMPTY_FORM); setFormOpen(true); };
  const openEdit = (p) => {
    setViewProduct(null);
    setEditingProduct(p);
    setProductForm({
      title: p.title || "", price: p.price ?? "", discount: p.discount ?? "", category: p.category || "",
      description: p.description || "", image: p.image || "", stock: p.stock ?? "",
      sizes: Array.isArray(p.sizes) ? p.sizes.join(", ") : p.sizes || "",
      colors: Array.isArray(p.colors) ? p.colors.join(", ") : p.colors || "",
      featured: Boolean(p.featured),
    });
    setFormOpen(true);
  };
  const closeForm = () => { setFormOpen(false); setEditingProduct(null); setProductForm(EMPTY_FORM); };

  const handleDelete = async (id, title) => {
    const res = await Swal.fire({
      title: "Delete Product",
      text: `Remove "${title}" from the catalog? This cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
    });
    if (!res.isConfirmed) return;
    setIsLoading(true);
    try {
      const out = await deleteProduct(id);
      if (!out?.success) throw new Error(out?.message || "Failed to delete product.");
      setProductList((prev) => prev.filter((item) => item._id !== id));
      setViewProduct((prev) => (prev?._id === id ? null : prev));
      showToast("Product deleted");
    } catch (error) {
      Swal.fire({ title: "Delete Failed", text: error?.message || "Failed to delete product.", icon: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productForm.category) {
      Swal.fire({ title: "Category Required", text: "Please select a category.", icon: "warning" });
      return;
    }
    setIsLoading(true);
    try {
      const out = editingProduct ? await updateProduct(editingProduct._id, productForm) : await createProduct(productForm);
      if (!out?.success) throw new Error(out?.message || "Failed to save product.");
      setProductList((prev) =>
        editingProduct
          ? prev.map((item) => (item._id === editingProduct._id ? { ...item, ...out.product } : item))
          : out.product ? [out.product, ...prev] : prev
      );
      showToast(editingProduct ? "Product updated" : "Product added");
      closeForm();
    } catch (error) {
      Swal.fire({ title: "Save Failed", text: error?.message || "Failed to save product.", icon: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const stockTabs = [
    { key: "all", label: "All", count: stats.total },
    { key: "in_stock", label: "In Stock", count: stats.inStock },
    { key: "low", label: "Low Stock", count: stats.lowStock },
    { key: "out", label: "Out of Stock", count: stats.outOfStock },
    { key: "featured", label: "Featured", count: stats.featured },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C] dark:text-[#FB923C] mb-1">Catalog</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-[-0.025em]">Manage Products</h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {stats.total} catalog {stats.total === 1 ? "item" : "items"} &middot; Avg.{" "}
            <span className="font-semibold text-gray-800 dark:text-gray-200 tabular-nums">৳{stats.avgPrice.toLocaleString("en-US")}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="h-9 px-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs sm:text-[13px] font-bold shadow-sm shadow-orange-500/20 transition-all cursor-pointer w-fit shrink-0"
        >
          <FiPlus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <ProductsToolbar
        stockTabs={stockTabs} stockFilter={stockFilter} onStockFilter={setStockFilter}
        searchTerm={searchTerm} onSearch={setSearchTerm} categories={categories}
        filterCategory={filterCategory} onCategory={setFilterCategory} layoutMode={layoutMode} onLayoutMode={setLayoutMode}
      />

      {filteredProducts.length === 0 ? (
        <ProductsEmptyState onAdd={openAdd} />
      ) : (
        <ProductsCatalog products={filteredProducts} layoutMode={layoutMode} isLoading={isLoading} onView={setViewProduct} onEdit={openEdit} onDelete={handleDelete} />
      )}

      <ProductStudioModal
        open={formOpen} editingProduct={editingProduct} form={productForm} isLoading={isLoading}
        onChange={(e) => setProductForm((prev) => ({ ...prev, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value }))}
        onSetField={(field, value) => setProductForm((prev) => ({ ...prev, [field]: value }))}
        onSubmit={handleSubmit} onClose={closeForm}
      />

      <ProductPreviewModal product={viewProduct} onEdit={openEdit} onClose={() => setViewProduct(null)} />
    </div>
  );
};

export default AdminProducts;
