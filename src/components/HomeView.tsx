/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { ArrowRight, Star, Heart, Flame, Shield, ArrowUpRight } from "lucide-react";
import { useStore } from "../store";

interface HomeViewProps {
  onTabChange: (tab: "home" | "products" | "detail" | "cart" | "checkout" | "success" | "account" | "admin") => void;
  onSelectProduct: (id: string | null) => void;
}

const CATEGORIES = [
  { name: "Electronics", image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&q=80&w=300", count: "12 Items" },
  { name: "Apparel & Accessories", image: "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&q=80&w=300", count: "8 Items" },
  { name: "Footwear", image: "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&q=80&w=300", count: "15 Items" },
  { name: "Home & Living", image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=300", count: "24 Items" }
];

/**
 * Welcoming homepage components layout structures
 */
export const HomeView: React.FC<HomeViewProps> = ({ onTabChange, onSelectProduct }) => {
  const { products, loadProducts, setFilters, addToCart, user, toggleWishlist } = useStore();

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const featured = products.slice(0, 3); // top 3 products as featured

  const handleCategoryClick = (categoryName: string) => {
    setFilters({ category: categoryName, query: "" });
    loadProducts();
    onTabChange("products");
  };

  return (
    <div className="space-y-16 pb-16 animate-in fade-in duration-300" id="home-view-container">
      
      {/* 1. HERO BRAND BANNER DISPLAY */}
      <section className="relative overflow-hidden bg-slate-900 text-white rounded-3xl mt-6 mx-4 sm:mx-8 px-6 py-16 sm:px-12 sm:py-24 shadow-md" id="home-hero-banner">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-300 via-indigo-900 to-slate-950 pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-slate-800/40 border border-slate-700/50 rounded-full px-3 py-1 mb-6" id="hero-badge">
            <Flame className="h-4 w-4 text-orange-400 fill-orange-400" />
            <span className="text-xs font-semibold text-slate-200">The June Catalog Released</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-sans tracking-tight leading-none mb-6">
            Handcrafted <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-200 via-white to-slate-300 underline decoration-slate-400 decoration-wavy">Essentials</span> for the Modern Life.
          </h1>

          <p className="text-base sm:text-lg text-slate-300 mb-8 max-w-lg leading-relaxed font-sans">
            Minimalist desk aesthetics, premium leather goods, and custom audio components engineered to heighten daily workflows.
          </p>

          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => {
                setFilters({ category: "All", query: "" });
                loadProducts();
                onTabChange("products");
              }}
              className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-950 font-bold text-sm tracking-tight transition-all flex items-center space-x-2 shadow-xl cursor-pointer"
              id="hero-shop-all-btn"
            >
              <span>Explore Collection</span>
              <ArrowRight className="h-4 w-4 stroke-[2]" />
            </button>
            
            <button 
              onClick={() => handleCategoryClick("Electronics")}
              className="px-6 py-3.5 rounded-2xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm transition-all cursor-pointer"
              id="hero-tech-btn"
            >
              See Electronics
            </button>
          </div>
        </div>

        {/* Floating Decorative Object */}
        <div className="absolute right-0 bottom-0 top-0 w-1/3 hidden lg:flex items-center justify-center opacity-30 select-none pointer-events-none">
          <div className="w-64 h-64 rounded-full border-4 border-dashed border-slate-700 animate-spin [animation-duration:120s]"></div>
        </div>
      </section>

      {/* 2. CATEGORY COMPONENT WRAPS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="home-categories-grid">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold font-sans tracking-tight text-slate-900">Curated Categories</h2>
            <p className="text-sm text-slate-400 mt-1">Shop by deliberate product collections</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {CATEGORIES.map((category) => (
            <div 
              key={category.name}
              onClick={() => handleCategoryClick(category.name)}
              className="group cursor-pointer bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center hover:bg-white hover:shadow-lg hover:-translate-y-1 transition-all"
              id={`cat-card-${category.name.replace(/\s+/g, '-').toLowerCase()}`}
            >
              <div className="aspect-square rounded-xl bg-slate-100 overflow-hidden mb-4 relative" id="cat-card-image-wrap">
                <img 
                  referrerPolicy="no-referrer"
                  src={category.image} 
                  alt={category.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <h3 className="font-bold text-slate-800 text-sm group-hover:text-slate-950 font-sans">{category.name}</h3>
              <p className="text-[11px] text-slate-400 font-medium font-mono mt-0.5">{category.count}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS COLLECTION GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="home-featured-products">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 font-sans">Featured Originals</h2>
            <p className="text-sm text-slate-400 mt-1">Signature styles, absolute longevity</p>
          </div>
          <button 
            onClick={() => {
              setFilters({ category: "All", query: "" });
              loadProducts();
              onTabChange("products");
            }}
            className="group text-sm font-semibold text-slate-900 hover:text-slate-700 transition-colors flex items-center space-x-1"
            id="home-view-all-featured-btn"
          >
            <span>View Catalog</span>
            <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featured.map((p) => {
            const isWishlined = user?.wishlist.includes(p.id);

            return (
              <div 
                key={p.id} 
                className="group relative bg-white border border-slate-100 rounded-3xl p-4 hover:shadow-xl hover:border-slate-200/50 transition-all flex flex-col h-full"
                id={`featured-prod-${p.id}`}
              >
                
                {/* Image Wrap */}
                <div className="aspect-square w-full rounded-2xl bg-neutral-50 overflow-hidden relative mb-5" id="prod-img-box">
                  <img 
                    referrerPolicy="no-referrer"
                    src={p.image} 
                    alt={p.name} 
                    onClick={() => {
                      onSelectProduct(p.id);
                      onTabChange("detail");
                    }}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform cursor-pointer"
                  />
                  
                  {/* Rating Badge */}
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs shadow-xs px-2.5 py-1 rounded-lg flex items-center space-x-1" id="rating-pill">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-bold text-slate-800 leading-none">{p.rating}</span>
                  </div>

                  {/* Wishlist Link */}
                  {user && (
                    <button 
                      onClick={() => toggleWishlist(p.id)}
                      className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/95 backdrop-blur-xs shadow-xs text-slate-600 hover:text-red-500 hover:scale-105 active:scale-95 transition-all"
                      id={`wl-trigger-${p.id}`}
                    >
                      <Heart className={`h-4.5 w-4.5 stroke-[2] ${isWishlined ? "fill-red-500 text-red-500" : ""}`} />
                    </button>
                  )}
                </div>

                {/* Info Text */}
                <div className="flex-1 flex flex-col justify-between" id="prod-info-box">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">{p.category}</span>
                    <h3 
                      onClick={() => {
                        onSelectProduct(p.id);
                        onTabChange("detail");
                      }}
                      className="font-bold text-lg text-slate-900 mt-1 cursor-pointer hover:text-slate-700 transition-colors line-clamp-1 font-sans"
                    >
                      {p.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed h-[36px] font-sans">
                      {p.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-50" id="card-price-action">
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold font-sans uppercase">Total Cost</p>
                      <p className="text-xl font-extrabold text-slate-900 font-mono">${p.price.toFixed(2)}</p>
                    </div>

                    <button 
                      onClick={() => {
                        addToCart(p, 1, p.variants[0]);
                        alert(`Successfully added a "${p.name}" (${p.variants[0]}) to your cart!`);
                      }}
                      className="px-4.5 py-2.5 bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs tracking-tight rounded-xl transition-colors cursor-pointer"
                      id={`feat-atc-${p.id}`}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </section>

      {/* 4. BRAND CORE TRUST PILLARS */}
      <section className="bg-slate-50 border-y border-slate-100 py-12" id="trust-pillars">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-white rounded-xl border border-slate-200/50 shadow-xs text-slate-900">
                <Shield className="h-6 w-6 stroke-[1.5]" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm font-sans">Secure Checkout Protocols</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">Integrated with Stripe secure element gateways and checksum transactions.</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-white rounded-xl border border-slate-200/50 shadow-xs text-slate-900">
                <Flame className="h-6 w-6 stroke-[1.5]" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm font-sans">Rapid Courier Shipments</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">Daily package dispatch. Courier tracing updates directly via email ledger notifications.</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-white rounded-xl border border-slate-200/50 shadow-xs text-slate-900">
                <Star className="h-6 w-6 stroke-[1.5]" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm font-sans">Unconditional Guarantee</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">Full returns window. Customer care center handles operations instantly.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
