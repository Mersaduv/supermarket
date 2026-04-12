"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const CART_STORAGE_KEY = "marsad-food-cart";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  imageUrl?: string | null;
  categoryName?: string | null;
  unitPrice?: number | null;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  isReady: boolean;
  totalQuantity: number;
  totalItems: number;
  estimatedTotal: number;
  getItemQuantity: (productId: string) => number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const storedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (storedCart) {
        const parsedCart = JSON.parse(storedCart) as CartItem[];
        setItems(parsedCart);
      }
    } catch (error) {
      console.error("Unable to restore cart from localStorage", error);
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, isReady]);

  const addItem = (item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (currentItem) => currentItem.productId === item.productId
      );

      if (existingItem) {
        return currentItems.map((currentItem) =>
          currentItem.productId === item.productId
            ? { ...currentItem, quantity: currentItem.quantity + quantity }
            : currentItem
        );
      }

      return [...currentItems, { ...item, quantity }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) {
      setItems((currentItems) =>
        currentItems.filter((item) => item.productId !== productId)
      );
      return;
    }

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeItem = (productId: string) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.productId !== productId)
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalItems = items.length;
  const estimatedTotal = items.reduce((sum, item) => {
    return sum + (item.unitPrice ?? 0) * item.quantity;
  }, 0);
  const getItemQuantity = (productId: string) =>
    items.find((item) => item.productId === productId)?.quantity ?? 0;

  return (
    <CartContext.Provider
      value={{
        items,
        isReady,
        totalQuantity,
        totalItems,
        estimatedTotal,
        getItemQuantity,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}
