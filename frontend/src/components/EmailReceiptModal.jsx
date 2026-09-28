import React from 'react';
import { X, Mail, CheckCircle2, RefreshCcw, Calendar, MapPin, IndianRupee, ShieldCheck, Printer, Sparkles, User } from 'lucide-react';
import defaultAvatar from '../assets/default-avatar.png';

export default function EmailReceiptModal({ type = 'purchase', data, onClose }) {
  if (!data) return null;

  const isPurchase = type === 'purchase';
  const activeAvatar = defaultAvatar;

  const recipientEmail = data.user_email || data.email || 'student@yogaconnect.com';
  const recipientName = data.user_name || data.name || 'Valued Yogi';
  const transactionId = data.transaction_id || data.payment_id || (isPurchase ? 'INV-YOGA-98124' : 'RFD-YOGA-44812');
  const courseTitle = data.class_title || data.title || 'Sunrise Vinyasa Flow';
  const amount = data.amount ? parseFloat(data.amount).toFixed(2) : '25.00';
  const dateStr = data.date_time ? new Date(data.date_time).toLocaleString() : new Date().toLocaleString();
  const paymentMethod = data.payment_method || 'Stripe Credit Card / Razorpay';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-[#e2ece5]">
        {/* Email Header Bar (Simulated Inbox Header) */}
        <div className="bg-[#2d4335] text-white p-5 flex items-center justify-between border-b border-[#1e2f24]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#3d5a48] border border-[#527760] flex items-center justify-center text-white font-bold">
              <Mail className="w-5 h-5 text-[#e2c08d]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="bg-[#3d5a48] text-[#e2c08d] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  System Automated Email
                </span>
                <span className="text-[11px] text-[#d0e1d4]">Sent to: {recipientEmail}</span>
              </div>
              <h3 className="text-base font-serif font-bold tracking-tight mt-0.5 text-white">
                {isPurchase ? '📧 Receipt: Purchase Confirmation' : '📧 Notification: Payment Refund Completed'}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Email Body Card */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto bg-[#fdfbf7]">
          {/* Email Sender Metadata Banner */}
          <div className="bg-white p-4 rounded-2xl border border-[#e2ece5] shadow-2xs space-y-2 text-xs">
            <div className="flex justify-between items-center border-b border-[#f0f4f1] pb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#2d4335]">From:</span>
                <span className="text-gray-700">YogaConnect Notifications &lt;no-reply@yogaconnect.com&gt;</span>
              </div>
              <span className="text-[11px] text-gray-400 font-mono">{dateStr}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#2d4335]">To:</span>
                <span className="text-gray-700 font-semibold">{recipientName} &lt;{recipientEmail}&gt;</span>
              </div>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                Verified Delivered
              </span>
            </div>
          </div>

          {/* Status Alert Banner */}
          {isPurchase ? (
            <div className="bg-gradient-to-r from-[#3d5a48] to-[#2d4335] text-white p-4 rounded-2xl shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-[#e2c08d]" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Thank You for Your Order!</h4>
                <p className="text-xs text-[#d0e1d4]">Your class spot has been confirmed. Below are your purchase details.</p>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-amber-700 to-[#2d4335] text-white p-4 rounded-2xl shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
                <RefreshCcw className="w-6 h-6 text-[#e2c08d]" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Refund Successfully Issued</h4>
                <p className="text-xs text-[#d0e1d4]">Your payment has been refunded to your original payment method.</p>
              </div>
            </div>
          )}

          {/* Transaction Summary Table Card */}
          <div className="bg-white p-5 rounded-3xl border border-[#e2ece5] shadow-xs space-y-4 text-xs">
            <h5 className="font-serif font-bold text-sm text-[#2d4335] border-b border-[#f0f4f1] pb-2 flex items-center justify-between">
              <span>{isPurchase ? 'Order Summary Receipt' : 'Refund Transaction Breakdown'}</span>
              <span className="font-mono text-xs text-[#3d5a48]">{transactionId}</span>
            </h5>

            <div className="grid grid-cols-2 gap-4 text-gray-700">
              <div>
                <span className="text-[11px] text-gray-400 font-medium block uppercase">Session / Course</span>
                <span className="font-bold text-[#2d4335] text-sm">{courseTitle}</span>
              </div>
              <div>
                <span className="text-[11px] text-gray-400 font-medium block uppercase">
                  {isPurchase ? 'Amount Paid' : 'Refunded Amount'}
                </span>
                <span className={`font-serif font-bold text-sm ${isPurchase ? 'text-[#3d5a48]' : 'text-emerald-700'}`}>
                  ₹{amount} INR
                </span>
              </div>
              <div>
                <span className="text-[11px] text-gray-400 font-medium block uppercase">Payment Method</span>
                <span className="font-semibold text-gray-800">{paymentMethod}</span>
              </div>
              <div>
                <span className="text-[11px] text-gray-400 font-medium block uppercase">Status</span>
                <span className="font-bold text-emerald-600 capitalize">
                  {isPurchase ? 'Completed & Confirmed' : 'Refunded to Source'}
                </span>
              </div>
            </div>

            {isPurchase && (
              <div className="bg-[#f4f7f5] p-3 rounded-2xl border border-[#e2ece5] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#e2c08d]" />
                  <span className="font-semibold text-[#2d4335]">Digital Pass Check-in Code:</span>
                </div>
                <span className="font-mono font-bold bg-white px-3 py-1 rounded-xl text-[#3d5a48] border border-[#d8e4dc]">
                  YOGA-PASS-{Math.floor(1000 + Math.random() * 9000)}
                </span>
              </div>
            )}
          </div>

          {/* Action Footer Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
            >
              <Printer className="w-4 h-4 text-[#3d5a48]" /> Print Receipt
            </button>
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer text-center"
            >
              Done & Close Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
