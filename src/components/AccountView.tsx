/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, LogIn, Mail, Lock, FileText, Heart, MapPin, Plus, Trash2, Calendar, ClipboardList } from "lucide-react";
import { useStore } from "../store";

interface AccountViewProps {
  onTabChange: (tab: "home" | "products" | "detail" | "cart" | "checkout" | "success" | "account" | "admin") => void;
  onSelectProduct: (id: string | null) => void;
}

/**
 * AccountView component supporting registration, login, and profile summary dashboards.
 */
export const AccountView: React.FC<AccountViewProps> = ({ onTabChange, onSelectProduct }) => {
  const {
    user,
    authLoading,
    authError,
    login,
    register,
    logout,
    orders,
    loadOrders,
    deleteAddress,
    addAddress,
    products,
    loadProducts
  } = useStore();

  const [isRegister, setIsRegister] = useState(false);
  
  // Auth Form Fields
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  // New Address Form Fields
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addName, setAddName] = useState("");
  const [addStreet, setAddStreet] = useState("");
  const [addCity, setAddCity] = useState("");
  const [addState, setAddState] = useState("");
  const [addZip, setAddZip] = useState("");
  const [addCountry, setAddCountry] = useState("USA");

  // Expanded Order row ID
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadOrders();
      loadProducts();
    }
  }, [user, loadOrders, loadProducts]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let success = false;
    if (isRegister) {
      if (!name || !email || !password) return;
      success = await register(name, email, password);
    } else {
      if (!email || !password) return;
      success = await login(email, password);
    }
    if (success) {
      setEmail("");
      setName("");
      setPassword("");
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName || !addStreet || !addCity || !addZip) return;
    await addAddress({
      name: addName,
      street: addStreet,
      city: addCity,
      state: addState,
      zip: addZip,
      country: addCountry
    });
    setAddName("");
    setAddStreet("");
    setAddCity("");
    setAddState("");
    setAddZip("");
    setShowAddressForm(false);
    alert("New address profile registered successfully!");
  };

  // Find wishlist products from catalogue elements state
  const wishlistProducts = products.filter(p => user?.wishlist.includes(p.id));

  // IF NOT LOGGED IN, RENDER AUTH FORM WIDGETS
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 animate-in fade-in" id="auth-panel-container">
        <div className="bg-white border border-slate-105 rounded-3xl p-6 sm:p-8 shadow-md" id="auth-box">
          
          {/* Header branding */}
          <div className="text-center pb-6 mb-6 border-b border-slate-100" id="auth-header">
            <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-serif text-xl font-bold mx-auto mb-3">E</div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight font-sans">
              {isRegister ? "Join E-Storefront" : "Welcome Back"}
            </h2>
            <p className="text-slate-400 text-xs mt-1 font-sans">
              {isRegister ? "Create your verified profile to shop our catalogs" : "Log in with custom profile credentials to review orders"}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleAuthSubmit} className="space-y-4" id="auth-form">
            
            {isRegister && (
              <div>
                <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1 font-sans">Your Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Joe Customer"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-500 rounded-xl text-xs font-sans text-slate-800 focus:outline-hidden transition-all"
                  />
                  <User className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-400" />
                </div>
              </div>
            )}

            <div>
              <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1 font-sans">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="customer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-500 rounded-xl text-xs font-sans text-slate-800 focus:outline-hidden transition-all"
                />
                <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1 font-sans">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-500 rounded-xl text-xs font-sans text-slate-800 focus:outline-hidden transition-all"
                />
                <Lock className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-400" />
              </div>
            </div>

            {authError && (
              <p className="text-red-500 text-xs font-bold font-sans mt-2" id="auth-error-block">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full mt-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs tracking-tight shadow-md flex items-center justify-center space-x-2 cursor-pointer transition-all disabled:bg-slate-200"
              id="auth-submit-btn"
            >
              {authLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>{isRegister ? "Register New Account" : "Sign In Securely"}</span>
                </>
              )}
            </button>

          </form>

          {/* Quick tips */}
          {!isRegister && (
            <div className="mt-4 p-3 bg-slate-50 rounded-xl text-[10px] text-slate-500 leading-normal font-sans" id="auth-shortcuts">
              <p className="font-extrabold text-slate-800 block mb-0.5">Quick Demo Logins:</p>
              <p>• CUSTOMER: <strong className="text-slate-600">customer@example.com</strong> / password123</p>
              <p>• ADMIN: <strong className="text-slate-600">admin@example.com</strong> / adminpassword</p>
            </div>
          )}

          {/* Switch link */}
          <div className="mt-6 text-center text-xs" id="auth-switch-plate">
            <button 
              onClick={() => {
                setIsRegister(!isRegister);
                useStore.setState({ authError: null });
              }}
              className="text-slate-500 hover:text-slate-900 font-semibold underline underline-offset-4 cursor-pointer"
            >
              {isRegister ? "Already registered? Login instead" : "Required a shopping profile? Create one here"}
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in" id="account-portal-layout">
      
      {/* 1. DASHBOARD HEADER PROFILE INFRA */}
      <section className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10 shadow-sm" id="profile-banner">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center font-bold text-xl uppercase font-serif text-white">
            {user.name[0]}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-2xl font-black font-sans tracking-tight leading-none">{user.name}</h2>
              <span className="text-[10px] uppercase font-mono font-bold bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-slate-300">
                {user.role}
              </span>
            </div>
            <p className="text-slate-400 text-xs mt-1.5 font-sans">Primary contact: <strong className="text-slate-200">{user.email}</strong></p>
          </div>
        </div>

        <button 
          onClick={() => {
            logout();
            onTabChange("home");
          }}
          className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs tracking-tight transition-colors shadow-xs cursor-pointer"
          id="profile-signout-btn"
        >
          Sign Out Profile
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* LEFT COLUMN: ORDERS LEDGER LIST */}
        <div className="lg:col-span-2 space-y-6" id="account-orders-column">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs" id="ledger-box">
            
            <h3 className="text-lg font-bold text-slate-900 tracking-tight flex items-center space-x-2 mb-6 pb-3 border-b border-slate-100">
              <ClipboardList className="h-5 w-5 text-slate-500" />
              <span>Purchase Orders Ledger</span>
            </h3>

            {orders.length === 0 ? (
              <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200" id="ledger-empty">
                <FileText className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <h4 className="font-bold text-slate-800 text-sm">No Purchases Logged</h4>
                <p className="text-slate-400 text-xs mt-1 max-w-xs mx-auto mb-4">Complete a checkout transaction process to log primary ledger items here.</p>
                <button 
                  onClick={() => onTabChange("products")}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] tracking-tight rounded-lg shadow-xs transition-colors"
                >
                  Explore Catalog
                </button>
              </div>
            ) : (
              <div className="space-y-4" id="orders-list">
                {orders.map((ord) => {
                  const isExpanded = expandedOrderId === ord.orderId;

                  return (
                    <div 
                      key={ord.orderId}
                      className="border border-slate-100 rounded-2xl overflow-hidden shadow-xs hover:border-slate-200 transition-all font-sans"
                      id={`order-log-panel-${ord.orderId}`}
                    >
                      {/* Summary row */}
                      <div 
                        onClick={() => setExpandedOrderId(isExpanded ? null : ord.orderId)}
                        className="bg-slate-50/50 p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 cursor-pointer hover:bg-slate-50 transition-colors select-none"
                      >
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 text-xs">
                          <div>
                            <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider font-mono">Invoice reference</span>
                            <span className="font-bold text-slate-900 mt-0.5 block font-mono">{ord.orderId}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider font-mono">Purchase Date</span>
                            <span className="font-semibold text-slate-700 mt-0.5 block flex items-center space-x-1">
                              <Calendar className="h-3 w-3 text-slate-400" />
                              <span>{new Date(ord.createdAt).toLocaleDateString()}</span>
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider font-mono">Settlement Amount</span>
                            <span className="font-bold text-slate-900 mt-0.5 block font-mono">${ord.total.toFixed(2)}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider font-mono">Logistics State</span>
                            <span className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[9px] font-extrabold ${
                              ord.status === "DELIVERED" ? "bg-emerald-50 text-emerald-700" :
                              ord.status === "SHIPPED" ? "bg-blue-50 text-blue-700" :
                              ord.status === "CANCELLED" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"
                            }`}>
                              {ord.status}
                            </span>
                          </div>
                        </div>
                        
                        <button className="text-[10px] font-extrabold text-slate-500 underline shrink-0">
                          {isExpanded ? "Collapse" : "Review Details"}
                        </button>
                      </div>

                      {/* Expanded View */}
                      {isExpanded && (
                        <div className="p-4 border-t border-slate-100 bg-white space-y-4 text-xs" id="order-expanded-details">
                          
                          {/* Products List */}
                          <div className="space-y-2.5 pb-3 border-b border-slate-100" id="expanded-items">
                            <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-widest font-mono">Included Deliveries</span>
                            {ord.items.map((it) => (
                              <div key={it.id} className="flex items-center space-x-3 text-xs">
                                <div className="w-10 h-10 bg-slate-50 border rounded overflow-hidden shrink-0">
                                  <img referrerPolicy="no-referrer" src={it.image} className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-extrabold text-slate-950 truncate">{it.name}</p>
                                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-tight font-mono">Variant Config: {it.variant} • QTY: {it.quantity}</p>
                                </div>
                                <div className="text-right font-semibold font-mono text-slate-800">
                                  ${(it.price * it.quantity).toFixed(2)}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Postal parameters and payment route */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1" id="expanded-meta">
                            <div>
                              <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-widest font-mono mb-1">Shipping coordinates</span>
                              <p className="font-bold text-slate-900 leading-tight">{ord.shippingAddress.name}</p>
                              <p className="mt-1 text-slate-500">{ord.shippingAddress.street}</p>
                              <p className="text-slate-500">{ord.shippingAddress.city}, {ord.shippingAddress.state} {ord.shippingAddress.zip}</p>
                              <p className="font-bold text-slate-700 mt-1">{ord.shippingAddress.country}</p>
                            </div>
                            <div className="space-y-3">
                              <div>
                                <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-widest font-mono mb-1">Direct Settlement Channel</span>
                                <p className="font-bold text-slate-800 uppercase">{ord.paymentMethod}</p>
                              </div>
                              <div>
                                <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-widest font-mono mb-1">Settlement status</span>
                                <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-extrabold ${ord.paymentStatus === "PAID" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                                  {ord.paymentStatus}
                                </span>
                              </div>
                            </div>
                          </div>

                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        </div>

        {/* RIGHT COLUMN: WISHLIST & ADDRESSES CONTROLS */}
        <div className="space-y-6" id="wishlist-addresses-column">
          
          {/* A. PERSONAL SAVED WISHLIST ELEMENTS */}
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs" id="wishlist-block">
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2 mb-4 pb-2 border-b border-slate-100">
              <Heart className="h-4.5 w-4.5 text-red-500 fill-red-500" />
              <span>Wishlisted Aesthetics</span>
            </h3>

            {wishlistProducts.length === 0 ? (
              <p className="text-[11px] text-slate-400 leading-normal text-center py-6 font-sans">
                No designs bookmarked. Tag items with heart metrics while shopping to organize elements here.
              </p>
            ) : (
              <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1" id="wishlist-inner-list">
                {wishlistProducts.map((p) => (
                  <div key={p.id} className="flex items-center space-x-3 text-xs" id={`wl-item-${p.id}`}>
                    <div className="w-10 h-10 bg-slate-50 border rounded-lg overflow-hidden shrink-0">
                      <img referrerPolicy="no-referrer" src={p.image} className="w-full h-full object-cover" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p 
                        onClick={() => {
                          onSelectProduct(p.id);
                          onTabChange("detail");
                        }}
                        className="font-extrabold text-slate-950 truncate hover:text-slate-700 cursor-pointer"
                      >
                        {p.name}
                      </p>
                      <p className="font-mono text-slate-800 font-bold mt-0.5">${p.price.toFixed(2)}</p>
                    </div>

                    <button 
                      onClick={() => useStore.getState().toggleWishlist(p.id)}
                      className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                      title="Clear bookmarks"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* B. PROFILE ADDRESSES COMPONENT GRID */}
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs" id="addresses-block">
            
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-1.5">
                <MapPin className="h-4.5 w-4.5 text-slate-500" />
                <span>Primary Addresses</span>
              </h3>
              
              <button 
                onClick={() => setShowAddressForm(!showAddressForm)}
                className="text-[10px] font-extrabold text-slate-900 hover:text-slate-650 flex items-center space-x-1 cursor-pointer"
                id="add-address-trigger"
              >
                <Plus className="h-3 w-3 shrink-0" />
                <span>Add Custom</span>
              </button>
            </div>

            {/* Address Form */}
            {showAddressForm && (
              <form onSubmit={handleCreateAddress} className="space-y-3 bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-4 text-xs shadow-inner" id="address-add-form">
                <span className="text-[9px] text-slate-400 font-black block uppercase tracking-wider font-mono">Register Postal Address</span>
                
                <input 
                  type="text" 
                  required
                  placeholder="Recipient Name (e.g. John Storey)"
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-hidden text-xs text-slate-800"
                />

                <input 
                  type="text" 
                  required
                  placeholder="Street Address Details"
                  value={addStreet}
                  onChange={(e) => setAddStreet(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-hidden text-xs text-slate-800"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="text" 
                    required
                    placeholder="City"
                    value={addCity}
                    onChange={(e) => setAddCity(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-hidden text-xs text-slate-800"
                  />
                  <input 
                    type="text" 
                    placeholder="State"
                    value={addState}
                    onChange={(e) => setAddState(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-hidden text-xs text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="text" 
                    required
                    placeholder="ZIP Code"
                    value={addZip}
                    onChange={(e) => setAddZip(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-hidden text-xs text-slate-800"
                  />
                  <input 
                    type="text" 
                    placeholder="Country"
                    value={addCountry}
                    onChange={(e) => setAddCountry(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-hidden text-xs text-slate-800 font-bold"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] rounded-xl transition-colors cursor-pointer"
                  id="add-address-submit"
                >
                  Confirm Registration
                </button>
              </form>
            )}

            {user.addresses.length === 0 ? (
              <p className="text-[11px] text-slate-400 leading-normal text-center py-4 font-sans">
                No delivery coordinates stored. Click "Add Custom" to register shipping coordinates.
              </p>
            ) : (
              <div className="space-y-3" id="addresses-list-block">
                {user.addresses.map((addr) => (
                  <div key={addr.id} className="p-3 border border-slate-100 rounded-2xl bg-slate-55/50 relative text-[11px] text-slate-600" id={`addr-p-${addr.id}`}>
                    <p className="font-extrabold text-xs text-slate-900 leading-none mb-1">{addr.name}</p>
                    <p>{addr.street}</p>
                    <p>{addr.city}, {addr.state} {addr.zip}</p>
                    <p className="font-semibold text-slate-800">{addr.country}</p>
                    
                    <button 
                      onClick={() => deleteAddress(addr.id)}
                      className="absolute top-2.5 right-2.5 text-slate-400 hover:text-red-500 cursor-pointer"
                      title="Clear address profile"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
