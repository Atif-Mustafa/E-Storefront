/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { ArrowLeft, Star, Heart, ShoppingBag, Zap, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { useStore } from "../store";

interface ProductDetailViewProps {
  productId: string | null;
  onTabChange: (tab: "home" | "products" | "detail" | "cart" | "checkout" | "success" | "account" | "admin") => void;
}

/**
 * ProductDetailView component displaying full variant configurations, lists, and direct checkout shortcuts.
 */
export const ProductDetailView: React.FC<ProductDetailViewProps> = ({ productId, onTabChange }) => {
  const { currentProduct, catalogLoading, loadProductById, addToCart, user, toggleWishlist } = useStore();
  const [selectedVariant, setSelectedVariant] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeImgZoom, setActiveImgZoom] = useState(false);

  useEffect(() => {
    if (productId) {
      loadProductById(productId);
    }
  }, [productId, loadProductById]);

  useEffect(() => {
    if (currentProduct) {
      setSelectedVariant(currentProduct.variants[0] || "");
      setQuantity(1);
    }
  }, [currentProduct]);

  if (catalogLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-36" id="detail-loading-panel">
        <div className="w-12 h-12 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-slate-500 font-sans mt-4">Retrieving detailed product configurations...</p>
      </div>
    );
  }

  if (!currentProduct) {
    return (
      <div className="text-center py-24 space-y-4" id="detail-not-found-panel">
        <h3 className="text-xl font-extrabold text-slate-800">Unable to locate item</h3>
        <p className="text-slate-400 text-sm">This catalog item is currently unavailable. Return to our homepage collections.</p>
        <button 
          onClick={() => onTabChange("products")}
          className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
          id="detail-missing-back-btn"
        >
          View Collection Catalog
        </button>
      </div>
    );
  }

  const isWishlined = user?.wishlist.includes(currentProduct.id);

  const handleAddToCart = () => {
    addToCart(currentProduct, quantity, selectedVariant);
    alert(`Successfully added ${quantity} "${currentProduct.name}" (${selectedVariant}) to your cart!`);
  };

  const handleBuyNow = () => {
    addToCart(currentProduct, quantity, selectedVariant);
    onTabChange("cart");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300" id="detail-page-container">
      
      {/* Return link */}
      <button 
        onClick={() => onTabChange("products")} 
        className="flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-slate-900 mb-8 transition-colors select-none cursor-pointer"
        id="detail-back-btn"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Return to Catalog listings</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12" id="detail-layout-split">
        
        {/* 1. PRODUCT PICTURE PACK */}
        <div className="space-y-4" id="detail-image-block">
          <div 
            onMouseEnter={() => setActiveImgZoom(true)}
            onMouseLeave={() => setActiveImgZoom(false)}
            className="aspect-square w-full rounded-3xl bg-slate-50 border border-slate-100 overflow-hidden relative cursor-zoom-in"
            id="detail-main-image-wrap"
          >
            <img 
              referrerPolicy="no-referrer"
              src={currentProduct.image} 
              alt={currentProduct.name} 
              className={`w-full h-full object-cover transition-transform duration-350 ${activeImgZoom ? "scale-106" : "scale-100"}`}
              id="detail-master-img"
            />

            {/* Out-of-Stock Badge */}
            {currentProduct.stock === 0 && (
              <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex items-center justify-center text-sm font-extrabold text-slate-800 tracking-widest font-mono">
                OUT OF INVENTORY STOCK
              </div>
            )}
          </div>
          <p className="text-[10px] text-slate-400 text-center font-semibold font-sans">
            Hover cursor over product area to preview magnifying textures
          </p>
        </div>

        {/* 2. CATALOG SPECIFICATION DETAILS PANEL */}
        <div className="flex flex-col justify-between" id="detail-content-block">
          <div>
            <span className="text-xs font-bold text-slate-400 font-mono tracking-widest uppercase">{currentProduct.category}</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight font-sans mt-2">{currentProduct.name}</h1>

            {/* Ratings and Reviews */}
            <div className="flex items-center space-x-4 mt-3" id="detail-rating-row">
              <div className="flex items-center space-x-1" id="detail-stars">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star 
                    key={s} 
                    className={`h-4.5 w-4.5 ${
                      s <= Math.round(currentProduct.rating) 
                        ? "fill-amber-400 text-amber-400" 
                        : "text-slate-200"
                    }`} 
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-slate-800">{currentProduct.rating} / 5.0 rating</span>
              <span className="text-sm text-slate-400">({currentProduct.reviewsCount} organic reviews)</span>
            </div>

            {/* Price indicators */}
            <div className="mt-6 py-4 border-y border-slate-100 flex items-baseline justify-between" id="detail-price-box">
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wide">Direct Retail Price</p>
                <p className="text-3xl font-extrabold text-slate-900 font-mono mt-1">${currentProduct.price.toFixed(2)}</p>
              </div>
              <div>
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold tracking-tight ${currentProduct.stock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`} id="detail-stock-flag">
                  {currentProduct.stock > 0 ? `In Stock (${currentProduct.stock} left)` : "Out of Stock"}
                </span>
              </div>
            </div>

            {/* Description write-up */}
            <div className="mt-6 space-y-2" id="detail-desc-block">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Product Design</h4>
              <p className="text-slate-600 text-sm leading-relaxed font-sans">{currentProduct.description}</p>
            </div>

            {/* Product Variant configurations selectors */}
            <div className="mt-8 space-y-3" id="detail-variants-widget">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Available Configurations</label>
              <div className="flex flex-wrap gap-2.5">
                {currentProduct.variants.map((v) => (
                  <button
                    key={v}
                    onClick={() => setSelectedVariant(v)}
                    className={`px-4.5 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                      selectedVariant === v 
                        ? "bg-slate-950 text-white border-slate-950 shadow-xs scale-[1.02]" 
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                    id={`v-opt-${v.replace(/\s+/g, '-').toLowerCase()}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector counters */}
            {currentProduct.stock > 0 && (
              <div className="mt-8 space-y-3" id="detail-qty-widget">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Order Quantity</label>
                <div className="flex items-center space-x-3 mt-1.5">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="w-10 h-10 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-extrabold disabled:bg-slate-50 disabled:text-slate-350 transition-colors cursor-pointer"
                    id="qty-decrement-btn"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-sm font-extrabold font-mono text-slate-800" id="qty-text">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(Math.min(currentProduct.stock, quantity + 1))}
                    disabled={quantity >= currentProduct.stock}
                    className="w-10 h-10 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-extrabold disabled:bg-slate-50 disabled:text-slate-350 transition-colors cursor-pointer"
                    id="qty-increment-btn"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Action trigger button groups */}
          <div className="mt-10 pt-6 border-t border-slate-100 space-y-4" id="detail-actions-panel">
            <div className="flex flex-col sm:flex-row gap-3">
              
              <button
                disabled={currentProduct.stock === 0}
                onClick={handleAddToCart}
                className="flex-1 px-6 py-4 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-150 disabled:text-slate-400 text-white font-extrabold text-sm rounded-xl tracking-tight transition-colors flex items-center justify-center space-x-2 shadow-md cursor-pointer"
                id="add-to-cart-widget-btn"
              >
                <ShoppingBag className="h-4.5 w-4.5 shrink-0" />
                <span>Add configuration to Cart</span>
              </button>

              <button
                disabled={currentProduct.stock === 0}
                onClick={handleBuyNow}
                className="px-6 py-4 bg-blue-10 text-slate-900 border border-slate-300 font-bold text-sm rounded-xl tracking-tight hover:bg-slate-55 flex items-center justify-center space-x-2 cursor-pointer transition-colors"
                id="buy-now-widget-btn"
              >
                <Zap className="h-4.5 w-4.5 text-slate-900 fill-slate-900" />
                <span>Express Bag</span>
              </button>

              {user && (
                <button
                  onClick={() => toggleWishlist(currentProduct.id)}
                  className="px-4.5 py-4 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl text-slate-700 hover:text-red-500 transition-colors cursor-pointer"
                  id="wishlist-detail-btn"
                >
                  <Heart className={`h-5 w-5 ${isWishlined ? "fill-red-500 text-red-500" : ""}`} />
                </button>
              )}

            </div>

            {/* Fast shipping highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 rounded-2xl p-4 mt-6 text-xs text-slate-500 font-sans" id="shipping-points">
              <div className="flex items-center space-x-2.5">
                <Truck className="h-4.5 w-4.5 text-slate-400" />
                <span className="font-semibold">Complimentary Standard Delivery</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <RotateCcw className="h-4.5 w-4.5 text-slate-400" />
                <span className="font-semibold">30-Day Complete Returns Policy</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <ShieldCheck className="h-4.5 w-4.5 text-slate-400" />
                <span className="font-semibold">Genuine Authenticity Verification</span>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Specifications tabular configurations */}
      {currentProduct.specifications && Object.keys(currentProduct.specifications).length > 0 && (
        <section className="mt-16 pt-12 border-t border-slate-100" id="specifications-panel">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight font-sans mb-6">Technical Specifications</h2>
          <div className="max-w-2xl bg-slate-50 rounded-3xl border border-slate-100 overflow-hidden" id="specs-table-container">
            <table className="w-full text-sm" id="specs-table">
              <tbody>
                {Object.entries(currentProduct.specifications || {}).map(([key, val], idx) => (
                  <tr key={key} className={idx % 2 === 0 ? "bg-slate-50" : "bg-white"} id={`spec-row-${idx}`}>
                    <td className="px-6 py-3.5 font-bold text-slate-400 font-mono uppercase text-[10px] tracking-wider w-1/3">{key}</td>
                    <td className="px-6 py-3.5 text-slate-700 font-medium font-sans">{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

    </div>
  );
};
