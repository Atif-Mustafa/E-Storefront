/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Search, ShoppingBag, User, LogOut, LayoutDashboard, Heart, History, MapPin } from "lucide-react";
import { useStore } from "../store";

interface NavbarProps {
  onTabChange: (tab: "home" | "products" | "detail" | "cart" | "checkout" | "success" | "account" | "admin") => void;
  currentTab: string;
}

/**
 * Navbar component providing unified shopping portal navigation header.
 */
export const Navbar: React.FC<NavbarProps> = ({ onTabChange, currentTab }) => {
  const { user, cart, logout, setFilters, loadProducts } = useStore();
  const [searchVal, setSearchVal] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);

  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters({ query: searchVal });
    loadProducts();
    onTabChange("products");
  };

  const handleCategorySelect = (category: string) => {
    setFilters({ category, query: "" });
    setSearchVal("");
    loadProducts();
    onTabChange("products");
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-xs" id="nav-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo Brand Accent */}
          <div 
            onClick={() => {
              setFilters({ query: "", category: "All" });
              loadProducts();
              onTabChange("home");
            }} 
            className="flex items-center space-x-2 cursor-pointer select-none" id="nav-logo"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white font-serif font-black text-lg">E</div>
            <span className="text-xl font-bold tracking-tight text-slate-900 font-sans">E-Storefront</span>
          </div>

          {/* Combined Custom Search Filter Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-8" id="nav-search-form">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Find electronic essentials, custom wear..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-slate-400 focus:bg-white transition-all font-sans text-slate-800"
                id="search-input-field"
              />
              <Search className="absolute left-3.5 top-2.5 h-4.5 w-4.5 text-slate-400" />
            </div>
          </form>

          {/* Right actions list */}
          <div className="flex items-center space-x-6">
            
            {/* Catalog tab link */}
            <button 
              onClick={() => {
                setFilters({ query: "", category: "All" });
                loadProducts();
                onTabChange("products");
              }}
              className={`text-sm font-medium hover:text-slate-900 transition-colors ${currentTab === "products" ? "text-slate-900" : "text-slate-500"}`}
              id="nav-catalogue-btn"
            >
              Shop Catalog
            </button>

            {/* Shopping Cart Trigger */}
            <button 
              onClick={() => onTabChange("cart")}
              className="relative p-1.5 text-slate-600 hover:text-slate-950 transition-colors"
              id="nav-cart-btn"
            >
              <ShoppingBag className="h-6 w-6 stroke-[2]" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white tracking-tighter" id="cart-item-badge">
                  {cartItemsCount}
                </span>
              )}
            </button>

            {/* User Session controller context */}
            <div className="relative">
              {user ? (
                <div>
                  <button 
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-1.5 text-slate-600 hover:text-slate-950 p-1 cursor-pointer"
                    id="nav-user-dropdown-btn"
                  >
                    <User className="h-5.5 w-5.5 stroke-[2]" />
                    <span className="text-xs font-semibold max-w-[80px] truncate hidden sm:inline-block text-slate-700">{user.name.split(" ")[0]}</span>
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2.5 w-56 bg-white rounded-xl border border-slate-100 shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200" id="user-menu-dropdown">
                      
                      <div className="px-4 py-2 border-b border-gray-50 mb-1" id="dropdown-header">
                        <p className="text-xs text-slate-400 font-sans">Signed in as</p>
                        <p className="text-sm font-semibold truncate text-slate-800">{user.email}</p>
                        <span className="inline-block mt-1 text-[9px] uppercase font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-sm">
                          {user.role}
                        </span>
                      </div>

                      <button 
                        onClick={() => {
                          setShowUserMenu(false);
                          onTabChange("account");
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center space-x-2 transition-colors"
                        id="dropdown-orders-link"
                      >
                        <History className="h-4 w-4 text-slate-400" />
                        <span>Order Ledger & Wishlist</span>
                      </button>

                      {user.role === "ADMIN" && (
                        <button 
                          onClick={() => {
                            setShowUserMenu(false);
                            onTabChange("admin");
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center space-x-2 transition-colors font-medium text-slate-900 border-t border-slate-50"
                          id="dropdown-dashboard-link"
                        >
                          <LayoutDashboard className="h-4 w-4 text-slate-500" />
                          <span>Admin Console</span>
                        </button>
                      )}

                      <button 
                        onClick={() => {
                          setShowUserMenu(false);
                          logout();
                          onTabChange("home");
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2 transition-colors border-t border-slate-50"
                        id="dropdown-logout-btn"
                      >
                        <LogOut className="h-4 w-4 text-red-400" />
                        <span>Sign Out</span>
                      </button>

                    </div>
                  )}
                </div>
              ) : (
                <button 
                  onClick={() => onTabChange("account")}
                  className="flex items-center space-x-1 px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors shadow-xs"
                  id="nav-signin-btn"
                >
                  <User className="h-4 w-4" />
                  <span>Sign In</span>
                </button>
              )}
            </div>

          </div>
        </div>
      </div>
    </header>
  );
};
