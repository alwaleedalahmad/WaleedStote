import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useGetProductsQuery } from "../Products/productsSlice";
import { supabase } from "../../../supabaseClient";

interface OrderItem {
  quantity: number;
}

interface OrderRecord {
  id: string;
  total_amount: number;
  items: OrderItem[];
  status: string;
}

// export function SalesStatsSection() {


interface CategoryStat {
  name: string;
  count: number;
  percentage: number;
}

export function Statistics() {

  const [totalRevenue, setTotalRevenue] =
    useState<number>(0);
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [totalUnitsSold, setTotalUnitsSold] =
    useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchSalesStats = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("orders")
        .select("id, total_amount, items, status");

      if (!error && data) {
        const orders = data as OrderRecord[];

        // 1. إجمالي عدد الطلبات
        setTotalOrders(orders.length);

        // 2. إجمالي الإيرادات بالدولار
        const revenue = orders.reduce(
          (sum, order) =>
            sum + Number(order.total_amount || 0),
          0,
        );
        setTotalRevenue(revenue);

        // 3. إجمالي عدد القطع المباعة
        const units = orders.reduce((sum, order) => {
          const orderQty = (order.items || []).reduce(
            (itemSum, item) =>
              itemSum + Number(item.quantity || 0),
            0,
          );
          return sum + orderQty;
        }, 0);
        setTotalUnitsSold(units);
      }
      setLoading(false);
    };

    fetchSalesStats();
  }, []);

  // if (loading) {
  //   return (
  //     <p className="text-sm text-gray-500">
  //       Loading sales statistics...
  //     </p>
  //   );
  // }

  const {
    data: products = [],
    isLoading,
    isError,
    error,
  } = useGetProductsQuery();

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const categoryMap = new Map<string, number>();

    products.forEach((product) => {
      const catName =
        product.category?.trim() || "Uncategorized";
      categoryMap.set(
        catName,
        (categoryMap.get(catName) ?? 0) + 1,
      );
    });

    // حساب عدد الأصناف الفعلية (باستثناء غير المصنف)
    const uniqueCategoriesCount = Array.from(
      categoryMap.keys(),
    ).filter((c) => c !== "Uncategorized").length;

    // ترتيب الأصناف من الأكثر منتجات إلى الأقل
    const breakdown: CategoryStat[] = Array.from(
      categoryMap.entries(),
    )
      .map(([name, count]) => ({
        name,
        count,
        percentage:
          totalProducts > 0
            ? Math.round((count / totalProducts) * 100)
            : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      totalProducts,
      totalCategories: uniqueCategoriesCount,
      breakdown,
    };
  }, [products]);

  if (isLoading) {
    return (
      <div
        dir="ltr"
        className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="h-32 bg-white rounded-2xl border border-gray-100" />
            <div className="h-32 bg-white rounded-2xl border border-gray-100" />
          </div>
          <div className="h-72 bg-white rounded-2xl border border-gray-100" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        dir="ltr"
        className="min-h-screen bg-slate-50 flex items-center justify-center p-4"
      >
        <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-center max-w-md w-full">
          <p className="font-bold">
            Failed to load statistics
          </p>
          <p className="text-sm mt-1">{String(error)}</p>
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
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              Store Statistics
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Overview of your inventory and category
              distribution
            </p>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition shadow-sm"
          >
            ← Back to Dashboard
          </Link>
        </div>

        {/* Summary KPI Cards */}
        <div
          dir="ltr"
          className="grid grid-cols-1 my-3 sm:grid-cols-3 gap-6"
        >
          {/* إجمالي الإيرادات */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Total Revenue
            </p>
            <p className="text-3xl font-black text-blue-600 mt-2">
              $
              {totalRevenue.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>

          {/* إجمالي عدد الطلبات */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Total Orders
            </p>
            <p className="text-3xl font-black text-gray-900 mt-2">
              {totalOrders}
            </p>
          </div>

          {/* إجمالي القطع المباعة */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Items Sold
            </p>
            <p className="text-3xl font-black text-emerald-600 mt-2">
              {totalUnitsSold}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          {/* Total Products Card */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Products
              </p>
              <p className="text-4xl font-black text-gray-900 mt-2">
                {stats.totalProducts}
              </p>
              <p className="text-xs text-blue-600 font-medium mt-1">
                Active items in catalog
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <svg
                className="w-7 h-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
            </div>
          </div>

          {/* Total Categories Card */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Categories
              </p>
              <p className="text-4xl font-black text-gray-900 mt-2">
                {stats.totalCategories}
              </p>
              <p className="text-xs text-indigo-600 font-medium mt-1">
                Distinct product groups
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <svg
                className="w-7 h-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Category Breakdown Section */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Products per Category
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Distribution of items across each category
            </p>
          </div>

          {stats.breakdown.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">
              No products available to display statistics.
            </div>
          ) : (
            <div className="space-y-5">
              {stats.breakdown.map((item) => (
                <div key={item.name} className="group">
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
                      {item.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-gray-900">
                        {item.count}{" "}
                        {item.count === 1
                          ? "product"
                          : "products"}
                      </span>
                      <span className="text-xs font-semibold text-gray-400 w-10 text-right">
                        ({item.percentage}%)
                      </span>
                    </div>
                  </div>

                  {/* Animated Progress Bar */}
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      style={{
                        width: `${item.percentage}%`,
                      }}
                      className={`h-full rounded-full transition-all duration-700 ease-out ${
                        item.name === "Uncategorized"
                          ? "bg-gray-400"
                          : "bg-gradient-to-r from-blue-600 to-indigo-500"
                      }`}
                    />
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
