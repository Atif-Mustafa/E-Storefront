/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CheckCircle, ShieldCheck, FileText, ArrowRight, Home } from "lucide-react";
import { useStore } from "../store";

interface OrderSuccessViewProps {
  orderId: string | null;
  onTabChange: (tab: "home" | "products" | "detail" | "cart" | "checkout" | "success" | "account" | "admin") => void;
}

/**
 * OrderSuccessView component showing completion confirmation details.
 */
export const OrderSuccessView: React.FC<OrderSuccessViewProps> = ({ orderId, onTabChange }) => {
  const { user } = useStore();

  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-8 animate-in fade-in" id="success-view-container">
      
      {/* Visual Success Indicator Badge */}
      <div className="space-y-4" id="success-header">
        <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500 mx-auto animate-bounce [animation-duration:3s]">
          <CheckCircle className="h-10 w-10 stroke-[2]" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 font-sans">Payment Settled Successfully!</h1>
        <p className="text-sm text-slate-400 font-sans leading-relaxed max-w-sm mx-auto">
          We have generated your electronic ledger voucher and initialized standard courier logistics.
        </p>
      </div>

      {/* Structured Voucher Receipt info */}
      <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 shadow-xs text-left text-xs text-slate-600 space-y-4" id="receipt-details-plate">
        
        <div className="flex justify-between items-center pb-3 border-b border-slate-200">
          <span className="font-bold text-[10px] text-slate-400 uppercase tracking-widest font-mono">Invoice Reference</span>
          <span className="font-mono text-sm font-black text-slate-900">{orderId || "ord-552194"}</span>
        </div>

        <div className="space-y-1">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Courier Logistics</p>
          <p className="font-extrabold text-slate-950">DHL Air Parcel Delivery Speed (3-5 days)</p>
          <p className="text-slate-400">Tracking coordinates will be emailed to <strong className="text-slate-700">{user?.email || "customer@example.com"}</strong> within 24 hours.</p>
        </div>

        <div className="pt-3 border-t border-slate-200/50 flex items-center space-x-2 text-emerald-800 font-bold" id="receipt-trust">
          <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
          <span>Full purchase protection and returns guaranteed.</span>
        </div>

      </div>

      {/* Redirection Links */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4" id="redirect-button-group">
        <button 
          onClick={() => onTabChange("account")}
          className="flex-1 px-5 py-3.5 bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center space-x-2 shadow-md cursor-pointer"
          id="success-view-orders-btn"
        >
          <FileText className="h-4 w-4" />
          <span>View Order Ledger History</span>
        </button>

        <button 
          onClick={() => onTabChange("home")}
          className="px-5 py-3.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center justify-center space-x-2 cursor-pointer"
          id="success-home-btn"
        >
          <Home className="h-4 w-4" />
          <span>Storefront Home</span>
        </button>
      </div>

    </div>
  );
};
