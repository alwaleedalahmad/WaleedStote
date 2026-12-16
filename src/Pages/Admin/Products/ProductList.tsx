import { useState, useMemo } from "react";
import { useGetProductsQuery } from "./productsSlice";
import { ProductCard } from "./ProductCard";

export function ProductsList() {
  const {
    data: products = [],
    isLoading,
    isError,
    error,
  } = useGetProductsQuery();
  const [searchQuery, setSearchQuery] =
    useState<string>("");
  const [selectedCategory, setSelectedCategory] =
    useState<string>("All");

  const categories = useMemo(() => {
    const uniqueCats = new Set(
      products
        .map((p) => p.category?.trim())
        .filter((cat): cat is string => Boolean(cat)),
    );
    return ["All", ...Array.from(uniqueCats)];
  }, [products]);

const filteredProducts = useMemo(() => {
  const q = searchQuery.trim().toLowerCase();

  return products.filter((product) => {
    // 1. التحقق من مطابقة الفئة المختارة من الأزرار العلوية
    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    if (!matchesCategory) return false;

    // 2. إذا كان مربع البحث فارغاً، اعرض كل منتجات الفئة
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
}, [products, searchQuery, selectedCategory]);


  return (
    <div
      dir="ltr"
      className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8"
    >
      <span></span>
      <div className="max-w-7xl mx-auto">
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Our Products
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Showing {filteredProducts.length} items
            </p>
          </div>

          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              className="w-full pl-4 pr-10 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 1 && (
          <div className="flex pl-2 items-center gap-2 overflow-x-auto pb-4 mb-6">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-blue-600 text-white shadow-md scale-105"
                    : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Error Message */}
        {isError && (
          <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-center">
            Error loading products: {String(error)}
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-4 h-80 border border-gray-100 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading &&
          !isError &&
          filteredProducts.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">
                No products found
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Try adjusting your search or filter.
              </p>
            </div>
          )}

        {/* Products Grid */}
        {!isLoading &&
          !isError &&
          filteredProducts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
