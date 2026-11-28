import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  useGetProductsQuery,
  useDeleteProductMutation,
  type Product,
} from "../Admin/Products/productsSlice";

export function Dashboard() {
  const {
    data: products = [],
    isLoading,
    isError,
    error,
  } = useGetProductsQuery();
  const [deleteProduct, { isLoading: isDeleting }] =
    useDeleteProductMutation();

  const [searchQuery, setSearchQuery] =
    useState<string>("");
  const [deletingId, setDeletingId] = useState<
    number | null
  >(null);

const filteredProducts = useMemo(() => {
  const q = searchQuery.trim().toLowerCase();

  return products.filter((product) => {
    

    if (!q) return true;

    // 3. تجهيز السعر للمقارنة (إزالة علامة $ إن كتبها المستخدم)
    const cleanPriceQuery = q.replace("$", "");
    const matchesPrice =
      product.price !== null &&
      (String(product.price).includes(cleanPriceQuery) ||
        product.price.toFixed(2).includes(cleanPriceQuery));

    // 4. البحث في الاسم، الصنف، الوصف، والسعر
    const matchesName = product.name
      .toLowerCase()
      .includes(q);
    const matchesCatText =
      product.category !== null &&
      product.category.toLowerCase().includes(q);
    const matchesDesc =
      product.desc !== null &&
      product.desc.toLowerCase().includes(q);

    return (
      matchesName ||
      matchesCatText ||
      matchesDesc ||
      matchesPrice
    );
  });
}, [products, searchQuery]);


  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`,
    );
    if (!confirmed) return;

    try {
      setDeletingId(product.id);
      await deleteProduct({
        id: product.id,
        image_url: product.image_url,
      }).unwrap();
    } catch (err) {
      alert(`Failed to delete product: ${String(err)}`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      dir="ltr"
      className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              Products Dashboard
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage your store inventory (
              {filteredProducts.length} products)
            </p>
          </div>

          <Link
            to="/addProduct"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition active:scale-95"
          >
            <span>+</span> Add New Product
          </Link>
        </div>

        {/* Search Bar Card */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Search by ID, name, or category..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              className="w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-700 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Error Alert */}
        {isError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm mb-6">
            Error loading products: {String(error)}
          </div>
        )}

        {/* Responsive Table Container */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100 text-xs font-bold uppercase tracking-wider text-gray-500">
                  <th className="py-4 px-5">Product</th>
                  <th className="py-4 px-5">Category</th>
                  <th className="py-4 px-5">Price</th>
                  <th className="py-4 px-5">Stock</th>
                  <th className="py-4 px-5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 text-sm">
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-200 rounded-lg" />
                          <div className="h-4 bg-gray-200 rounded w-32" />
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <div className="h-4 bg-gray-200 rounded w-20" />
                      </td>
                      <td className="py-4 px-5">
                        <div className="h-4 bg-gray-200 rounded w-16" />
                      </td>
                      <td className="py-4 px-5">
                        <div className="h-4 bg-gray-200 rounded w-16" />
                      </td>
                      <td className="py-4 px-5">
                        <div className="h-8 bg-gray-200 rounded w-24 ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-gray-500"
                    >
                      No products found matching your
                      search.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const inStock =
                      (product.quantity ?? 0) > 0;
                    const isRowDeleting =
                      isDeleting &&
                      deletingId === product.id;

                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        {/* Image & Name */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3.5">
                            {product.image_url ? (
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="w-12 h-12 rounded-xl object-contain border border-gray-200 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center text-[10px] text-gray-400 shrink-0">
                                No Img
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-gray-900 line-clamp-1">
                                {product.name}
                              </p>
                              <span className="text-xs text-gray-400">
                                ID: #{product.id}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3.5 px-5">
                          {product.category ? (
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                              {product.category}
                            </span>
                          ) : (
                            <span className="text-gray-400 text-xs">
                              —
                            </span>
                          )}
                        </td>

                        {/* Price */}
                        <td className="py-3.5 px-5 font-bold text-gray-900">
                          {product.price !== null
                            ? `$${product.price.toFixed(2)}`
                            : "N/A"}
                        </td>

                        {/* Quantity */}
                        <td className="py-3.5 px-5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              inStock
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {inStock
                              ? `${product.quantity} units`
                              : "Out of stock"}
                          </span>
                        </td>

                        {/* Action Buttons */}
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              to={`/edit-product/${product.id}`}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition"
                            >
                              Edit
                            </Link>

                            <button
                              type="button"
                              disabled={isRowDeleting}
                              onClick={() =>
                                handleDelete(product)
                              }
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 transition cursor-pointer"
                            >
                              {isRowDeleting
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
