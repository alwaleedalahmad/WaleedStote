import {
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { type Product } from "../Admin/Products/productsSlice";
import type { RootState } from "../../store";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

// جلب السلة المحفوظة من localStorage عند تشغيل التطبيق
const loadCartFromStorage = (): CartItem[] => {
  try {
    const saved = localStorage.getItem("WaleedStore_cart");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const saveCartToStorage = (items: CartItem[]) => {
  try {
    localStorage.setItem(
      "WaleedStore_cart",
      JSON.stringify(items),
    );
  } catch {
    // ignore storage errors
  }
};

const initialState: CartState = {
  items: loadCartFromStorage(),
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (
      state,
      action: PayloadAction<{
        product: Product;
        quantity: number;
      }>,
    ) => {
      const { product, quantity } = action.payload;
      const existingIndex = state.items.findIndex(
        (i) => i.product.id === product.id,
      );
      const maxStock = product.quantity ?? 99;

      if (existingIndex >= 0) {
        const newQty =
          state.items[existingIndex].quantity + quantity;
        state.items[existingIndex].quantity = Math.min(
          newQty,
          maxStock,
        );
      } else {
        state.items.push({
          product,
          quantity: Math.min(quantity, maxStock),
        });
      }
      saveCartToStorage(state.items);
    },

    updateQuantity: (
      state,
      action: PayloadAction<{
        id: number;
        quantity: number;
      }>,
    ) => {
      const item = state.items.find(
        (i) => i.product.id === action.payload.id,
      );
      if (item) {
        const maxStock = item.product.quantity ?? 99;
        item.quantity = Math.max(
          1,
          Math.min(action.payload.quantity, maxStock),
        );
        saveCartToStorage(state.items);
      }
    },

    removeFromCart: (
      state,
      action: PayloadAction<number>,
    ) => {
      state.items = state.items.filter(
        (i) => i.product.id !== action.payload,
      );
      saveCartToStorage(state.items);
    },

    clearCart: (state) => {
      state.items = [];
      saveCartToStorage([]);
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
} = cartSlice.actions;
export default cartSlice.reducer;

export const useCartCount = (state: RootState) => {
  return state.cart.items.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
}
export const useCartItems = (state: RootState) => {
  return state.cart.items
}