/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Trash2, ShoppingCart, ArrowLeft, ArrowRight, Tag, HelpCircle } from "lucide-react";
import { useStore } from "../store";

interface CartViewProps {
  onTabChange: (tab: "home" | "products" | "detail" | "cart" | "checkout" | "success" | "account" | "admin") => void;
}

/**
 * CartView component containing cart quantity handlers and coupon validation elements.
 */
export const CartView: React.FC<CartViewProps> = ({ onTabChange }) => {
  const { cart, updateCartQuantity, removeFromCart, applyCoupon, couponDiscount, couponError, removeCoupon, user } = useStore();
  const [promoInput, setPromoInput] = useState("");

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  
  let discount = 0;
  if (couponDiscount) {
    if (couponDiscount.type === "PERCENTAGE") {
      discount = subtotal * (couponDiscount.value / 100);
    } else {
      discount = couponDiscount.value;
    }
  }

  const shippingFee = subtotal > 150 || subtotal === 0 ? 0 : 15.00;
  const total = Math.max(0, subtotal - discount + shippingFee);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const success = await applyCoupon(promoInput.trim());
    if (success) {
      setPromoInput("");
      alert("Promo code applied successfully!");
    }
  };

  const handleProceedToCheckout = () => {
    if (!user) {
      alert("You must sign in to save details and complete the checkout process!");
      onTabChange("account");
      return;
    }
    onTabChange("checkout");
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-5 animate-in fade-in" id="cart-empty-panel">
        <div className="w-20 h-20 rounded-full bg-slate-50 border border-slate-100 shadow-xs flex items-center justify-center mx-auto text-slate-400">
          <ShoppingCart className="h-9 w-9 stroke-[1.5]" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 font-sans">Your Shopping Cart is Empty</h2>
        <p className="text-slate-400 text-sm max-w-sm mx-auto font-sans leading-relaxed">
          It looks like you haven't configured any items. Return to our general catalog list to browse modern essential designs.
        </p>
        <button 
          onClick={() => onTabChange("products")}
          className="mt-6 px-6 py-3 bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm tracking-tight rounded-xl transition-all cursor-pointer shadow-md inline-flex items-center space-x-2"
          id="cart-empty-shop-btn"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Launch Catalog Shop</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300" id="cart-page-container">
      
      <h1 className="text-3xl font-extrabold text-slate-950 tracking-tight font-sans mb-8" id="cart-title">Your Cart Inventory</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10" id="cart-split-layout">
        
        {/* LEFT COMPONENT COLUMN: ITEM LISTS */}
        <div className="lg:col-span-2 space-y-6" id="cart-items-column">
          {cart.map((item) => (
            <div 
              key={`${item.product.id}-${item.selectedVariant}`}
              className="group bg-white border border-slate-100 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6 hover:shadow-md transition-all relative"
              id={`cart-item-${item.product.id}-${item.selectedVariant.replace(/\s+/g, '-').toLowerCase()}`}
            >
              
              {/* Product Thumbnail image */}
              <div className="aspect-square w-24 sm:w-28 rounded-2xl bg-slate-50 border border-slate-200/50 overflow-hidden shrink-0">
                <img 
                  referrerPolicy="no-referrer"
                  src={item.product.image} 
                  alt={item.product.name} 
                  onClick={() => onTabChange("products")}
                  className="w-full h-full object-cover cursor-pointer"
                />
              </div>

              {/* Product meta text details */}
              <div className="flex-1 min-w-0" id="cart-item-info">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 font-mono tracking-wider uppercase">{item.product.category}</span>
                    <h3 className="font-bold text-slate-900 text-base leading-snug tracking-tight mt-0.5 line-clamp-1">{item.product.name}</h3>
                    <p className="text-xs text-slate-500 font-semibold font-sans mt-1">Config: <span className="text-slate-800 font-black">{item.selectedVariant}</span></p>
                  </div>
                  
                  {/* Delete individual line item */}
                  <button 
                    onClick={() => removeFromCart(item.product.id, item.selectedVariant)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-55 cursor-pointer transition-all shrink-0"
                    title="Remove item"
                    id={`remove-item-${item.product.id}`}
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-4 border-t border-slate-50" id="cart-item-actions">
                  
                  {/* Quantity adjustment selectors */}
                  <div className="flex items-center space-x-2" id="cart-quantity-selector">
                    <button 
                      onClick={() => updateCartQuantity(item.product.id, item.selectedVariant, item.quantity - 1)}
                      className="w-8 h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-bold text-xs flex items-center justify-center cursor-pointer transition-colors"
                      id="qty-minus"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-xs font-black font-mono text-slate-800" id="qty-val">{item.quantity}</span>
                    <button 
                      onClick={() => updateCartQuantity(item.product.id, item.selectedVariant, item.quantity + 1)}
                      className="w-8 h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-bold text-xs flex items-center justify-center cursor-pointer transition-colors"
                      id="qty-plus"
                    >
                      +
                    </button>
                  </div>

                  {/* Calculated summary */}
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold uppercase leading-none font-sans block mb-1">Cost Total</span>
                    <span className="text-[15px] font-extrabold text-slate-900 font-mono">${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>

                </div>

              </div>

            </div>
          ))}
        </div>

        {/* RIGHT COLUMN COMPONENT: PRICING BREAKDOWN */}
        <div className="space-y-6" id="cart-pricing-column">
          
          {/* Summary pricing receipt container */}
          <div className="bg-slate-50 rounded-3xl border border-slate-100 p-6 shadow-xs" id="cart-summary-box">
            <h3 className="text-lg font-bold text-slate-900 font-sans tracking-tight mb-5 pb-3 border-b border-slate-200">Payment Breakdown</h3>

            <div className="space-y-4" id="pricing-matrix">
              <div className="flex justify-between text-sm text-slate-600 font-medium">
                <span>Items Subtotal</span>
                <span className="font-mono text-slate-800 font-semibold">${subtotal.toFixed(2)}</span>
              </div>

              {couponDiscount && (
                <div className="flex justify-between text-sm text-green-600 font-bold">
                  <span>Coupon Deduction ({couponDiscount.code})</span>
                  <span className="font-mono">-${discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-sm text-slate-600 font-medium pb-4 border-b border-slate-200">
                <span>Courier standard postal shipping</span>
                {shippingFee === 0 ? (
                  <span className="text-emerald-600 font-black uppercase text-xs">COMPLIMENTARY</span>
                ) : (
                  <span className="font-mono text-slate-800 font-semibold">${shippingFee.toFixed(2)}</span>
                )}
              </div>

              <div className="flex justify-between items-baseline pt-2">
                <span className="text-base font-bold text-slate-900">Total Premium</span>
                <span className="text-2xl font-black text-slate-900 font-mono">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Simulated Checkout trigger panel element */}
            <button 
              onClick={handleProceedToCheckout}
              className="w-full mt-6 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm tracking-tight shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer"
              id="proceed-checkout-btn"
            >
              <span>Validate & Process SECURE PAY</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </button>

            {/* Courier policy parameters */}
            {subtotal < 150 && (
              <p className="text-[10px] text-slate-400 text-center font-medium mt-3 leading-relaxed font-sans">
                Spend another <strong className="text-slate-950 font-bold">${(150 - subtotal).toFixed(2)}</strong> to trigger <strong>COMPLIMENTARY DHL courier shipment</strong> tier metrics!
              </p>
            )}
          </div>

          {/* COUPON REDEMTION PORTAL COMPONENT */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs" id="cart-promo-box">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono mb-3">Redeem Promotional Coupon</h4>
            
            {couponDiscount ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5" id="active-coupon-badge">
                <div className="flex items-center space-x-2 text-emerald-800 text-xs font-bold font-sans">
                  <Tag className="h-4 w-4" />
                  <span>Promo Code applied: {couponDiscount.code} ({couponDiscount.type === "PERCENTAGE" ? `${couponDiscount.value}%` : `$${couponDiscount.value}`} OFF)</span>
                </div>
                <button 
                  onClick={removeCoupon}
                  className="text-xs font-semibold text-emerald-800 underline hover:text-emerald-950 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="flex gap-2" id="coupon-entry-form">
                <input 
                  type="text"
                  placeholder="e.g., WELCOME, SAVE10, FLAT50"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 uppercase focus:outline-hidden focus:border-slate-400 focus:bg-white transition-all tracking-wider"
                  id="promo-input-box"
                />
                <button 
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shrink-0"
                  id="promo-apply-submit-btn"
                >
                  Verify Code
                </button>
              </form>
            )}

            {couponError && (
              <p className="text-red-500 font-semibold text-[10px] mt-2 font-sans" id="coupon-error-banner">{couponError}</p>
            )}

            {/* Helpful cheat info */}
            <div className="mt-4 pt-3.5 border-t border-slate-50 text-[10px] text-slate-400 flex items-start space-x-1.5" id="coupon-cheat">
              <HelpCircle className="h-4 w-4 text-slate-350 shrink-0 mt-0.5" />
              <p className="leading-normal">
                Want to test? Use code <strong className="text-slate-500">WELCOME</strong> for 15% off, <strong className="text-slate-500">SAVE10</strong> (10% off purchases &gt; $100), or <strong className="text-slate-500">FLAT50</strong> ($50 off &gt; $250).
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
