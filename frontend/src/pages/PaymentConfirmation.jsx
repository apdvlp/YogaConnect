import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Calendar, MapPin, Clock, Printer, ArrowRight, ShieldCheck, Sparkles, User, FileText } from 'lucide-react';

export default function PaymentConfirmation() {
  const location = useLocation();
  const stateData = location.state || {};
  const { receipt, yogaClass } = stateData;

  // Fallback data if page is refreshed or visited directly
  const displayClass = yogaClass || receipt?.booking?.class_detail || {
    title: stateData.classTitle || 'Yoga Session',
    class_type: stateData.classType || 'Mindful Movement',
    level: stateData.level || 'All Levels',
    duration_minutes: stateData.duration || 60,
    location_type: stateData.locationType || 'Studio Sanctuary',
    location_address: stateData.locationAddress || '108 Shanti Way, Tranquil Haven, CA',
    date_time: stateData.dateTime || new Date().toISOString(),
    price: stateData.price || '25.00',
    image_url: stateData.imageUrl || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800',
    instructor_detail: { full_name: stateData.instructorName || 'Certified Yoga Master' }
  };

  const paymentInfo = receipt?.payment || {
    transaction_id: stateData.txId || `TXN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
    payment_method: stateData.paymentMethod || 'Razorpay Gateway',
    amount: displayClass.price,
    status: 'completed'
  };

  const razorpayDetails = receipt?.razorpay_details;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      {/* Printable Receipt Area */}
      <div className="bg-white rounded-3xl border border-[#e2ece5] shadow-sm overflow-hidden print:shadow-none print:border-0">
        {/* Header Banner */}
        <div className="bg-[#3d5a48] text-white p-8 sm:p-10 text-center space-y-3 relative overflow-hidden">
          <div className="w-16 h-16 rounded-full bg-[#e2c08d] text-[#2d4335] flex items-center justify-center mx-auto shadow-lg mb-2">
            <CheckCircle2 className="w-10 h-10 text-[#2d4335]" />
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full text-[#e2c08d]">
            <Sparkles className="w-3.5 h-3.5" /> Payment Successful
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight">
            Session Booking Confirmed!
          </h1>
          <p className="text-xs sm:text-sm text-[#d0e1d4] max-w-lg mx-auto">
            Your spot has been reserved. A confirmation receipt has been issued for your record.
          </p>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-10 space-y-8">
          {/* Class Summary Card */}
          <div className="bg-[#f8faf9] rounded-2xl p-6 border border-[#e1ece4] flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <img
              src={displayClass.image_url}
              alt={displayClass.title}
              className="w-full sm:w-28 h-28 rounded-xl object-cover border border-[#d8e4dc]"
            />
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-[#3d5a48] bg-[#eef4f0] px-2.5 py-0.5 rounded-full">
                  {displayClass.class_type}
                </span>
                <span className="text-[10px] font-medium text-gray-500 bg-white border border-gray-200 px-2 py-0.5 rounded-full">
                  {displayClass.level}
                </span>
              </div>
              <h2 className="text-xl font-serif font-bold text-[#2d4335]">
                {displayClass.title}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-600">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#3d5a48]" />
                  {new Date(displayClass.date_time).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#3d5a48]" />
                  {displayClass.duration_minutes} Minutes
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#3d5a48]" />
                  {displayClass.location_address || 'YogaConnect Sanctuary Studio'}
                </span>
                <span className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#3d5a48]" />
                  Instructor: {displayClass.instructor_detail?.full_name || 'Master Instructor'}
                </span>
              </div>
            </div>
          </div>

          {/* Payment & Receipt Table */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#2d4335] uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-2">
              <FileText className="w-4 h-4 text-[#3d5a48]" /> Payment Receipt Summary
            </h3>

            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden divide-y divide-gray-100 text-xs">
              <div className="p-3.5 flex justify-between items-center bg-gray-50/50">
                <span className="text-gray-500 font-medium">Transaction ID</span>
                <span className="font-mono font-bold text-[#3d5a48]">{paymentInfo.transaction_id}</span>
              </div>

              {razorpayDetails?.order_id && (
                <div className="p-3.5 flex justify-between items-center">
                  <span className="text-gray-500 font-medium">Razorpay Order ID</span>
                  <span className="font-mono text-emerald-700">{razorpayDetails.order_id}</span>
                </div>
              )}

              {razorpayDetails?.payment_id && (
                <div className="p-3.5 flex justify-between items-center">
                  <span className="text-gray-500 font-medium">Razorpay Payment ID</span>
                  <span className="font-mono text-emerald-700">{razorpayDetails.payment_id}</span>
                </div>
              )}

              <div className="p-3.5 flex justify-between items-center">
                <span className="text-gray-500 font-medium">Payment Gateway / Method</span>
                <span className="font-semibold text-gray-800">{paymentInfo.payment_method}</span>
              </div>

              <div className="p-3.5 flex justify-between items-center">
                <span className="text-gray-500 font-medium">Payment Status</span>
                <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize">
                  {paymentInfo.status || 'Completed'}
                </span>
              </div>

              <div className="p-4 flex justify-between items-center bg-[#f4f7f5] text-sm font-bold text-[#2d4335]">
                <span>Total Amount Paid</span>
                <span className="text-base text-[#3d5a48]">
                  ₹{parseFloat(paymentInfo.amount || displayClass.price).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#f0f7f4] p-4 rounded-2xl border border-[#cbe4d7] text-xs text-gray-600 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <p>
              Your reservation is backed by YogaConnect's 100% Satisfaction Guarantee. You will also receive an email confirmation with entry instructions.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 print:hidden">
            <button
              onClick={handlePrint}
              className="w-full sm:w-auto px-5 py-2.5 bg-white hover:bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700 flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <Printer className="w-4 h-4" /> Print Receipt
            </button>

            <Link
              to="/bookings"
              className="w-full sm:flex-1 py-2.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white rounded-xl text-xs font-semibold text-center shadow-xs transition flex items-center justify-center gap-2"
            >
              View My Bookings <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/classes"
              className="w-full sm:w-auto px-5 py-2.5 bg-[#eef4f0] hover:bg-[#e1ece4] text-[#3d5a48] rounded-xl text-xs font-semibold text-center transition"
            >
              Explore More Sessions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
