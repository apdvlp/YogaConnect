import React, { useState, useEffect, useCallback } from 'react';
import { bookingsService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Calendar, MapPin, RefreshCw, CheckCircle2, BookOpen, Clock, Tag, RotateCcw } from 'lucide-react';

export default function Bookings({ setActivePage }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await bookingsService.getAll();
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCancelBooking = async (bookingId, courseTitle) => {
    if (window.confirm(`Cancel your reservation for "${courseTitle}"? Your full payment will be processed for refund.`)) {
      setCancellingId(bookingId);
      try {
        await bookingsService.cancel(bookingId);
        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId ? { ...b, status: 'cancelled', payment_status: 'refunded' } : b
          )
        );
      } catch (err) {
        console.error(err);
        alert('Failed to cancel reservation. Please try again.');
      } finally {
        setCancellingId(null);
      }
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user, fetchBookings]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#e2ece5] pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2d4335]">My Class Bookings</h1>
          <p className="text-xs text-gray-500 mt-1">View all your registered yoga sessions and booking details</p>
        </div>

        <button
          onClick={fetchBookings}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer shadow-2xs transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Bookings
        </button>
      </div>

      {/* Bookings List Cards */}
      {loading ? (
        <div className="text-center py-16 text-xs text-gray-500 font-medium">Loading your reservation records...</div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-300 space-y-4">
          <Calendar className="w-12 h-12 text-[#a3b899] mx-auto" />
          <p className="text-base font-serif font-bold text-[#2d4335]">No Reservations Found</p>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">Explore available yoga classes and reserve your spot to begin your mindfulness journey.</p>
          <button
            onClick={() => setActivePage('classes')}
            className="px-5 py-2.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white rounded-xl text-xs font-bold shadow-sm transition cursor-pointer"
          >
            Explore Classes & Reserve
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {bookings.map((b) => {
            const cls = b.class_detail || b.yoga_class_detail || (typeof b.yoga_class === 'object' && b.yoga_class ? b.yoga_class : {}) || {};
            const courseTitle = cls.title || b.course_title || b.class_title || 'Yoga Course';

            return (
              <div
                key={b.id}
                className="bg-white rounded-3xl p-6 border border-[#e2ece5] shadow-2xs hover:shadow-md transition space-y-5"
              >
                {/* Top Section */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#e2ece5] pb-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={cls.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=300'}
                      alt={courseTitle}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-[#d8e4dc] shadow-2xs"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                          b.status === 'cancelled'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          {b.status === 'cancelled' ? 'Cancelled & Refunded' : 'Confirmed Reservation'}
                        </span>
                        {(cls.class_type || cls.level) && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f4f7f5] text-[#3d5a48] border border-[#d8e4dc]">
                            {cls.class_type || cls.level}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-serif font-bold text-[#2d4335] truncate">{courseTitle}</h3>
                    </div>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <span className="text-xs font-mono font-bold text-gray-400 block">Booking Reference #{b.id}</span>
                    <span className="text-sm font-bold text-[#3d5a48] block mt-0.5">
                      ₹{parseFloat(b.amount_paid || cls.price || 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Card Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-600">
                  <div className="flex items-center gap-3 bg-[#fbfdfb] p-3.5 rounded-2xl border border-[#e2ece5]">
                    <div className="w-8 h-8 rounded-xl bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Date & Time</p>
                      <p className="font-bold text-[#2d4335] truncate">
                        {cls.date_time ? new Date(cls.date_time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Scheduled Session'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-[#fbfdfb] p-3.5 rounded-2xl border border-[#e2ece5]">
                    <div className="w-8 h-8 rounded-xl bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Location</p>
                      <p className="font-bold text-[#2d4335] truncate">
                        {cls.location_type === 'Online' ? 'Online Live Stream 💻' : cls.location_address || 'Serene Studio 🧘'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-[#fbfdfb] p-3.5 rounded-2xl border border-[#e2ece5]">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Payment Status</p>
                      <p className={`font-bold truncate ${b.status === 'cancelled' ? 'text-rose-700' : 'text-emerald-800'}`}>
                        {b.status === 'cancelled' ? 'REFUNDED • Processed' : (b.payment_status ? `${b.payment_status.toUpperCase()} • Paid` : 'Paid & Verified')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-[#e2ece5] text-xs">
                  <span className="text-[11px] text-gray-400">
                    {b.booked_at ? `Reserved on ${new Date(b.booked_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}` : 'Active Reservation'}
                  </span>
                  {b.status === 'cancelled' ? (
                    <span className="text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-xl border border-rose-200">
                      ✓ Cancelled & Refunded
                    </span>
                  ) : (
                    <button
                      onClick={() => handleCancelBooking(b.id, courseTitle)}
                      disabled={cancellingId === b.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition cursor-pointer shadow-2xs disabled:opacity-50"
                      title="Cancel your reservation and request a refund"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 ${cancellingId === b.id ? 'animate-spin' : ''}`} />
                      {cancellingId === b.id ? 'Processing Refund...' : 'Cancel & Refund'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
