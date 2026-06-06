/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from "zustand";
import { User, Product, CartItem, Order, Address, AnalyticsData } from "./types";

interface AppState {
  // Auth state
  user: User | null;
  token: string | null;
  authError: string | null;
  authLoading: boolean;

  // Catalog State
  products: Product[];
  currentProduct: Product | null;
  catalogLoading: boolean;
  catalogError: string | null;
  searchFilter: string;
  categoryFilter: string;
  minPriceFilter: number;
  maxPriceFilter: number;
  sortBy: string;

  // Cart State
  cart: CartItem[];
  couponCode: string;
  couponDiscount: { code: string; type: "PERCENTAGE" | "FLAT"; value: number } | null;
  couponError: string | null;

  // Orders State
  orders: Order[];
  ordersLoading: boolean;
  ordersError: string | null;

  // Analytics State
  analytics: AnalyticsData | null;
  analyticsLoading: boolean;

  // Actions - Authentication
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  addAddress: (address: Omit<Address, "id">) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  fetchCurrentUser: () => Promise<void>;

  // Actions - Catalog
  setFilters: (filters: { query?: string; category?: string; minPrice?: number; maxPrice?: number; sort?: string }) => void;
  loadProducts: () => Promise<void>;
  loadProductById: (id: string) => Promise<void>;
  adminCreateProduct: (productData: any) => Promise<void>;
  adminUpdateProduct: (id: string, productData: any) => Promise<void>;
  adminDeleteProduct: (id: string) => Promise<void>;

  // Actions - Cart & Coupons
  addToCart: (product: Product, quantity: number, variant: string) => void;
  updateCartQuantity: (productId: string, variant: string, quantity: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  clearCart: () => void;

  // Actions - Orders & Payments
  createOrder: (paymentMethod: string, address: Address) => Promise<string | null>;
  loadOrders: () => Promise<void>;
  adminUpdateOrderStatus: (orderId: string, status: string, paymentStatus: string) => Promise<void>;

  // Actions - Analytics
  loadAnalytics: () => Promise<void>;
}

export const useStore = create<AppState>((set, get) => {
  // Initialize from localStorage
  const savedToken = localStorage.getItem("eshop_token");
  const savedUser = localStorage.getItem("eshop_user") ? JSON.parse(localStorage.getItem("eshop_user")!) : null;
  const savedCart = localStorage.getItem("eshop_cart") ? JSON.parse(localStorage.getItem("eshop_cart")!) : [];

  return {
    // Initial Values
    user: savedUser,
    token: savedToken,
    authError: null,
    authLoading: false,

    products: [],
    currentProduct: null,
    catalogLoading: false,
    catalogError: null,
    searchFilter: "",
    categoryFilter: "All",
    minPriceFilter: 0,
    maxPriceFilter: 2000,
    sortBy: "default",

    cart: savedCart,
    couponCode: "",
    couponDiscount: null,
    couponError: null,

    orders: [],
    ordersLoading: false,
    ordersError: null,

    analytics: null,
    analyticsLoading: false,

    // ACTIONS: AUTH
    login: async (email, password) => {
      set({ authLoading: true, authError: null });
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Login credentials authentication failed.");

        localStorage.setItem("eshop_token", data.token);
        localStorage.setItem("eshop_user", JSON.stringify(data.user));
        set({ user: data.user, token: data.token, authLoading: false });
        return true;
      } catch (err: any) {
        set({ authError: err.message, authLoading: false });
        return false;
      }
    },

    register: async (name, email, password) => {
      set({ authLoading: true, authError: null });
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to complete account registration.");

        localStorage.setItem("eshop_token", data.token);
        localStorage.setItem("eshop_user", JSON.stringify(data.user));
        set({ user: data.user, token: data.token, authLoading: false });
        return true;
      } catch (err: any) {
        set({ authError: err.message, authLoading: false });
        return false;
      }
    },

    logout: () => {
      localStorage.removeItem("eshop_token");
      localStorage.removeItem("eshop_user");
      set({ user: null, token: null, orders: [], analytics: null });
    },

    fetchCurrentUser: async () => {
      const { token } = get();
      if (!token) return;
      try {
        const res = await fetch("/api/auth/user", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const user = await res.json();
          set({ user });
          localStorage.setItem("eshop_user", JSON.stringify(user));
        } else {
          // Token is likely invalid
          get().logout();
        }
      } catch (e) {
        console.error("Token verification failed", e);
      }
    },

    addAddress: async (addressData) => {
      const { token, user } = get();
      if (!token || !user) return;
      try {
        const res = await fetch("/api/auth/addresses", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(addressData),
        });
        if (!res.ok) throw new Error("Could not add address.");
        const addresses = await res.json();
        set({ user: { ...user, addresses } });
        localStorage.setItem("eshop_user", JSON.stringify({ ...user, addresses }));
      } catch (err) {
        console.error(err);
      }
    },

