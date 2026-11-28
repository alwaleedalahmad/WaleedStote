import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  useGetProductByIdQuery,
  type Product,
} from "../Products/productsSlice"
import { addToCart } from "../../cart/cartSlice";
import { useAppDispatch } from "../../../hooks";

interface ProductDetailsProps {
  onAddToCart?: (
    product: Product,
    quantity: number,
  ) => void;
}

export function ProductDetails({
  onAddToCart,
}: ProductDetailsProps) {
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);

  const {
    data: product,
    isLoading,
    isError,
    error,
  } = useGetProductByIdQuery(productId, {
    skip: isNaN(productId),
  });

  const [selectedQty, setSelectedQty] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] =
    useState<boolean>(false);

  if (isLoading) {
    return (
      <div
        dir="ltr"
        className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-5xl mx-auto bg-white rounded-3xl p-8 shadow-sm animate-pulse grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="h-96 bg-gray-200 rounded-2xl" />
          <div className="space-y-4 py-4">
            <div className="h-6 bg-gray-200 rounded w-1/4" />
            <div className="h-10 bg-gray-200 rounded w-3/4" />
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-24 bg-gray-200 rounded w-full" />
            <div className="h-12 bg-gray-200 rounded w-1/2 mt-6" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div
        dir="ltr"
        className="min-h-screen bg-slate-50 flex items-center justify-center px-4"
      >
        <div className="text-center bg-white p-8 rounded-3xl shadow-sm border border-gray-100 max-w-md w-full">
          <h2 className="text-xl font-bold text-gray-900">
            Product Not Found
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            {error
              ? String(error)
              : "The product you are looking for does not exist."}
          </p>
          <Link
            to="/"
            className="mt-6 inline-block px-6 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition"
          >
            Back to Store
          </Link>
        </div>
      </div>
    );
  }

  const maxStock = product.quantity ?? 0;
  const inStock = maxStock > 0;

  const dispatch = useAppDispatch();
  const handleAdd = () => {
    if (!inStock || !product) return;
    dispatch(addToCart({ product, quantity: selectedQty }));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2500);
  };

  return (
    <div
      dir="ltr"
      className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto">
        {/* Back Navigation */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 mb-6 transition-colors"
        >
          <span>←</span> Back to Products
        </Link>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product Image */}
          <div className="bg-gray-100 relative min-h-[320px] md:min-h-[460px] flex items-center justify-center overflow-hidden">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-contain hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <span className="text-gray-400 text-sm font-medium">
                No Image Available
              </span>
            )}
          </div>

          {/* Right: Product Info & Actions */}
          <div className="p-6 sm:p-10 flex flex-col justify-between">
            <div>
              {/* Category & Stock Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {product.category && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                    {product.category}
                  </span>
                )}
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    inStock
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {inStock
                    ? `${maxStock} Available in Stock`
                    : "Out of Stock"}
                </span>
              </div>

              {/* Title & Price */}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">
                {product.name}
              </h1>

              <div className="mt-4 text-3xl font-black text-blue-600">
                {product.price !== null
                  ? `$${product.price.toFixed(2)}`
                  : "Price N/A"}
              </div>

              {/* Description */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Description
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {product.desc ||
                    "No detailed description provided for this item."}
                </p>
              </div>
            </div>

            {/* Quantity Selector & Add to Cart Button */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              {inStock && (
                <div className="flex items-center gap-4 mb-5">
                  <span className="text-sm font-semibold text-gray-700">
                    Quantity:
                  </span>
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedQty((q) =>
                          Math.max(1, q - 1),
                        )
                      }
                      className="px-3.5 py-2 text-gray-600 hover:bg-gray-200 font-bold transition cursor-pointer"
                    >
                      −
                    </button>
                    <span className="px-4 py-2 text-sm font-bold text-gray-900 bg-white">
                      {selectedQty}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedQty((q) =>
                          Math.min(maxStock, q + 1),
                        )
                      }
                      className="px-3.5 py-2 text-gray-600 hover:bg-gray-200 font-bold transition cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={!inStock}
                onClick={handleAdd}
                className={`w-full py-3.5 px-6 rounded-xl text-sm font-bold text-white shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer ${
                  addedFeedback
                    ? "bg-emerald-600 shadow-emerald-500/25"
                    : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/25 disabled:bg-gray-300 disabled:shadow-none disabled:cursor-not-allowed"
                }`}
              >
                {addedFeedback ? (
                  <span>✓ Added to Cart!</span>
                ) : inStock ? (
                  <span>Add to Cart</span>
                ) : (
                  <span>Out of Stock</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
