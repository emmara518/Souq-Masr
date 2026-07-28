import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  name_ar: string;
  name_en: string;
  price: number;
  discount_price?: number;
  unit: string;
  image_url: string;
  qty: number;
  stock_qty: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, qty: number) => void;
  clearCart: () => void;
  getTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (newItem) => set((state) => {
        const existingItem = state.items.find(item => item.id === newItem.id);
        if (existingItem) {
          return {
            items: state.items.map(item =>
              item.id === newItem.id
                ? { ...item, qty: item.qty + newItem.qty }
                : item
            )
          };
        }
        return { items: [...state.items, newItem] };
      }),
      removeItem: (id) => set((state) => ({
        items: state.items.filter(item => item.id !== id)
      })),
      updateQuantity: (id, qty) => set((state) => ({
        items: state.items.map(item =>
          item.id === id ? { ...item, qty } : item
        )
      })),
      clearCart: () => set({ items: [] }),
      getTotal: () => {
        return get().items.reduce((total, item) => {
          const price = item.discount_price || item.price;
          return total + (price * item.qty);
        }, 0);
      }
    }),
    {
      name: 'masr-market-cart',
    }
  )
);

interface WishlistState {
  items: any[];
  toggleItem: (item: any) => void;
  isInWishlist: (id: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleItem: (item) => set((state) => {
        const exists = state.items.some(i => i.id === item.id);
        if (exists) {
          return { items: state.items.filter(i => i.id !== item.id) };
        }
        return { items: [...state.items, item] };
      }),
      isInWishlist: (id) => get().items.some(i => i.id === id)
    }),
    {
      name: 'masr-market-wishlist',
    }
  )
);

