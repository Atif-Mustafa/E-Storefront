/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { useStore } from "./store";
import { Navbar } from "./components/Navbar";
import { HomeView } from "./components/HomeView";
import { ProductsView } from "./components/ProductsView";
import { ProductDetailView } from "./components/ProductDetailView";
import { CartView } from "./components/CartView";
import { CheckoutView } from "./components/CheckoutView";
import { OrderSuccessView } from "./components/OrderSuccessView";
import { AccountView } from "./components/AccountView";
import { AdminView } from "./components/AdminView";
import { Heart, Github, Calendar, CheckCircle } from "lucide-react";

/**
 * Main App Controller coordinating e-commerce page routing transitions.
 */
export default function App() {
  const { fetchCurrentUser } = useStore();
  const [currentTab, setCurrentTab] = useState<
    "home" | "products" | "detail" | "cart" | "checkout" | "success" | "account" | "admin"
  >("home");

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);

  useEffect(() => {
    // Check session on startup
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const handleTabChange = (tab: "home" | "products" | "detail" | "cart" | "checkout" | "success" | "account" | "admin") => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectProduct = (id: string | null) => {
    setSelectedProductId(id);
  };

  const handleSetSuccessOrderId = (id: string | null) => {
    setSuccessOrderId(id);
  };

  return (
    <div className="min-h-screen bg-slate-55 flex flex-col justify-between font-sans selection:bg-slate-900 selection:text-white" id="app-root">
      
      {/* 1. Header Navigation elements */}
      <Navbar onTabChange={handleTabChange} currentTab={currentTab} />

      {/* 2. Primary layout router controller panels */}
      <main className="flex-1 bg-white">
        {currentTab === "home" && (
          <HomeView onTabChange={handleTabChange} onSelectProduct={handleSelectProduct} />
        )}
        {currentTab === "products" && (
          <ProductsView onTabChange={handleTabChange} onSelectProduct={handleSelectProduct} />
        )}
        {currentTab === "detail" && (
          <ProductDetailView productId={selectedProductId} onTabChange={handleTabChange} />
        )}
        {currentTab === "cart" && (
          <CartView onTabChange={handleTabChange} />
        )}
        {currentTab === "checkout" && (
          <CheckoutView onTabChange={handleTabChange} onSetSuccessOrderId={handleSetSuccessOrderId} />
        )}
        {currentTab === "success" && (
          <OrderSuccessView orderId={successOrderId} onTabChange={handleTabChange} />
        )}
        {currentTab === "account" && (
          <AccountView onTabChange={handleTabChange} onSelectProduct={handleSelectProduct} />
        )}
        {currentTab === "admin" && (
          <AdminView />
        )}
      </main>

      {/* 3. Global layout footer systems */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800/60 font-sans" id="footer-elements">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800" id="footer-links-grid">
            
            <div className="space-y-4">
              <span className="text-white text-lg font-bold font-sans tracking-tight">E-Storefront</span>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                Curating the worlds leading desk essentials, premium leather, and unified custom audio components. Built to last a lifetime.
              </p>
            </div>

            <div className="space-y-3.5">
              <h4 className="text-white font-bold text-xs tracking-wider uppercase font-mono">Catalog Collection</h4>
              <ul className="space-y-2 text-xs">
                <li><button onClick={() => { useStore.setState({ categoryFilter: "Electronics" }); handleTabChange("products"); }} className="hover:text-white transition-colors cursor-pointer">Electronics Tech Desk</button></li>
                <li><button onClick={() => { useStore.setState({ categoryFilter: "Apparel & Accessories" }); handleTabChange("products"); }} className="hover:text-white transition-colors cursor-pointer">Leather Accessories</button></li>
                <li><button onClick={() => { useStore.setState({ categoryFilter: "Footwear" }); handleTabChange("products"); }} className="hover:text-white transition-colors cursor-pointer">Aero Footwear</button></li>
                <li><button onClick={() => { useStore.setState({ categoryFilter: "Home & Living" }); handleTabChange("products"); }} className="hover:text-white transition-colors cursor-pointer">Desks Aesthetics</button></li>
              </ul>
            </div>

            <div className="space-y-3.5">
              <h4 className="text-white font-bold text-xs tracking-wider uppercase font-mono">Support Services</h4>
              <ul className="space-y-2 text-xs">
                <li className="hover:text-white cursor-pointer select-none">Tracking Shipment Logistics</li>
                <li className="hover:text-white cursor-pointer select-none">30-Days Complete Returns</li>
                <li className="hover:text-white cursor-pointer select-none font-semibold">Genuine Guarantee Seals</li>
              </ul>
            </div>

            <div className="space-y-3.5">
              <h4 className="text-white font-bold text-xs tracking-wider uppercase font-mono">Simulators Console</h4>
              <p className="text-xs text-slate-500 font-sans">
                Full JWT session management integrated with express mockup schemas. Explore our admin page tab within the user log menu!
              </p>
            </div>

          </div>

          <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 font-sans gap-4" id="footer-bottom">
            <p className="flex items-center space-x-1">
              <span>Made with premium details by freelance engineering units</span>
            </p>
            <p className="font-mono">© 2026 E-Storefront Core. All rights reserved.</p>
          </div>
        </div>
      </footer>

    </div>
  );
}
