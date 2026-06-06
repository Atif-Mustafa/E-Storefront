/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { SlidersHorizontal, ArrowUpDown, ChevronRight, Ban, Star, Heart } from "lucide-react";
import { useStore } from "../store";

interface ProductsViewProps {
  onTabChange: (tab: "home" | "products" | "detail" | "cart" | "checkout" | "success" | "account" | "admin") => void;
  onSelectProduct: (id: string | null) => void;
}

const CATEGORY_NAMES = ["All", "Electronics", "Apparel & Accessories", "Footwear", "Home & Living"];

/**
 * ProductsView component that displays sorting widgets and sidebar filter metrics.
 */
export const ProductsView: React.FC<ProductsViewProps> = ({ onTabChange, onSelectProduct }) => {
  const {
    products,
    catalogLoading,
    catalogError,
    loadProducts,
    setFilters,
    searchFilter,
    categoryFilter,
    minPriceFilter,
    maxPriceFilter,
    sortBy,
    addToCart,
    user,
    toggleWishlist
  } = useStore();

  const [localMin, setLocalMin] = useState(minPriceFilter);
  const [localMax, setLocalMax] = useState(maxPriceFilter);

  useEffect(() => {
    loadProducts();
  }, [categoryFilter, minPriceFilter, maxPriceFilter, sortBy, loadProducts]);

  const handlePriceApply = () => {
    setFilters({ minPrice: localMin, maxPrice: localMax });
  };

  const handleClearAll = () => {
    setFilters({ query: "", category: "All", minPrice: 0, maxPrice: 2000, sort: "default" });
    setLocalMin(0);
    setLocalMax(2000);
    setTimeout(() => loadProducts(), 100);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-350" id="products-page-container">
      
      {/* Search Filter Header Text */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-slate-100 gap-4 mb-8" id="products-header">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-sans">E-Storefront Catalog</h1>
          <p className="text-slate-400 text-sm mt-1">
            {products.length} {products.length === 1 ? "Product Matches" : "Products Match"} your filters
          </p>
        </div>

        {/* Clear Filters indicator */}
        {(searchFilter || categoryFilter !== "All" || minPriceFilter > 0 || maxPriceFilter < 2000) && (
          <button 
            onClick={handleClearAll}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
            id="clear-all-header-btn"
          >
            Clear Active Filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8" id="catalog-grid-split">
        
        {/* SIDEBAR FILTER SETTINGS */}
        <div className="space-y-8" id="filter-sidebar">
          
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100" id="filter-box">
            <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm mb-6 pb-3 border-b border-slate-200">
              <SlidersHorizontal className="h-4 w-4" />
              <span className="font-sans uppercase tracking-wider text-xs">Filter Controls</span>
            </div>

            {/* Category selection listing */}
            <div className="space-y-4 mb-8" id="widget-categories">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Catalog Category</label>
              <div className="flex flex-col space-y-2 mt-2">
                {CATEGORY_NAMES.map((name) => (
                  <button
                    key={name}
                    onClick={() => setFilters({ category: name })}
                    className={`text-left text-sm py-1.5 px-3 rounded-lg font-medium transition-all flex items-center justify-between group ${
                      categoryFilter === name 
                        ? "bg-slate-950 text-white shadow-xs" 
                        : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                    }`}
                    id={`filter-cat-option-${name.replace(/\s+/g, '-').toLowerCase()}`}
                  >
                    <span>{name}</span>
                    <ChevronRight className={`h-3 w-3 ${categoryFilter === name ? "text-white" : "text-slate-400/80 group-hover:translate-x-0.5 transition-transform"}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* Pricing Filter boundaries slider elements */}
            <div className="space-y-4 mb-4" id="widget-pricing">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Cost Boundaries</label>
              
              <div className="space-y-4 mt-3" id="pricing-values-box">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold font-sans">Max Price Limit: ${localMax}</label>
                  <input 
                    type="range"
                    min="10"
                    max="2000"
                    step="10"
                    value={localMax}
                    onChange={(e) => setLocalMax(parseInt(e.target.value))}
                    className="w-full accent-slate-950 mt-1 cursor-pointer"
                    id="max-price-range"
                  />
                </div>
                <div className="flex justify-between gap-3 text-xs">
                  <div className="flex-1">
                    <span className="text-[9px] text-slate-400 block font-semibold font-sans">MIN ($)</span>
                    <input 
                      type="number"
                      value={localMin}
                      onChange={(e) => setLocalMin(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded-md font-mono text-xs text-slate-700"
                    />
                  </div>
                  <div className="flex-1">
                    <span className="text-[9px] text-slate-400 block font-semibold font-sans">MAX ($)</span>
                    <input 
                      type="number"
                      value={localMax}
                      onChange={(e) => setLocalMax(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded-md font-mono text-xs text-slate-700"
                    />
                  </div>
                </div>

                <button 
                  onClick={handlePriceApply}
                  className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer mt-2"
                  id="apply-price-btn"
                >
                  Apply Filter
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* CATALOG RESULTS CARDS GRID */}
        <div className="lg:col-span-3 space-y-6" id="catalog-grid-results">
          
          {/* Sorting panel controls */}
          <div className="flex justify-between items-center bg-slate-55/40 p-3 rounded-xl border border-slate-100" id="sort-control-bar">
            <div className="text-xs font-semibold text-slate-500 font-sans">
              Found {products.length} matching item(s)
            </div>
            
            <div className="flex items-center space-x-2">
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setFilters({ sort: e.target.value })}
                className="bg-transparent border-0 text-xs font-semibold text-slate-700 hover:text-slate-950 focus:outline-hidden cursor-pointer"
                id="sorting-dropdown"
              >
                <option value="default">Default Catalog Sorting</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Customer Ratings</option>
              </select>
            </div>
          </div>

          {/* Loading, Error states and empty collection fallbacks */}
          {catalogLoading ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-4" id="catalogue-loading-state">
              <div className="w-12 h-12 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm font-semibold text-slate-500 font-sans">Refreshing catalogue collection modules...</p>
            </div>
          ) : catalogError ? (
            <div className="text-center py-20 text-red-500 bg-red-50 rounded-2xl p-6" id="catalogue-error-state">
              <h3 className="font-extrabold text-lg">Failed to Synchronize Elements</h3>
              <p className="text-sm mt-1">{catalogError}</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24 bg-slate-50 rounded-3xl border border-dashed border-slate-200" id="catalogue-empty-state">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-slate-400 mx-auto shadow-xs mb-4">
                <Ban className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 font-sans">No matching items in collection</h3>
              <p className="text-slate-400 text-sm mt-1 max-w-sm mx-auto font-sans leading-relaxed">
                Adjust your price filters or select a different category to see available inventory options.
              </p>
              <button 
                onClick={handleClearAll}
                className="mt-6 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                id="empty-clear-btn"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="products-cards-grid">
              {products.map((p) => {
                const isWishlined = user?.wishlist.includes(p.id);

                return (
                  <div 
                    key={p.id}
                    className="group bg-white border border-slate-100 rounded-2xl p-3 hover:shadow-lg hover:border-slate-200/60 transition-all flex flex-col h-full"
                    id={`grid-prod-${p.id}`}
                  >
                    
                    {/* Catalog Image Box */}
                    <div className="aspect-square w-full rounded-xl bg-slate-50 overflow-hidden relative mb-4">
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

                      {/* Stock Exhaustion Pillar */}
                      {p.stock === 0 && (
                        <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex items-center justify-center text-xs font-extrabold text-slate-700 font-mono tracking-widest" id="out-of-stock-overlay">
                          SOLD OUT
                        </div>
                      )}

                      {/* Top ratings pill */}
                      {p.rating >= 4.7 && (
                        <div className="absolute top-2 left-2 bg-slate-950 shadow-xs px-2 py-0.5 rounded-md flex items-center space-x-1" id="top-rating-badge">
                          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                          <span className="text-[9px] font-extrabold text-white leading-none font-mono">TOP RATED</span>
                        </div>
                      )}

                      {/* Quick Wishlist interactions */}
                      {user && (
                        <button 
                          onClick={() => toggleWishlist(p.id)}
                          className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/95 backdrop-blur-xs shadow-xs text-slate-600 hover:text-red-500 hover:scale-105 active:scale-95 transition-all"
                          id={`wl-grid-btn-${p.id}`}
                        >
                          <Heart className={`h-4 w-4 stroke-[2.5] ${isWishlined ? "fill-red-500 text-red-500" : ""}`} />
                        </button>
                      )}
                    </div>

                    {/* Catalog Content Details */}
                    <div className="flex-1 flex flex-col justify-between" id="prod-details">
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 tracking-wider uppercase font-mono">{p.category}</span>
                        <h3 
                          onClick={() => {
                            onSelectProduct(p.id);
                            onTabChange("detail");
                          }}
                          className="font-bold text-slate-900 mt-0.5 text-sm hover:text-slate-700 cursor-pointer line-clamp-1 font-sans"
                        >
                          {p.name}
                        </h3>
                        <p className="text-[11px] text-slate-400 font-semibold flex items-center space-x-1 mt-1 font-sans">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          <span className="text-slate-700 font-bold">{p.rating}</span>
                          <span>({p.reviewsCount} verified reviews)</span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-50" id="grid-price-block">
                        <div>
                          <p className="text-[14px] font-extrabold text-slate-900 font-mono">${p.price.toFixed(2)}</p>
                          <span className="text-[9px] text-slate-400/80 font-semibold font-mono">STOCK: {p.stock} left</span>
                        </div>

                        <button
                          disabled={p.stock === 0}
                          onClick={() => {
                            addToCart(p, 1, p.variants[0]);
                            alert(`"${p.name}" added to cart successfully.`);
                          }}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-[11px] tracking-tight rounded-lg transition-colors cursor-pointer"
                          id={`grid-atc-btn-${p.id}`}
                        >
                          {p.stock === 0 ? "Out" : "Add"}
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
