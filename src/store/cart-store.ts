import { STORAGE_KEYS } from '@/constants';
import type { CartItem, CartState, Product } from '@/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartActions {
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getTotal: () => number;
}

type CartStore = CartState & CartActions;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      itemCount: 0,

      addItem: (product: Product, quantity = 1) =>
        set((state) => {
          const existingItem = state.items.find((item) => item.productId === product.id);

          if (existingItem) {
            const updatedItems = state.items.map((item) =>
              item.productId === product.id ? { ...item, quantity: item.quantity + quantity } : item
            );
            const total = updatedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
            const itemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);

            return { items: updatedItems, total, itemCount };
          }
          const newItem: CartItem = {
            id: `cart_${product.id}_${Date.now()}`,
            productId: product.id,
            product,
            quantity,
            price: product.price,
          };
          const updatedItems = [...state.items, newItem];
          const total = updatedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
          const itemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);

          return { items: updatedItems, total, itemCount };
        }),

      removeItem: (productId: string) =>
        set((state) => {
          const updatedItems = state.items.filter((item) => item.productId !== productId);
          const total = updatedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
          const itemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);

          return { items: updatedItems, total, itemCount };
        }),

      updateQuantity: (productId: string, quantity: number) =>
        set((state) => {
          if (quantity <= 0) {
            const updatedItems = state.items.filter((item) => item.productId !== productId);
            const total = updatedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
            const itemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
            return { items: updatedItems, total, itemCount };
          }

          const updatedItems = state.items.map((item) =>
            item.productId === productId ? { ...item, quantity } : item
          );
          const total = updatedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
          const itemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);

          return { items: updatedItems, total, itemCount };
        }),

      clearCart: () => set({ items: [], total: 0, itemCount: 0 }),

      getItemCount: () => get().itemCount,

      getTotal: () => get().total,
    }),
    {
      name: STORAGE_KEYS.CART_ITEMS,
    }
  )
);
