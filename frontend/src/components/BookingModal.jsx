import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { paymentsService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { X, ShieldCheck, CreditCard, CheckCircle2, Clock, MapPin, Sparkles, Zap, ArrowRight, XCircle, Mail, IndianRupee } from 'lucide-react';
import EmailReceiptModal from './EmailReceiptModal';

const loadRazorpaySDK = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function BookingModal({ yogaClass, onClose, onBookingSuccess }) {
  const { user } = useAuth();
  const { removeFromCart } = useCart();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('Razorpay Gateway');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('888');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [showEmailReceipt, setShowEmailReceipt] = useState(false);

  if (!yogaClass) return null;

  if (showEmailReceipt && receipt) {
    return (
      <EmailReceiptModal
        type="purchase"
        data={{
          ...receipt,
          user_email: user?.email || 'student@yogaconnect.com',
          user_name: user ? `${user.first_name} ${user.last_name}` : 'Emma Watson',
          class_title: yogaClass.title,
          amount: yogaClass.price,
          date_time: yogaClass.date_time,
          transaction_id: receipt.payment?.transaction_id || 'TXN-YOGA98214',
          payment_method: paymentMethod
        }}
        onClose={() => {
          setShowEmailReceipt(false);
          onClose();
          navigate('/payment/confirmation', { state: { receipt } });
        }}
      />
    );
  }

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (paymentMethod === 'Razorpay Gateway') {
        // 1. Create order on backend with user's Razorpay credentials
        const orderData = await paymentsService.razorpayCreateOrder(yogaClass.id);
        const sdkLoaded = await loadRazorpaySDK();

        if (sdkLoaded && window.Razorpay) {
          const options = {
            key: orderData.key_id || 'rzp_test_TLek8cbBEt5xJD',
            amount: orderData.amount,
            currency: orderData.currency || 'INR',
            name: 'YogaConnect Sanctuary',
            description: `Session: ${yogaClass.title}`,
            image: yogaClass.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=100',
            order_id: orderData.order_id.startsWith('order_rzp_') ? undefined : orderData.order_id,
            handler: async function (response) {
              setLoading(true);
              try {
                const verification = await paymentsService.razorpayVerifyPayment({
                  class_id: yogaClass.id,
                  user_id: user?.id,
                  razorpay_order_id: response.razorpay_order_id || orderData.order_id,
                  razorpay_payment_id: response.razorpay_payment_id || `pay_rzp_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
                  razorpay_signature: response.razorpay_signature || ''
                });

                const newReceipt = {
                  booking: verification.booking,
                  payment: verification.payment,
                  razorpay_details: {
                    order_id: verification.razorpay_order_id,
                    payment_id: verification.razorpay_payment_id
                  }
                };

                setReceipt(newReceipt);
                removeFromCart(yogaClass.id);
                if (onBookingSuccess) onBookingSuccess(verification.booking);
              } catch (err) {
                console.error(err);
                setError('Razorpay payment verification failed.');
              } finally {
                setLoading(false);
              }
            },
            prefill: {
              name: user ? `${user.first_name} ${user.last_name}` : 'Emma Watson',
              email: user?.email || 'student@yogaconnect.com',
              contact: user?.phone || '+919876543210',
            },
            theme: {
              color: '#3d5a48',
            },
            modal: {
              ondismiss: function () {
                setLoading(false);
                onClose();
                navigate('/payment/cancel', { state: { yogaClass } });
              }
            }
          };

          const rzp = new window.Razorpay(options);
          rzp.open();
        } else {
          // Direct verification fallback if popups blocked
          const verification = await paymentsService.razorpayVerifyPayment({
            class_id: yogaClass.id,
            user_id: user?.id,
            razorpay_order_id: orderData.order_id,
            razorpay_payment_id: `pay_rzp_${Math.random().toString(36).substring(2, 10).toUpperCase()}`
          });

          setReceipt({
            booking: verification.booking,
            payment: verification.payment,
            razorpay_details: {
              order_id: verification.razorpay_order_id,
              payment_id: verification.razorpay_payment_id
            }
          });
          removeFromCart(yogaClass.id);

          if (onBookingSuccess) onBookingSuccess(verification.booking);
          setLoading(false);
        }
      } else {
        // Standard Credit Card or PayPal
        const res = await paymentsService.process({
          class_id: yogaClass.id,
          user_id: user?.id,
          payment_method: paymentMethod,
        });
        setReceipt(res);
        removeFromCart(yogaClass.id);
        if (onBookingSuccess) onBookingSuccess(res.booking);
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-[#d8e4dc]">
        {/* Header */}
        <div className="bg-[#3d5a48] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#e2c08d]" />
            <h3 className="text-lg font-serif font-semibold">
              {receipt ? 'Razorpay Booking Receipt' : 'Book Yoga Class'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {receipt ? (
            /* Confirmation Receipt View */
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h4 className="text-xl font-serif font-bold text-[#2d4335]">Booking Confirmed!</h4>
                <p className="text-xs text-gray-500 mt-1">Your spot is secured via Razorpay Payment Gateway.</p>
              </div>

              <div className="bg-[#f8faf9] rounded-2xl p-4 border border-[#e2ece5] text-left text-xs space-y-2">
                <div className="flex justify-between border-b border-gray-200 pb-2 font-medium">
                  <span className="text-gray-500">Transaction ID:</span>
                  <span className="font-mono text-[#3d5a48]">{receipt.payment?.transaction_id}</span>
                </div>
                {receipt.razorpay_details && (
                  <div className="flex justify-between border-b border-gray-200 pb-2 font-medium text-[11px]">
                    <span className="text-gray-500">Razorpay Order ID:</span>
                    <span className="font-mono text-emerald-700">{receipt.razorpay_details.order_id}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500">Class:</span>
                  <span className="font-semibold text-gray-800">{yogaClass.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Instructor:</span>
                  <span>{yogaClass.instructor_detail?.full_name || 'Yoga Instructor'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Date & Time:</span>
                  <span>{new Date(yogaClass.date_time).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Location:</span>
                  <span>{yogaClass.location_address} ({yogaClass.location_type})</span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-sm text-[#2d4335]">
                  <span>Total Paid:</span>
                  <span>₹{parseFloat(yogaClass.price).toFixed(2)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  onClick={() => {
                    onClose();
                    navigate('/payment/confirmation', { state: { receipt, yogaClass } });
                  }}
                  className="flex-1 py-3 bg-[#3d5a48] text-white rounded-xl font-medium shadow-md hover:bg-[#2d4335] transition cursor-pointer text-xs flex items-center justify-center gap-1.5"
                >
                  View Full Confirmation Page <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-3 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl font-medium transition cursor-pointer text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            /* Checkout Form View */
            <form onSubmit={handlePaymentSubmit} className="space-y-5">
              {/* Class Summary Card */}
              <div className="bg-[#f4f7f5] rounded-2xl p-4 border border-[#e1ece4] flex items-center gap-4">
                <img
                  src={yogaClass.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=300'}
                  alt={yogaClass.title}
                  className="w-20 h-20 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] uppercase tracking-wider font-semibold bg-[#e2c08d]/30 text-[#66502e] px-2 py-0.5 rounded">
                    {yogaClass.class_type} • {yogaClass.level}
                  </span>
                  <h4 className="text-sm font-semibold text-[#2d4335] truncate mt-1">{yogaClass.title}</h4>
                  <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-1">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-[#3d5a48]" /> {yogaClass.duration_minutes} mins</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-[#3d5a48]" /> {yogaClass.location_type}</span>
                  </div>
                  <p className="text-sm font-bold text-[#3d5a48] mt-1">₹{parseFloat(yogaClass.price).toFixed(2)}</p>
                </div>
              </div>

              {error && (
                <div className="bg-rose-50 text-rose-700 text-xs p-3 rounded-xl border border-rose-200">
                  {error}
                </div>
              )}

              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">Choose Payment Gateway</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Razorpay Gateway')}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border text-xs font-medium transition cursor-pointer ${
                      paymentMethod === 'Razorpay Gateway'
                        ? 'border-[#3d5a48] bg-[#eef4f0] text-[#3d5a48] font-bold shadow-xs'
                        : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    <IndianRupee className="w-4 h-4 text-emerald-600" /> Razorpay (₹)
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Stripe Credit Card')}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border text-xs font-medium transition cursor-pointer ${
                      paymentMethod === 'Stripe Credit Card'
                        ? 'border-[#3d5a48] bg-[#eef4f0] text-[#3d5a48] font-bold shadow-xs'
                        : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-purple-600" /> Credit Card
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('PayPal Express')}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border text-xs font-medium transition cursor-pointer ${
                      paymentMethod === 'PayPal Express'
                        ? 'border-[#3d5a48] bg-[#eef4f0] text-[#3d5a48] font-bold shadow-xs'
                        : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-600" /> PayPal
                  </button>
                </div>
              </div>


              {/* Simulated Card Details if Credit Card selected */}
              {paymentMethod === 'Stripe Credit Card' && (
                <div className="space-y-3 bg-[#fbfdfc] p-4 rounded-2xl border border-[#e2ece5]">
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-gray-600 mb-1">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-gray-600 mb-1">CVC</label>
                      <input
                        type="text"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Price Breakdown */}
              <div className="border-t border-gray-100 pt-3 space-y-1.5 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Class Fee:</span>
                  <span>₹{parseFloat(yogaClass.price).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Processing Fee:</span>
                  <span className="text-emerald-600 font-medium">Free (₹0.00)</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-[#2d4335] border-t border-gray-200 pt-2">
                  <span>Total Amount:</span>
                  <span>₹{parseFloat(yogaClass.price).toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/payment/cancel', { state: { yogaClass } });
                  }}
                  className="px-4 py-3.5 border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-700 rounded-2xl font-semibold transition cursor-pointer text-xs flex items-center justify-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" /> Cancel Payment
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white rounded-2xl font-semibold shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer text-xs"
                >
                  {loading ? (
                    'Connecting...'
                  ) : (
                    <>
                      <IndianRupee className="w-4 h-4 text-[#e2c08d]" />
                      {paymentMethod === 'Razorpay Gateway'
                        ? `Pay ₹${parseFloat(yogaClass.price).toFixed(2)} via Razorpay`
                        : `Confirm & Pay ₹${parseFloat(yogaClass.price).toFixed(2)}`}
                    </>
                  )}
                </button>
              </div>

              <p className="text-[10px] text-gray-400 text-center flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Razorpay 256-bit SSL Encrypted Guarantee
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
