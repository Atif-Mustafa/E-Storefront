/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CreditCard, Truck, Check, ChevronRight, MapPin, User, ShieldCheck, HelpCircle, Landmark } from "lucide-react";
import { useStore } from "../store";
import { Address } from "../types";

interface CheckoutViewProps {
  onTabChange: (tab: "home" | "products" | "detail" | "cart" | "checkout" | "success" | "account" | "admin") => void;
  onSetSuccessOrderId: (id: string | null) => void;
}

/**
 * CheckoutView component that coordinates address parameters and payment configurations.
 */
export const CheckoutView: React.FC<CheckoutViewProps> = ({ onTabChange, onSetSuccessOrderId }) => {
  const { cart, user, addAddress, couponDiscount, createOrder } = useStore();
  
  // Step tracker: 1 = Shipping, 2 = Payment, 3 = Confirm review
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form states - Address input
  const [useDefaultAddress, setUseDefaultAddress] = useState(true);
  const [shippingAddress, setShippingAddress] = useState<Address>({
    id: "temp",
    name: user?.name || "Joe Customer",
    street: "123 Market Street",
    city: "San Francisco",
    state: "CA",
    zip: "94103",
    country: "USA",
    isDefault: true
  });

  // Custom address trigger states
  const [customName, setCustomName] = useState("");
  const [customStreet, setCustomStreet] = useState("");
  const [customCity, setCustomCity] = useState("");
  const [customState, setCustomState] = useState("");
  const [customZip, setCustomZip] = useState("");
  const [customCountry, setCustomCountry] = useState("USA");

  // Payment states: "stripe" | "razorpay" | "cod"
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "razorpay" | "cod">("stripe");
  
  // Stripe form indicators
  const [stripeCard, setStripeCard] = useState("4242 •••• •••• 4242");
  const [stripeExp, setStripeExp] = useState("12/28");
  const [stripeCvc, setStripeCvc] = useState("321");

  // Razorpay UPI indicators
  const [razorpayUpi, setRazorpayUpi] = useState("customer@paytm");

  const [loadingPay, setLoadingPay] = useState(false);

  // Subtotal definitions
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  let discount = 0;
  if (couponDiscount) {
    if (couponDiscount.type === "PERCENTAGE") {
      discount = subtotal * (couponDiscount.value / 100);
    } else {
      discount = couponDiscount.value;
    }
  }
  const shippingFee = subtotal > 150 ? 0 : 15.00;
  const total = Math.max(0, subtotal - discount + shippingFee);

  const handleApplyAddress = () => {
    if (useDefaultAddress && user?.addresses && user.addresses.length > 0) {
      const def = user.addresses.find(a => a.isDefault) || user.addresses[0];
      setShippingAddress(def);
    } else {
      if (!customName || !customStreet || !customCity) {
        alert("Please complete the required postal parameter details.");
        return;
      }
      const customAddr: Address = {
        id: `custom-${Date.now()}`,
        name: customName,
        street: customStreet,
        city: customCity,
        state: customState,
        zip: customZip,
        country: customCountry
      };
      setShippingAddress(customAddr);
      
      // Proactively save address to profile
      addAddress({
        name: customName,
        street: customStreet,
        city: customCity,
        state: customState,
        zip: customZip,
        country: customCountry
      });
    }
    setStep(2);
  };

  const handleOrderSubmission = async () => {
    setLoadingPay(true);
    let methodLabel = "Stripe Credit Card";
    if (paymentMethod === "razorpay") {
      methodLabel = `Razorpay (UPI: ${razorpayUpi})`;
    } else if (paymentMethod === "cod") {
      methodLabel = "Cash on Delivery (COD)";
    }

    try {
      const id = await createOrder(methodLabel, shippingAddress);
      if (id) {
        onSetSuccessOrderId(id);
        onTabChange("success");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPay(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in" id="checkout-view-layout">
      
      {/* 3-Step Wizard Indicator Progress bar */}
      <div className="max-w-2xl mx-auto mb-10 flex justify-between items-center bg-slate-50 border border-slate-100 rounded-3xl p-3 shadow-xs" id="checkout-pipeline">
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl font-bold text-xs" id="step-mark-shipping">
          <span className={`w-5.5 h-5.5 rounded-full flex items-center justify-center font-mono text-[10px] ${step >= 1 ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-500"}`}>1</span>
          <span className={step === 1 ? "text-slate-900" : "text-slate-400"}>Shipping Logistics</span>
        </div>
        <ChevronRight className="h-4 w-4 text-slate-350 shrink-0" />
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl font-bold text-xs" id="step-mark-payment">
          <span className={`w-5.5 h-5.5 rounded-full flex items-center justify-center font-mono text-[10px] ${step >= 2 ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-500"}`}>2</span>
          <span className={step === 2 ? "text-slate-900" : "text-slate-400"}>Secure Payment</span>
        </div>
        <ChevronRight className="h-4 w-4 text-slate-350 shrink-0" />
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl font-bold text-xs" id="step-mark-confirm">
          <span className={`w-5.5 h-5.5 rounded-full flex items-center justify-center font-mono text-[10px] ${step >= 3 ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-500"}`}>3</span>
          <span className={step === 3 ? "text-slate-900" : "text-slate-400"}>Confirm order</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* LEFT COLUMN: ACTIVE STEP FORM */}
        <div className="lg:col-span-2 space-y-6" id="checkout-forms-wrap">
          
          {/* STEP 1: SHIPPING logistics postal parameters */}
          {step === 1 && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6" id="shipping-gate-form">
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
                <Truck className="h-5 w-5 text-slate-900" />
                <span>Shipping Delivery Coordinates</span>
              </h2>

              {/* Toggle user addresses or input user customized parameters */}
              {user?.addresses && user.addresses.length > 0 ? (
                <div className="space-y-4" id="address-selection-box">
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
                    <label className="flex items-center space-x-2.5 cursor-pointer text-slate-800 text-sm font-semibold select-none">
                      <input 
                        type="radio"
                        checked={useDefaultAddress}
                        onChange={() => setUseDefaultAddress(true)}
                        className="accent-slate-900 h-4.5 w-4.5"
                      />
                      <span>Ship using default profile address</span>
                    </label>
                  </div>

                  {useDefaultAddress && (
                    <div className="p-4 border border-dashed border-slate-200 rounded-2xl bg-white space-y-1.5 text-xs text-slate-600" id="default-address-display">
                      <p className="font-extrabold text-sm text-slate-900 leading-none mb-1.5">{user.addresses[0].name}</p>
                      <p>{user.addresses[0].street}</p>
                      <p>{user.addresses[0].city}, {user.addresses[0].state} {user.addresses[0].zip}</p>
                      <p className="font-bold">{user.addresses[0].country}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
                    <label className="flex items-center space-x-2.5 cursor-pointer text-slate-800 text-sm font-semibold select-none">
                      <input 
                        type="radio"
                        checked={!useDefaultAddress}
                        onChange={() => setUseDefaultAddress(false)}
                        className="accent-slate-900 h-4.5 w-4.5"
                      />
                      <span>Input customized shipping coordinates</span>
                    </label>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider font-mono">Profile registers no addresses. Input custom coordinates:</p>
              )}

              {/* Custom input fields */}
              {(!useDefaultAddress || !user?.addresses || user.addresses.length === 0) && (
                <div className="space-y-4 pt-2 border-t border-slate-50" id="custom-details-form">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider mb-1 font-sans">Full Name *</span>
                      <input 
                        type="text" 
                        required
                        placeholder="John Doe"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-500 rounded-xl text-xs font-sans text-slate-800 transition-all focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider mb-1 font-sans">Street Address *</span>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. 123 Main St"
                        value={customStreet}
                        onChange={(e) => setCustomStreet(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-500 rounded-xl text-xs font-sans text-slate-800 transition-all focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider mb-1 font-sans">City *</span>
                      <input 
                        type="text" 
                        placeholder="San Francisco"
                        value={customCity}
                        onChange={(e) => setCustomCity(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-500 rounded-xl text-xs font-sans text-slate-800 transition-all focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider mb-1 font-sans">State *</span>
                      <input 
                        type="text" 
                        placeholder="CA"
                        value={customState}
                        onChange={(e) => setCustomState(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-500 rounded-xl text-xs font-sans text-slate-800 transition-all focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider mb-1 font-sans">ZIP / PIN *</span>
                      <input 
                        type="text" 
                        placeholder="94103"
                        value={customZip}
                        onChange={(e) => setCustomZip(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-500 rounded-xl text-xs font-sans text-slate-800 transition-all focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider mb-1 font-sans">Country *</span>
                      <input 
                        type="text" 
                        placeholder="USA"
                        value={customCountry}
                        onChange={(e) => setCustomCountry(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-500 rounded-xl text-xs font-sans text-slate-800 transition-all focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Continue button */}
              <button 
                onClick={handleApplyAddress}
                className="w-full py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs tracking-tight shadow-md transition-all cursor-pointer text-center"
                id="shipping-done-continue-btn"
              >
                Proceed to Payment Gateways
              </button>
            </div>
          )}

          {/* STEP 2: SECURE PAYMENT GATEWAYS INTEGRATIONS */}
          {step === 2 && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6" id="payment-gate-form">
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
                <CreditCard className="h-5 w-5 text-slate-900" />
                <span>Select Payment Settlement Mode</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="payment-choices">
                
                {/* CHOICE 1: STRIPE ELEMENT CREDIT CARD */}
                <div 
                  onClick={() => setPaymentMethod("stripe")}
                  className={`border p-4.5 rounded-2xl cursor-pointer transition-all ${
                    paymentMethod === "stripe" 
                      ? "border-slate-950 bg-slate-55/40 text-slate-950 scale-102" 
                      : "border-slate-200 text-slate-400 hover:border-slate-350"
                  }`}
                  id="checkout-choice-stripe"
                >
                  <CreditCard className="h-6 w-6 stroke-[1.5] text-slate-800 mb-2" />
                  <h3 className="font-extrabold text-xs text-slate-900">Secure Stripe Card</h3>
                  <p className="text-[9px] text-slate-400 mt-0.5 leading-snug">Accepts international cards secure encryption.</p>
                </div>

                {/* CHOICE 2: RAZORPAY UPI TRANSFERS */}
                <div 
                  onClick={() => setPaymentMethod("razorpay")}
                  className={`border p-4.5 rounded-2xl cursor-pointer transition-all ${
                    paymentMethod === "razorpay" 
                      ? "border-slate-950 bg-slate-55/40 text-slate-950 scale-102" 
                      : "border-slate-200 text-slate-400 hover:border-slate-350"
                  }`}
                  id="checkout-choice-razorpay"
                >
                  <Landmark className="h-6 w-6 stroke-[1.5] text-slate-800 mb-2" />
                  <h3 className="font-extrabold text-xs text-slate-900">Razorpay UPI Gateway</h3>
                  <p className="text-[9px] text-slate-400 mt-0.5 leading-snug">Instant mobile payments using GPay, PhonePe, Paytm etc.</p>
                </div>

                {/* CHOICE 3: CASH ON DELIVERY */}
                <div 
                  onClick={() => setPaymentMethod("cod")}
                  className={`border p-4.5 rounded-2xl cursor-pointer transition-all ${
                    paymentMethod === "cod" 
                      ? "border-slate-950 bg-slate-55/40 text-slate-950 scale-102" 
                      : "border-slate-200 text-slate-400 hover:border-slate-350"
                  }`}
                  id="checkout-choice-cod"
                >
                  <Truck className="h-6 w-6 stroke-[1.5] text-slate-800 mb-2" />
                  <h3 className="font-extrabold text-xs text-slate-900">Cash on Delivery</h3>
                  <p className="text-[9px] text-slate-400 mt-0.5 leading-snug">Settle cash during logistics drop-off point.</p>
                </div>

              </div>

              {/* Payments forms configurations dependent on selectors value */}
              <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5" id="active-payment-details-form">
                {paymentMethod === "stripe" && (
                  <div className="space-y-4" id="stripe-input-elements">
                    <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider font-mono">Simulate Stripe Credit Card Inputs</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="col-span-1 sm:col-span-2">
                        <label className="text-[9px] text-slate-500 font-bold block mb-1">Stripe Card number *</label>
                        <input 
                          type="text"
                          value={stripeCard}
                          onChange={(e) => setStripeCard(e.target.value)}
                          className="w-full px-3 py-2.5 border border-slate-200 bg-white focus:border-slate-500 focus:outline-hidden rounded-xl text-xs font-mono font-bold text-slate-800 tracking-widest placeholder:text-slate-300"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[9px] text-slate-500 font-bold block mb-1">Expiry *</label>
                          <input 
                            type="text"
                            value={stripeExp}
                            onChange={(e) => setStripeExp(e.target.value)}
                            placeholder="MM/YY"
                            className="w-full px-3 py-2.5 border border-slate-200 bg-white focus:border-slate-500 focus:outline-hidden rounded-xl text-xs font-mono font-bold text-slate-800 text-center"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-slate-500 font-bold block mb-1">CVC *</label>
                          <input 
                            type="text"
                            value={stripeCvc}
                            onChange={(e) => setStripeCvc(e.target.value)}
                            placeholder="CVV"
                            className="w-full px-3 py-2.5 border border-slate-200 bg-white focus:border-slate-500 focus:outline-hidden rounded-xl text-xs font-mono font-bold text-slate-800 text-center"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === "razorpay" && (
                  <div className="space-y-4" id="razorpay-input-elements">
                    <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider font-mono">Simulate Razorpay Checksum Details</span>
                    <div>
                      <label className="text-[9px] text-slate-500 font-bold block mb-1">Enter your UPI ID address *</label>
                      <input 
                        type="text"
                        value={razorpayUpi}
                        onChange={(e) => setRazorpayUpi(e.target.value)}
                        placeholder="e.g. yourname@ybl"
                        className="w-full px-3 py-2.5 border border-slate-200 bg-white focus:border-slate-500 focus:outline-hidden rounded-xl text-xs font-mono font-bold text-slate-800 placeholder:text-slate-300"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === "cod" && (
                  <div className="text-amber-800 bg-amber-50/50 border border-amber-200/50 p-4 rounded-2xl flex items-start space-x-3 text-xs" id="cod-disclaimer">
                    <HelpCircle className="h-5 w-5 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>COD Operations Protocol</strong>: Logistics partners will call to verify delivery coordinates and ensure cash levels of exactly <strong>${total.toFixed(2)}</strong> are available during dropping point. No credit details logged.
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm step click */}
              <div className="flex gap-4">
                <button 
                  onClick={() => setStep(1)}
                  className="px-5 py-4 border border-slate-200 hover:bg-slate-55 text-slate-600 rounded-xl text-xs font-bold font-sans cursor-pointer"
                >
                  Back
                </button>
                <button 
                  onClick={() => setStep(3)}
                  className="flex-1 py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs tracking-tight rounded-xl shadow-md transition-all cursor-pointer text-center"
                  id="payment-done-continue-btn"
                >
                  Verify Summary & Finalize Order
                </button>
              </div>

            </div>
          )}

          {/* STEP 3: CONFIRM ORDER PREVIEW */}
          {step === 3 && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6" id="final-confirm-panel">
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
                <ShieldCheck className="h-5 w-5 text-slate-900" />
                <span>Confirm order details and Dispatch</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 border border-slate-100 rounded-2xl p-5 text-xs text-slate-600 space-y-4 sm:space-y-0" id="final-meta-review">
                
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Dispatched to:</h4>
                  <div>
                    <p className="font-extrabold text-slate-900 text-sm leading-snug">{shippingAddress.name}</p>
                    <p className="mt-1">{shippingAddress.street}</p>
                    <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.zip}</p>
                    <p className="font-semibold text-slate-900 mt-1">{shippingAddress.country}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Direct Settlement Route:</h4>
                    <p className="font-extrabold text-slate-900 uppercase">
                      {paymentMethod === "stripe" && `🛡️ Stripe Card element`}
                      {paymentMethod === "razorpay" && `🛡️ Razorpay UPI (${razorpayUpi})`}
                      {paymentMethod === "cod" && `🚚 Cash on Delivery (COD)`}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Delivery Speed:</h4>
                    <p className="font-bold text-emerald-700">Rapid Air Courier (3-5 business days)</p>
                  </div>
                </div>

              </div>

              {/* Secure terms */}
              <div className="text-[11px] text-slate-400 leading-normal flex items-start space-x-2 pb-2">
                <input type="checkbox" defaultChecked className="mt-0.5 accent-slate-900 h-4.5 w-4.5 shrink-0" />
                <p>
                  By checking clicking the transaction button below, you authorize E-Storefront to charge the direct settlement payment instrument for the invoice total. I review and agree with standard Terms of Services.
                </p>
              </div>

              {/* Confirm submit buttons */}
              <div className="flex gap-4">
                <button 
                  onClick={() => setStep(2)}
                  className="px-5 py-4 border border-slate-200 hover:bg-slate-55 text-slate-600 rounded-xl text-xs font-bold font-sans cursor-pointer"
                >
                  Back
                </button>
                <button 
                  disabled={loadingPay}
                  onClick={handleOrderSubmission}
                  className="flex-1 py-4 bg-slate-950 hover:bg-slate-850 text-white font-extrabold text-xs tracking-wide rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
                  id="final-order-place-btn"
                >
                  {loadingPay ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Check className="h-4.5 w-4.5" />
                      <span>SECURE SETTLEMENT DISPATCH (${total.toFixed(2)})</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          )}

        </div>

        {/* RIGHT COLUMN: RECEPT INVOICE BREAKDOWN */}
        <div className="space-y-6" id="checkout-receipt-column">
          <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 shadow-xs" id="receipt-preview">
            <h3 className="text-base font-bold text-slate-900 tracking-tight pb-3 border-b border-slate-200 mb-5">Cart Item Ledger ({cart.length})</h3>
            
            <div className="space-y-4 max-h-72 overflow-y-auto mb-6 pr-1 whitespace-nowrap" id="receipt-items-list">
              {cart.map((item) => (
                <div key={`${item.product.id}-${item.selectedVariant}`} className="flex items-center space-x-3.5 text-xs">
                  <div className="w-11 h-11 bg-slate-100 rounded-lg overflow-hidden shrink-0">
                    <img referrerPolicy="no-referrer" src={item.product.image} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-extrabold text-slate-950 truncate leading-snug">{item.product.name}</p>
                    <p className="text-slate-400 text-[10px] uppercase font-bold tracking-tight font-mono">QTY: {item.quantity} • {item.selectedVariant}</p>
                  </div>
                  <div className="text-right font-semibold font-mono text-slate-800">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3.5 text-xs" id="receipt-pricing-grid">
              <div className="flex justify-between text-slate-500 font-medium">
                <span>Items total</span>
                <span className="font-mono font-bold">${subtotal.toFixed(2)}</span>
              </div>
              {couponDiscount && (
                <div className="flex justify-between text-green-600 font-bold">
                  <span>Coupon discount</span>
                  <span className="font-mono">-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500 font-medium pb-2">
                <span>Fast courier shipping</span>
                {shippingFee === 0 ? (
                  <span className="text-emerald-600 font-black tracking-tight text-[10px] uppercase">COMPLIMENTARY</span>
                ) : (
                  <span className="font-mono font-bold">${shippingFee.toFixed(2)}</span>
                )}
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 border-t border-slate-200 pt-3">
                <span>Settlement Total</span>
                <span className="font-mono text-xl font-black">${total.toFixed(2)}</span>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
