import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../Auth/AuthContext";
import { supabase } from "../../supabaseClient";

interface OrderItem {
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  image_url?: string | null;
}

interface Order {
  id: string;
  items: OrderItem[];
  total_amount: number;
  status: string;
  created_at: string;
}

export function Profile() {
  const { user, role, isAdmin, signOut } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchOrders = async () => {
      setLoadingOrders(true);
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!error && data) {
        setOrders(data as Order[]);
      }
      setLoadingOrders(false);
    };

    fetchOrders();
  }, [user]);

  if (!user) {
    return null;
  }

  const avatarLetter = user.email
    ? user.email.charAt(0).toUpperCase()
    : "U";

  return (
    <div
      dir="ltr"
      className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Account Details Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-28 relative">
            <div className="absolute -bottom-10 left-8">
              <div className="w-20 h-20 rounded-2xl bg-white p-1 shadow-md">
                <div className="w-full h-full rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-3xl font-black">
                  {avatarLetter}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-14 px-8 pb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-extrabold text-gray-900">
                  My Profile
                </h1>
                <p className="text-xs text-gray-500 mt-0.5">
                  Account credentials & details (Read-only)
                </p>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                  isAdmin
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {role || "User"}
              </span>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Email Address
                </label>
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-800 text-sm font-medium select-all">
                  <span>{user.email}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Password
                </label>
                <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-800 text-sm font-medium">
                  <span className="tracking-widest text-gray-600">
                    ••••••••••••
                  </span>
                  <span className="text-[11px] text-gray-400 font-normal">
                    Encrypted
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between gap-3">
              <Link
                to="/"
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm font-semibold transition"
              >
                ← Back to Store
              </Link>

              <button
                type="button"
                onClick={signOut}
                className="px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-sm font-semibold transition cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Order History Section */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-extrabold text-gray-900">
                Order History
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Your past purchases and receipts
              </p>
            </div>
            <span className="text-xs font-bold bg-blue-50 text-blue-600 px-3 py-1 rounded-full">
              {orders.length} Orders
            </span>
          </div>

          {loadingOrders ? (
            <p className="text-sm text-gray-500 text-center py-6">
              Loading your orders...
            </p>
          ) : orders.length === 0 ? (
            <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-gray-200">
              <p className="text-sm text-gray-500 mb-3">
                You haven't placed any orders yet.
              </p>
              <Link
                to="/"
                className="text-sm font-bold text-blue-600 hover:underline"
              >
                Browse Products →
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-5 rounded-2xl border border-gray-100 bg-slate-50/60 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-200/70">
                    <div>
                      <span className="text-xs font-mono text-gray-500">
                        Order #
                        {order.id.slice(0, 8).toUpperCase()}
                      </span>
                      <p className="text-xs text-gray-400">
                        {new Date(
                          order.created_at,
                        ).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {order.status}
                      </span>
                      <span className="text-base font-black text-gray-900">
                        $
                        {Number(order.total_amount).toFixed(
                          2,
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2 text-gray-700">
                          <span className="font-bold text-gray-900">
                            {item.quantity}x
                          </span>
                          <span>{item.name}</span>
                        </div>
                        <span className="text-gray-600 font-medium">
                          $
                          {(
                            item.price * item.quantity
                          ).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
