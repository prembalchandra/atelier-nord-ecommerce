'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem } from '@/types/order';
import type { Coupon } from '@/types/product';
import { useAuth } from './AuthContext';

interface CartContextValue {
  items: CartItem[];
  wishlist: string[];
  coupon: Coupon | null;
  isDrawerOpen: boolean;
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CartItem) => void;
  removeItem: (sku: string) => void;
  updateQuantity: (sku: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (slug: string) => void;
  applyCoupon: (coupon: Coupon | null) => void;
}

const getKeys = (scope: string) => ({
  cart: `atelier_cart_${scope}`,
  wishlist: `atelier_wishlist_${scope}`,
  coupon: `atelier_coupon_${scope}`,
});

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const storageScope = user?.id ? `user_${user.id}` : 'guest';

  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Track which user scope is currently loaded so we never overwrite another user's storage
  const loadedScopeRef = useRef<string | null>(null);
  const prevUserIdRef = useRef<number | null | undefined>(undefined);

  useEffect(() => {
    if (authLoading) return;

    const prevUserId = prevUserIdRef.current;
    const nextUserId = user?.id ?? null;
    prevUserIdRef.current = nextUserId;

    // On logout transition (logged-in -> logged-out): clear active UI immediately
    // while keeping the previous user's own bucket safely persisted under user_<id>
    if (prevUserId && !nextUserId) {
      loadedScopeRef.current = 'guest';
      setItems([]);
      setWishlist([]);
      setCoupon(null);
      setIsDrawerOpen(false);
      try {
        const guestKeys = getKeys('guest');
        localStorage.removeItem(guestKeys.cart);
        localStorage.removeItem(guestKeys.wishlist);
        localStorage.removeItem(guestKeys.coupon);
      } catch {
        // Ignore storage errors
      }
      return;
    }

    // Load the active scope's isolated cart, wishlist, and coupon
    try {
      const keys = getKeys(storageScope);
      const savedCart = localStorage.getItem(keys.cart);
      const savedWish = localStorage.getItem(keys.wishlist);
      const savedCoupon = localStorage.getItem(keys.coupon);

      setItems(savedCart ? (JSON.parse(savedCart) as CartItem[]) : []);
      setWishlist(savedWish ? (JSON.parse(savedWish) as string[]) : []);
      setCoupon(savedCoupon ? (JSON.parse(savedCoupon) as Coupon) : null);
      setIsDrawerOpen(false);
    } catch {
      setItems([]);
      setWishlist([]);
      setCoupon(null);
    } finally {
      loadedScopeRef.current = storageScope;
    }
  }, [authLoading, storageScope, user?.id]);

  // Persist cart ONLY for the currently loaded scope
  useEffect(() => {
    if (authLoading || loadedScopeRef.current !== storageScope) return;
    try {
      const keys = getKeys(storageScope);
      localStorage.setItem(keys.cart, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items, authLoading, storageScope]);

  // Persist wishlist ONLY for the currently loaded scope
  useEffect(() => {
    if (authLoading || loadedScopeRef.current !== storageScope) return;
    try {
      const keys = getKeys(storageScope);
      localStorage.setItem(keys.wishlist, JSON.stringify(wishlist));
    } catch {
      // Ignore quota errors
    }
  }, [wishlist, authLoading, storageScope]);

  // Persist coupon ONLY for the currently loaded scope
  useEffect(() => {
    if (authLoading || loadedScopeRef.current !== storageScope) return;
    try {
      const keys = getKeys(storageScope);
      if (coupon) localStorage.setItem(keys.coupon, JSON.stringify(coupon));
      else localStorage.removeItem(keys.coupon);
    } catch {
      // Ignore quota errors
    }
  }, [coupon, authLoading, storageScope]);

  // Listen to WebSocket live stock updates to keep cart stock limits synchronized
  useEffect(() => {
    if (typeof window === 'undefined' || items.length === 0) return;
    let mounted = true;
    import('@/lib/socket').then(({ getSocket }) => {
      if (!mounted) return;
      const socket = getSocket();
      const onStockUpdate = (payload: { slug?: string; stockQuantity?: number }) => {
        if (!payload?.slug || typeof payload.stockQuantity !== 'number') return;
        setItems((prev) =>
          prev.map((item) =>
            item.slug === payload.slug
              ? {
                  ...item,
                  stockQuantity: payload.stockQuantity!,
                  quantity: Math.min(item.quantity, Math.max(1, payload.stockQuantity!)),
                }
              : item,
          ),
        );
      };
      socket.on('stock:updated', onStockUpdate);
      return () => {
        socket.off('stock:updated', onStockUpdate);
      };
    });
    return () => {
      mounted = false;
    };
  }, [items.length]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((incoming: CartItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.sku === incoming.sku);
      if (idx >= 0) {
        const next = [...prev];
        const maxQty = Math.max(1, incoming.stockQuantity || 99);
        next[idx] = {
          ...next[idx],
          quantity: Math.min(maxQty, next[idx].quantity + incoming.quantity),
          stockQuantity: incoming.stockQuantity,
        };
        return next;
      }
      return [...prev, incoming];
    });
    setIsDrawerOpen(true);
  }, []);

  const removeItem = useCallback((sku: string) => {
    setItems((prev) => prev.filter((item) => item.sku !== sku));
  }, []);

  const updateQuantity = useCallback((sku: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.sku !== sku) return item;
          const clamped = Math.min(Math.max(0, quantity), Math.max(1, item.stockQuantity || 99));
          return { ...item, quantity: clamped };
        })
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCoupon(null);
  }, []);

  const toggleWishlist = useCallback((slug: string) => {
    setWishlist((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }, []);

  const applyCoupon = useCallback((nextCoupon: Coupon | null) => {
    setCoupon(nextCoupon);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const discountAmount = useMemo(() => {
    if (!coupon) return 0;
    if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) return 0;
    if (coupon.discountType === 'percentage') {
      return Math.min(subtotal, (subtotal * coupon.value) / 100);
    }
    return Math.min(subtotal, coupon.value);
  }, [coupon, subtotal]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      wishlist,
      coupon,
      isDrawerOpen,
      itemCount,
      subtotal,
      discountAmount,
      openDrawer,
      closeDrawer,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      toggleWishlist,
      applyCoupon,
    }),
    [
      items,
      wishlist,
      coupon,
      isDrawerOpen,
      itemCount,
      subtotal,
      discountAmount,
      openDrawer,
      closeDrawer,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      toggleWishlist,
      applyCoupon,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