    deleteAddress: async (id) => {
      const { token, user } = get();
      if (!token || !user) return;
      try {
        const res = await fetch(`/api/auth/addresses/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Could not remove postal address.");
        const addresses = await res.json();
        set({ user: { ...user, addresses } });
        localStorage.setItem("eshop_user", JSON.stringify({ ...user, addresses }));
      } catch (err) {
        console.error(err);
      }
    },

    toggleWishlist: async (productId) => {
      const { token, user } = get();
      if (!token || !user) return;
      try {
        const res = await fetch("/api/auth/wishlist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId }),
        });
        if (!res.ok) throw new Error("Could not update wishlist.");
        const wishlist = await res.json();
        set({ user: { ...user, wishlist } });
        localStorage.setItem("eshop_user", JSON.stringify({ ...user, wishlist }));
      } catch (err) {
        console.error(err);
      }
    },

    // ACTIONS: CATALOG
    setFilters: (filters) => {
      set((state) => ({
        searchFilter: filters.query !== undefined ? filters.query : state.searchFilter,
        categoryFilter: filters.category !== undefined ? filters.category : state.categoryFilter,
        minPriceFilter: filters.minPrice !== undefined ? filters.minPrice : state.minPriceFilter,
        maxPriceFilter: filters.maxPrice !== undefined ? filters.maxPrice : state.maxPriceFilter,
        sortBy: filters.sort !== undefined ? filters.sort : state.sortBy,
      }));
    },

    loadProducts: async () => {
      set({ catalogLoading: true, catalogError: null });
      const { searchFilter, categoryFilter, minPriceFilter, maxPriceFilter, sortBy } = get();
      try {
        const params = new URLSearchParams({
          query: searchFilter,
          category: categoryFilter,
          minPrice: minPriceFilter.toString(),
          maxPrice: maxPriceFilter.toString(),
          sort: sortBy,
        });
        const res = await fetch(`/api/products?${params}`);
        if (!res.ok) throw new Error("Could not fetch elements catalogue items.");
        const products = await res.json();
        set({ products, catalogLoading: false });
      } catch (err: any) {
        set({ catalogError: err.message, catalogLoading: false });
      }
    },

    loadProductById: async (id) => {
      set({ catalogLoading: true, catalogError: null });
      try {
        const res = await fetch(`/api/products/${id}`);
        if (!res.ok) throw new Error("Catalog item requested is unavailable.");
        const prod = await res.json();
        set({ currentProduct: prod, catalogLoading: false });
      } catch (err: any) {
        set({ catalogError: err.message, catalogLoading: false, currentProduct: null });
      }
    },

    adminCreateProduct: async (productData) => {
      const { token } = get();
      try {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(productData),
        });
        if (!res.ok) throw new Error("Failed to add new database catalog item.");
        await get().loadProducts();
      } catch (e) {
        console.error(e);
        throw e;
      }
    },

    adminUpdateProduct: async (id, productData) => {
      const { token } = get();
      try {
        const res = await fetch(`/api/admin/products/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(productData),
        });
        if (!res.ok) throw new Error("Failed to edit catalog database item.");
        await get().loadProducts();
      } catch (e) {
        console.error(e);
        throw e;
      }
    },

    adminDeleteProduct: async (id) => {
      const { token } = get();
      try {
        const res = await fetch(`/api/admin/products/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to remove catalog database item.");
        await get().loadProducts();
      } catch (e) {
        console.error(e);
        throw e;
      }
    },

    // ACTIONS: CART & COUPONS
    addToCart: (product, quantity, variant) => {
      set((state) => {
        const existingIdx = state.cart.findIndex(
          (item) => item.product.id === product.id && item.selectedVariant === variant
        );

        let updated;
        if (existingIdx > -1) {
          updated = [...state.cart];
          updated[existingIdx].quantity += quantity;
        } else {
          updated = [...state.cart, { product, quantity, selectedVariant: variant }];
        }

        localStorage.setItem("eshop_cart", JSON.stringify(updated));
        return { cart: updated };
      });
    },

    updateCartQuantity: (productId, variant, quantity) => {
      set((state) => {
        const updated = state.cart
          .map((item) => {
            if (item.product.id === productId && item.selectedVariant === variant) {
              return { ...item, quantity: Math.max(1, quantity) };
            }
            return item;
          })
          .filter((item) => item.quantity > 0);

        localStorage.setItem("eshop_cart", JSON.stringify(updated));
        return { cart: updated };
      });
    },

    removeFromCart: (productId, variant) => {
      set((state) => {
        const updated = state.cart.filter(
          (item) => !(item.product.id === productId && item.selectedVariant === variant)
        );
        localStorage.setItem("eshop_cart", JSON.stringify(updated));
        return { cart: updated };
      });
    },

    applyCoupon: async (code) => {
      set({ couponError: null });
      const cart = get().cart;
      const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, cartSubtotal: subtotal }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Promo coupon validation failed.");

        set({
          couponCode: code,
          couponDiscount: { code: data.code, type: data.type, value: data.value },
        });
        return true;
      } catch (err: any) {
        set({ couponError: err.message, couponDiscount: null });
        return false;
      }
    },

    removeCoupon: () => {
      set({ couponCode: "", couponDiscount: null, couponError: null });
    },

    clearCart: () => {
      localStorage.removeItem("eshop_cart");
      set({ cart: [], couponCode: "", couponDiscount: null });
    },

    // ACTIONS: ORDERS
    createOrder: async (paymentMethod, address) => {
      const { cart, token, couponDiscount } = get();
      if (cart.length === 0) return null;

      const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      let discount = 0;
      if (couponDiscount) {
        if (couponDiscount.type === "PERCENTAGE") {
          discount = subtotal * (couponDiscount.value / 100);
        } else {
          discount = couponDiscount.value;
        }
      }
      const shippingFee = subtotal > 150 ? 0 : 15;
      const total = Math.max(0, subtotal - discount + shippingFee);

      const payload = {
        items: cart.map(item => ({
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          variant: item.selectedVariant,
          image: item.product.image
        })),
        subtotal,
        discount,
        shippingFee,
        total,
        couponApplied: couponDiscount?.code || null,
        paymentMethod,
        shippingAddress: {
          name: address.name,
          street: address.street,
          city: address.city,
          state: address.state,
          zip: address.zip,
          country: address.country
        }
      };

      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Checkout error placing purchase details.");

        // Clean values on success
        get().clearCart();
        return data.orderId;
      } catch (err: any) {
        console.error(err);
        alert(err.message);
        return null;
      }
    },

    loadOrders: async () => {
      const { token } = get();
      if (!token) return;
      set({ ordersLoading: true, ordersError: null });
      try {
        const res = await fetch("/api/orders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error("Failed to load historical electronic invoice records.");
        set({ orders: data, ordersLoading: false });
      } catch (e: any) {
        set({ ordersError: e.message, ordersLoading: false });
      }
    },

    adminUpdateOrderStatus: async (orderId, status, paymentStatus) => {
      const { token } = get();
      try {
        const res = await fetch(`/api/admin/orders/${orderId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status, paymentStatus }),
        });
        if (!res.ok) throw new Error("Failed to modify order state metrics.");
        await get().loadOrders();
      } catch (e) {
        console.error(e);
      }
    },

    // ACTIONS: ANALYTICS
    loadAnalytics: async () => {
      const { token } = get();
      set({ analyticsLoading: true });
      try {
        const res = await fetch("/api/admin/analytics", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          set({ analytics: data, analyticsLoading: false });
        }
      } catch (e) {
        console.error(e);
        set({ analyticsLoading: false });
      }
    }
  };
});
