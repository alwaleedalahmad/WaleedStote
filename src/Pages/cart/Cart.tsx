import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useAppSelector } from "../../hooks";
import {
  updateQuantity,
  removeFromCart,
  clearCart,
  useCartItems
} from "./cartSlice";
import { useAuth } from "../../Auth/AuthContext";
import { supabase } from "../../supabaseClient";
import { apiSliceWithProducts } from "../Admin/Products/productsSlice";

export function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const items = useAppSelector(useCartItems);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    null,
  );

  const totalItems = items.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  const totalPrice = items.reduce(
    (sum, item) =>
      sum + (item.product.price || 0) * item.quantity,
    0,
  );

  const handleCheckout = async () => {
     if (!user) {
       navigate("/login");
       return;
     }

     setIsSubmitting(true);
     setErrorMsg(null);

     const orderItems = items.map(
       ({ product, quantity }) => ({
         product_id: product.id,
         name: product.name,
         price: product.price,
         quantity,
         image_url: product.image_url || null,
       }),
     );

     const { error } = await supabase.rpc(
       "place_order_and_deduct_stock",
       {
         p_user_id: user.id,
         p_items: orderItems,
         p_total_amount: totalPrice,
       },
     );

     setIsSubmitting(false);

     if (error) {
       // عرض رسالة واضحة إذا نفد المخزون
       if (error.message.includes("Insufficient stock")) {
         setErrorMsg(
           "One or more items in your cart no longer have enough stock.",
         );
       } else {
         setErrorMsg(
           "Failed to place order. Please try again.",
         );
       }
       console.error("Checkout error:", error.message);
       return;
     }

     dispatch(clearCart());
     dispatch(
       apiSliceWithProducts.util.invalidateTags(["products"]),
     );
     navigate("/profile");
  };

  if (items.length === 0) {
    return (
      <div
        dir="ltr"
        className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4"
      >
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center max-w-md w-full">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">
            🛒
          </div>
          <h2 className="text-xl font-extrabold text-gray-900 mb-2">
            Your cart is empty
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Looks like you haven't added any products to
            your cart yet.
          </p>
          <Link
            to="/"
            className="inline-block w-full py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      dir="ltr"
      className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              Shopping Cart
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {totalItems} items in your cart
            </p>
          </div>
          <button
            onClick={() => dispatch(clearCart())}
            className="text-sm font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
          >
            Clear Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4"
              >
                <img
                  src={
                    product.image_url ||
                    "https://placeholder.com"
                  }
                  alt={product.name}
                  className="w-20 h-20 object-cover rounded-xl bg-gray-50 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-gray-900 truncate">
                    {product.name}
                  </h3>
                  <p className="text-sm font-semibold text-blue-600 mt-1">
                    ${Number(product.price).toFixed(2)}
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl p-1">
                  <button
                    onClick={() =>
                      dispatch(
                        updateQuantity({
                          id: product.id,
                          quantity: quantity - 1,
                        }),
                      )
                    }
                    disabled={quantity <= 1}
                    className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-600 hover:bg-white disabled:opacity-40 font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-gray-800">
                    {quantity}
                  </span>
                  <button
                    onClick={() =>
                      dispatch(
                        updateQuantity({
                          id: product.id,
                          quantity: quantity + 1,
                        }),
                      )
                    }
                    className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-600 hover:bg-white font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() =>
                    dispatch(removeFromCart(product.id))
                  }
                  aria-label="Remove item"
                  className="p-2 text-gray-400 hover:text-rose-600 transition cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-fit">
            <h2 className="text-lg font-extrabold text-gray-900 mb-4">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm border-b border-gray-100 pb-4 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({totalItems} items)</span>
                <span className="font-semibold text-gray-900">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="text-emerald-600 font-semibold">
                  Free
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center mb-6">
              <span className="text-base font-bold text-gray-900">
                Total
              </span>
              <span className="text-xl font-black text-blue-600">
                ${totalPrice.toFixed(2)}
              </span>
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-600 bg-rose-50 p-3 rounded-xl mb-4 font-medium">
                {errorMsg}
              </p>
            )}

            <button
              type="button"
              onClick={handleCheckout}
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-sm transition cursor-pointer"
            >
              {isSubmitting
                ? "Processing Order..."
                : "Checkout Now"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
