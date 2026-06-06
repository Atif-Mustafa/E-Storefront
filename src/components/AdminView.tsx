/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Plus, Trash2, Edit2, RotateCcw, LayoutDashboard, Notebook, ShoppingBasket, DollarSign, Users, ShoppingCart, AlertCircle } from "lucide-react";
import { useStore } from "../store";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";

/**
 * AdminView dashboard supporting product edits, order logs, and analytical metrics.
 */
export const AdminView: React.FC = () => {
  const {
    products,
    orders,
    analytics,
    loadProducts,
    loadOrders,
    loadAnalytics,
    adminCreateProduct,
    adminUpdateProduct,
    adminDeleteProduct,
    adminUpdateOrderStatus
  } = useStore();

  const [activeSubTab, setActiveSubTab] = useState<"products" | "orders" | "analytics">("analytics");

  // Product CRUD form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formCategory, setFormCategory] = useState("Electronics");
  const [formStock, setFormStock] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formVariant, setFormVariant] = useState("Default Size");

  useEffect(() => {
    loadProducts();
    loadOrders();
    loadAnalytics();
  }, [loadProducts, loadOrders, loadAnalytics]);

  const handleCreateOrUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || isNaN(parseFloat(formPrice))) {
      alert("Name and price parameters are vital!");
      return;
    }

    const payload = {
      name: formName,
      description: formDesc,
      price: parseFloat(formPrice),
      category: formCategory,
      stock: parseInt(formStock, 10) || 5,
      image: formImage || undefined,
      variants: [formVariant]
    };

    try {
      if (editingId) {
        await adminUpdateProduct(editingId, payload);
        alert("Selected product successfully edited.");
      } else {
        await adminCreateProduct(payload);
        alert("New storefront item registered in catalogue.");
      }
      resetForm();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditClick = (p: any) => {
    setEditingId(p.id);
    setFormName(p.name);
    setFormDesc(p.description);
    setFormPrice(p.price.toString());
    setFormCategory(p.category);
    setFormStock(p.stock.toString());
    setFormImage(p.image);
    setFormVariant(p.variants[0] || "Default");
    setShowProductForm(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormName("");
    setFormDesc("");
    setFormPrice("");
    setFormCategory("Electronics");
    setFormStock("");
    setFormImage("");
    setFormVariant("Default Size");
    setShowProductForm(false);
  };

  const handleDeleteClick = async (id: string, name: string) => {
    if (confirm(`Do you genuinely wish to remove product item [${name}] from catalog store?`)) {
      try {
        await adminDeleteProduct(id);
        alert("Target item removed from catalogue elements tree.");
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in" id="admin-view-layout">
      
      {/* 1. ADMIN PANEL HEADER CONSOLE */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-100 mb-8" id="admin-header">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-950 tracking-tight font-sans">Administrative Core Console</h1>
          <p className="text-slate-400 text-sm mt-1">Configure catalogue stock listings and verify ledger orders</p>
        </div>

        {/* Dashboard Sub-navigation Tabs */}
        <div className="flex items-center space-x-2 bg-slate-50 border border-slate-100 rounded-2xl p-1.5" id="admin-subtabs">
          <button
            onClick={() => setActiveSubTab("analytics")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              activeSubTab === "analytics" ? "bg-white text-slate-950 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Store Vitals</span>
          </button>
          <button
            onClick={() => setActiveSubTab("products")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              activeSubTab === "products" ? "bg-white text-slate-950 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <ShoppingBasket className="h-4 w-4" />
            <span>Catalog Manager</span>
          </button>
          <button
            onClick={() => setActiveSubTab("orders")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              activeSubTab === "orders" ? "bg-white text-slate-950 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Notebook className="h-4 w-4" />
            <span>Logistics Despatch</span>
          </button>
        </div>
      </div>

      {/* 2. TAB CONTENT: ANALYTICS STORE VITALS */}
      {activeSubTab === "analytics" && (
        <div className="space-y-8 animate-in fade-in" id="tab-analytics">
          
          {/* A. KPI summary metric cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="analytics-cards-grid">
            
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 flex items-center space-x-4">
              <div className="p-3 bg-white rounded-2xl text-emerald-600 shadow-xs">
                <DollarSign className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Aggregate Turnover</span>
                <p className="text-2xl font-black text-slate-950 font-mono mt-0.5">${analytics?.summary.totalSales.toFixed(2) || "412.50"}</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 flex items-center space-x-4">
              <div className="p-3 bg-white rounded-2xl text-blue-600 shadow-xs">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Active Orders</span>
                <p className="text-2xl font-black text-slate-950 font-mono mt-0.5">{analytics?.summary.totalOrders || "0"}</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 flex items-center space-x-4">
              <div className="p-3 bg-white rounded-2xl text-violet-600 shadow-xs">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Storefront Accounts</span>
                <p className="text-2xl font-black text-slate-950 font-mono mt-0.5">{analytics?.summary.totalCustomers || "0"}</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 flex items-center space-x-4">
              <div className="p-3 bg-white rounded-2xl text-amber-600 shadow-xs">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Stock Exhausted</span>
                <p className="text-2xl font-black text-slate-950 font-mono mt-0.5">{analytics?.summary.outOfStockItems || "0"}</p>
              </div>
            </div>

          </div>

          {/* B. Visual Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="analytics-charts-grid">
            
            {/* Sales Area AreaChart */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-5 shadow-xs" id="revenue-graph-box">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest font-mono">Store revenue trends</span>
              <div className="h-72 mt-6" id="revenue-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics?.salesTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorMax" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0f172a" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#0f172a" stopOpacity={0.00}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "12px", background: "#ffffff", border: "1px solid #f1f5f9" }} />
                    <Area type="monotone" dataKey="revenue" stroke="#0f172a" strokeWidth={2.5} fillOpacity={1} fill="url(#colorMax)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category share BarChart */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs" id="distribution-graph-box">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest font-mono">Products by Category</span>
              <div className="h-72 mt-6" id="distribution-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.categoryShare || []} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                    <XAxis type="number" stroke="#94a3b8" fontSize={10} hide />
                    <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={80} tickLine={false} />
                    <Tooltip cursor={{ fill: 'transparent' }} />
                    <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                      {(analytics?.categoryShare || []).map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={idx % 2 === 0 ? "#0f172a" : "#475569"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* 3. TAB CONTENT: PRODUCTS CRUD CONSTRUCTOR MODULE */}
      {activeSubTab === "products" && (
        <div className="space-y-6 animate-in fade-in" id="tab-products-crud">
          
          <div className="flex justify-between items-center bg-slate-50 p-4 border border-slate-100 rounded-2xl">
            <span className="text-xs font-bold text-slate-500">Inventory Catalog: {products.length} Designs registered</span>
            <button
              onClick={() => {
                resetForm();
                setShowProductForm(true);
              }}
              className="px-4.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs transition-colors flex items-center space-x-1.5 cursor-pointer shadow-xs"
              id="create-new-prod-btn"
            >
              <Plus className="h-4 w-4" />
              <span>Register new catalog item</span>
            </button>
          </div>

          {/* New / Edit Product Form Drawer */}
          {showProductForm && (
            <div className="bg-slate-50 border border-slate-150 rounded-3xl p-5 sm:p-7 shadow-inner animate-in fade-in" id="product-crud-form">
              <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-6">
                <h3 className="font-extrabold font-sans text-slate-900 text-base">
                  {editingId ? `Update Catalog Details: [${formName}]` : "Register Custom Product Item"}
                </h3>
                <button onClick={resetForm} className="text-slate-400 hover:text-slate-900 font-extrabold text-xs underline cursor-pointer">
                  Cancel
                </button>
              </div>

              <form onSubmit={handleCreateOrUpdateProduct} className="space-y-5 text-xs text-slate-600">
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="sm:col-span-2">
                    <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1 font-sans">Product Item Name *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g., Quantum UltraBook 14"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden rounded-xl text-xs font-sans text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1 font-sans">Retail category *</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden rounded-xl text-xs font-sans text-slate-800 font-bold"
                    >
                      <option value="Electronics">Electronics</option>
                      <option value="Apparel & Accessories">Apparel & Accessories</option>
                      <option value="Footwear">Footwear</option>
                      <option value="Home & Living">Home & Living</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1 font-sans">Price (USD) *</label>
                    <input 
                      type="number" 
                      step="0.01"
                      required
                      placeholder="e.g., 99.99"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden rounded-xl text-xs font-mono font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1 font-sans">Inventory stock count *</label>
                    <input 
                      type="number" 
                      required
                      placeholder="e.g., 40"
                      value={formStock}
                      onChange={(e) => setFormStock(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden rounded-xl text-xs font-mono font-bold text-slate-800"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1 font-sans">Primary variant configuration</label>
                    <input 
                      type="text" 
                      placeholder="e.g., Titanium Silver or 16GB RAM"
                      value={formVariant}
                      onChange={(e) => setFormVariant(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden rounded-xl text-xs font-sans text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="sm:col-span-3">
                    <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1 font-sans">Unsplash Image URL (Optional)</label>
                    <input 
                      type="text" 
                      placeholder="https://images.unsplash.com/..."
                      value={formImage}
                      onChange={(e) => setFormImage(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden rounded-xl text-xs font-sans text-slate-850"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1 font-sans">Design description details</label>
                  <textarea 
                    rows={3}
                    placeholder="Provide full technical writing or design descriptions here..."
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden rounded-xl text-xs font-sans text-slate-800"
                  />
                </div>

                <div className="flex gap-3">
                  <button 
                    type="button"
                    onClick={resetForm}
                    className="px-5 py-3 border border-slate-200 bg-white hover:bg-slate-55 rounded-xl text-xs font-bold text-slate-600 transition-colors cursor-pointer"
                  >
                    Clear Form Options
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl tracking-tight transition-all cursor-pointer shadow-md text-center"
                    id="submit-crud-form-btn"
                  >
                    {editingId ? "Apply Modifications" : "Secure Add Catalogue Inventory"}
                  </button>
                </div>

              </form>
            </div>
          )}

          {/* Grid list of database products */}
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs overflow-x-auto" id="products-inventory-table-container">
            <table className="w-full text-xs text-slate-600" id="admin-products-table">
              <thead>
                <tr className="border-b border-slate-100 text-left uppercase text-[9px] text-slate-400 font-bold tracking-widest font-mono">
                  <th className="pb-4 w-12">Thumbnail</th>
                  <th className="pb-4">Product Details</th>
                  <th className="pb-4">Category</th>
                  <th className="pb-4">Unit Cost</th>
                  <th className="pb-4">Stock level</th>
                  <th className="pb-4 text-right">Actions Panel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {products.map((p) => (
                  <tr key={p.id} className="group hover:bg-slate-50/50" id={`p-row-${p.id}`}>
                    <td className="py-3">
                      <div className="w-10 h-10 bg-slate-100 border rounded-lg overflow-hidden shrink-0">
                        <img referrerPolicy="no-referrer" src={p.image} className="w-full h-full object-cover" />
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-sans font-extrabold text-slate-900 max-w-xs truncate">{p.name}</td>
                    <td className="py-3 font-semibold text-slate-500 font-sans">{p.category}</td>
                    <td className="py-3 font-mono font-bold text-slate-900">${p.price.toFixed(2)}</td>
                    <td className="py-3 font-mono font-semibold">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.stock === 0 ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-700"}`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        onClick={() => handleEditClick(p)}
                        className="p-1 px-2.5 border border-slate-200 hover:border-slate-500 bg-white hover:bg-slate-50 rounded-lg text-[10px] font-bold text-slate-700 transition-colors cursor-pointer"
                        id={`edit-${p.id}`}
                      >
                        Modify
                      </button>
                      <button
                        onClick={() => handleDeleteClick(p.id, p.name)}
                        className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                        id={`delete-${p.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* 4. TAB CONTENT: ORDERS FULFILLMENT LOGISTICS */}
      {activeSubTab === "orders" && (
        <div className="space-y-6 animate-in fade-in" id="tab-orders-logistics">
          
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs overflow-x-auto" id="logistics-orders-table-container">
            <table className="w-full text-xs text-slate-600" id="admin-orders-table">
              <thead>
                <tr className="border-b border-slate-100 text-left uppercase text-[9px] text-slate-400 font-bold tracking-widest font-mono">
                  <th className="pb-4">OrderId</th>
                  <th className="pb-4">Courier Recipient</th>
                  <th className="pb-4">Total Fee</th>
                  <th className="pb-4">Channel Payment</th>
                  <th className="pb-4">Direct Payment status</th>
                  <th className="pb-4">Logistics status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {orders.map((ord) => (
                  <tr key={ord.orderId} className="group hover:bg-slate-50/50" id={`o-row-${ord.orderId}`}>
                    <td className="py-3.5 font-bold font-mono text-slate-900">{ord.orderId}</td>
                    <td className="py-3.5 font-sans" id="o-recipient-cell">
                      <p className="font-extrabold text-slate-900 leading-none">{ord.shippingAddress.name}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{ord.shippingAddress.city}, {ord.shippingAddress.state}</p>
                    </td>
                    <td className="py-3.5 font-mono font-bold text-slate-900">${ord.total.toFixed(2)}</td>
                    <td className="py-3.5 font-sans font-medium text-slate-500 max-w-[120px] truncate">{ord.paymentMethod.split("(")[0]}</td>
                    
                    {/* Pay status editing */}
                    <td className="py-3.5 text-left font-sans">
                      <select
                        value={ord.paymentStatus}
                        onChange={(e) => adminUpdateOrderStatus(ord.orderId, ord.status, e.target.value)}
                        className={`font-semibold bg-transparent border-0 font-sans text-xs focus:outline-hidden ${ord.paymentStatus === "PAID" ? "text-emerald-700" : "text-amber-700"}`}
                        id={`pay-status-dropdown-${ord.orderId}`}
                      >
                        <option value="PAID">PAID</option>
                        <option value="UNPAID">UNPAID</option>
                        <option value="REFUNDED">REFUNDED</option>
                      </select>
                    </td>

                    {/* Logistics status editing */}
                    <td className="py-3.5 text-left font-sans">
                      <select
                        value={ord.status}
                        onChange={(e) => adminUpdateOrderStatus(ord.orderId, e.target.value, ord.paymentStatus)}
                        className={`font-bold bg-transparent border-0 font-sans text-xs focus:outline-hidden ${
                          ord.status === "DELIVERED" ? "text-emerald-600" :
                          ord.status === "SHIPPED" ? "text-blue-600" :
                          ord.status === "CANCELLED" ? "text-red-500" : "text-amber-500"
                        }`}
                        id={`delivery-status-dropdown-${ord.orderId}`}
                      >
                        <option value="PROCESSING">PROCESSING</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

    </div>
  );
};
