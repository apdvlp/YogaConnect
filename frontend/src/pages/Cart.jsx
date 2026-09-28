import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Trash2, Calendar, MapPin, Sparkles, ArrowRight, ShieldCheck, Clock, ArrowLeft, CheckCircle2, ShoppingBag } from 'lucide-react';

export default function Cart({ onBookClass }) {
  const { cartItems, cartCount, cartTotal, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  const handleCheckoutSingle = (cls) => {
    if (onBookClass) {
      onBookClass(cls);
    }
  };

  const handleCheckoutAll = () => {
    if (cartItems.length > 0 && onBookClass) {
      // Book the first item in cart as representative or open modal
      onBookClass(cartItems[0]);
    }
  };

  if (cartCount === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6 animate-fadeIn">
        <div className="w-20 h-20 bg-[#eef4f0] text-[#3d5a48] rounded-full flex items-center justify-center mx-auto border border-[#cbe4d7] shadow-xs">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#2d4335]">Your Shopping Cart is Empty</h1>
          <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
            You haven't added any yoga sessions to your cart yet. Explore our upcoming online & studio sessions to get started!
          </p>
        </div>
        <Link
          to="/classes"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-semibold rounded-2xl shadow-md transition cursor-pointer"
        >
          Explore All Classes <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#e2ece5] pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#3d5a48] bg-[#eef4f0] px-3 py-1 rounded-full border border-[#cbe4d7]">
            Shopping Cart Checkout
          </span>
          <h1 className="text-3xl font-serif font-bold text-[#2d4335] mt-1.5 flex items-center gap-2">
            Your Selected Sessions ({cartCount})
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/classes"
            className="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 text-gray-700 text-xs font-semibold rounded-xl hover:bg-gray-50 transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Continue Browsing
          </Link>
          <button
            onClick={clearCart}
            className="flex items-center gap-1 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Empty Cart
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl p-5 border border-[#e2ece5] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 hover:border-[#a3b899] transition"
            >
              <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                <img
                  src={item.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=300'}
                  alt={item.title}
                  className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-[#3d5a48]"
                />
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-[#eef4f0] text-[#3d5a48] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      {item.class_type}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full text-white ${
                      item.location_type?.toLowerCase() === 'online' ? 'bg-blue-600' : 'bg-emerald-700'
                    }`}>
                      {item.location_type === 'Online' ? 'Online 💻' : 'Studio 🧘'}
                    </span>
                  </div>
                  <h3 className="text-base font-serif font-bold text-[#2d4335] truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-500 flex items-center gap-2">
                    <span>Instructor: {item.instructor_detail?.full_name || 'Assigned Master Teacher'}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-[#3d5a48]" /> {new Date(item.date_time).toLocaleDateString()}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100">
                <div className="text-right">
                  <p className="text-lg font-serif font-bold text-[#2d4335]">
                    ₹{parseFloat(item.price).toFixed(2)}
                  </p>
                  <p className="text-[10px] text-emerald-600 font-medium">Instant Access</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCheckoutSingle(item)}
                    className="px-3.5 py-2 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-semibold rounded-xl transition shadow-xs cursor-pointer"
                  >
                    Book Now
                  </button>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                    title="Remove from Cart"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-[#e2ece5] shadow-xs space-y-5 sticky top-24">
            <h2 className="text-lg font-serif font-bold text-[#2d4335] border-b border-gray-100 pb-3">
              Cart Order Summary
            </h2>

            <div className="space-y-3 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Selected Sessions ({cartCount}):</span>
                <span className="font-semibold text-gray-800">₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Booking & Service Fee:</span>
                <span className="font-semibold text-emerald-700">FREE (₹0.00)</span>
              </div>
              <div className="flex justify-between">
                <span>Instant Confirmation:</span>
                <span className="font-semibold text-emerald-700">Included</span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-sm">
                <span className="font-bold text-[#2d4335]">Total Amount:</span>
                <span className="text-xl font-serif font-bold text-[#3d5a48]">₹{cartTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckoutAll}
              className="w-full py-3.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-bold rounded-2xl shadow-md transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#e2c08d]" /> Proceed to Book Cart Items (₹{cartTotal.toFixed(2)})
            </button>

            <div className="bg-[#f8faf9] p-4 rounded-2xl border border-[#e8efea] space-y-2 text-[11px] text-gray-500">
              <div className="flex items-center gap-1.5 font-bold text-[#3d5a48]">
                <ShieldCheck className="w-4 h-4" /> 100% Secure Checkout Guaranteed
              </div>
              <p>
                All sessions include flexible cancellation up to 24 hours prior to class start.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
