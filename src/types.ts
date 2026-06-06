/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  email: string;
  name: string;
  role: "CUSTOMER" | "ADMIN";
  addresses: Address[];
  wishlist: string[]; // array of product IDs
}

export interface Address {
  id: string;
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isDefault?: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  rating: number;
  reviewsCount: number;
  variants: string[];
  specifications?: Record<string, string>;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant: string;
}

export interface Coupon {
  code: string;
  type: "PERCENTAGE" | "FLAT";
  value: number;
  minSpend: number;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  variant: string;
  image: string;
}

export interface Order {
  orderId: string;
  userId: string;
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponApplied: string | null;
  status: "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentMethod: string;
  paymentStatus: "PAID" | "UNPAID" | "REFUNDED";
  shippingAddress: {
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
}

export interface AnalyticsData {
  summary: {
    totalSales: number;
    totalOrders: number;
    totalCustomers: number;
    outOfStockItems: number;
  };
  salesTrend: Array<{ date: string; revenue: number }>;
  categoryShare: Array<{ name: string; value: number }>;
}
