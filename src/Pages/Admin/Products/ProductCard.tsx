import type { Product } from "./productsSlice";
import { Link } from "react-router-dom";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const inStock = (product.quantity ?? 0) > 0;

  return (
    <Link
    to={`/product/${product.id}`}
    className="group cursor-pointer bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden">
      {/* Image Section */}
      <div className="relative h-56 w-full bg-gray-100 overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-200 text-xs font-medium">
            No Image Available
          </div>
        )}

        {product.category && (
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-800 shadow-sm">
            {product.category}
          </span>
        )}

        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold text-white shadow-sm ${
            inStock ? "bg-emerald-500" : "bg-rose-500"
          }`}
        >
          {inStock
            ? `${product.quantity} in stock`
            : "Out of stock"}
        </span>
      </div>

      {/* Content Section */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
            {product.name}
          </h3>
          <p className="text-sm text-gray-500 mt-1.5 line-clamp-2 min-h-[40px]">
            {product.desc || "No description available."}
          </p>
        </div>

        {/* Footer Section */}
        <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 block">
              Price
            </span>
            <span className="text-xl font-extrabold text-gray-900">
              {product.price !== null
                ? `${product.price.toFixed(2)}EG`
                : "N/A"}
            </span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-gray-900 text-white hover:bg-blue-600 active:scale-95 transition-all shadow-sm"
          >
            View Details
          </Link>
        </div>
      </div>
    </Link>
  );
}
