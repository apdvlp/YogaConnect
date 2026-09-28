import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { XCircle, ArrowLeft, RefreshCw, MessageSquare, HelpCircle, ShieldAlert, Sparkles } from 'lucide-react';

export default function PaymentCancel() {
  const location = useLocation();
  const stateData = location.state || {};
  const { yogaClass } = stateData;

  const displayTitle = yogaClass?.title || stateData.classTitle || 'Yoga Class Session';
  const displayPrice = yogaClass?.price || stateData.price || null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-fadeIn">
      <div className="bg-white rounded-3xl border border-[#e2ece5] shadow-xs overflow-hidden">
        {/* Top Header Banner */}
        <div className="bg-rose-950 text-white p-8 sm:p-10 text-center space-y-3 relative overflow-hidden">
          <div className="w-16 h-16 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30 flex items-center justify-center mx-auto shadow-inner mb-2">
            <XCircle className="w-10 h-10 text-rose-400" />
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest bg-rose-900/50 px-3 py-1 rounded-full text-rose-200 border border-rose-800">
            Payment Cancelled
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight">
            Checkout Was Not Completed
          </h1>
          <p className="text-xs sm:text-sm text-rose-200/90 max-w-md mx-auto">
            You have cancelled or exited the session payment process. No charges were made to your account.
          </p>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-10 space-y-6">
          {/* Information Card */}
          <div className="bg-amber-50/60 rounded-2xl p-5 border border-amber-200/70 text-amber-900 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-950 text-sm">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              Reservation Status: Unconfirmed
            </div>
            <p className="leading-relaxed text-amber-800">
              Your spot for <strong className="text-amber-950">{displayTitle}</strong> remains unreserved. Because class sizes are limited, seats are allocated on a first-come, first-served basis upon successful checkout.
            </p>
            {displayPrice && (
              <p className="text-[11px] text-amber-700">
                Pending Session Amount: <strong>₹{parseFloat(displayPrice).toFixed(2)}</strong>
              </p>
            )}
          </div>

          {/* Session Summary Card if available */}
          {yogaClass && (
            <div className="bg-[#f8faf9] rounded-2xl p-4 border border-[#e2ece5] flex items-center gap-4">
              <img
                src={yogaClass.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=300'}
                alt={yogaClass.title}
                className="w-16 h-16 rounded-xl object-cover"
              />
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-[#3d5a48] bg-[#eef4f0] px-2 py-0.5 rounded">
                  {yogaClass.class_type} • {yogaClass.level}
                </span>
                <h4 className="text-sm font-semibold text-[#2d4335]">{yogaClass.title}</h4>
                <p className="text-xs text-gray-500">₹{parseFloat(yogaClass.price).toFixed(2)} • {yogaClass.location_type}</p>
              </div>
            </div>
          )}

          {/* FAQ / Help Section */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-[#2d4335] uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-[#3d5a48]" /> Need Help With Payment?
            </h3>
            <ul className="text-xs text-gray-600 space-y-2 border-l-2 border-[#3d5a48]/20 pl-4">
              <li>
                <strong>Razorpay Gateway Issues?</strong> Verify your card details or try UPI (GPay/PhonePe) payment options.
              </li>
              <li>
                <strong>Card Declined?</strong> Ensure your card supports online transactions or try a different payment method.
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-gray-100">
            <Link
              to="/classes"
              className="w-full sm:flex-1 py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white rounded-xl text-xs font-semibold text-center shadow-xs transition flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Try Booking Again
            </Link>

            <Link
              to="/contact"
              className="w-full sm:w-auto px-5 py-3 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 rounded-xl text-xs font-semibold text-center transition flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-[#3d5a48]" /> Contact Support
            </Link>

            <Link
              to="/"
              className="w-full sm:w-auto px-5 py-3 bg-[#eef4f0] hover:bg-[#e1ece4] text-[#3d5a48] rounded-xl text-xs font-semibold text-center transition"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
