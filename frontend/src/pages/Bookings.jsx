import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { bookingsService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Calendar, MapPin, RefreshCw, CheckCircle2, Clock, RotateCcw,
  Sparkles, AlertCircle, ArrowRight, UserCheck, ShieldCheck, Filter
} from 'lucide-react';

export default function Bookings({ setActivePage }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [filterTab, setFilterTab] = useState('all'); // 'all', 'confirmed', 'cancelled'
  const [actionMessage, setActionMessage] = useState(null);

  const fetchBookings = useCallback(async () => {
    if (!user) {
      setBookings([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      // Pass user id to API, and backend also checks request.user from JWT
      const data = await bookingsService.getAll({ user: user.id });
      // Strict client-side filter: Ensure only current logged-in user's bookings are shown
      const userBookings = Array.isArray(data)
        ? (user.role === 'admin'
            ? data
            : data.filter((b) => {
                const bUserId = typeof b.user === 'object' ? b.user?.id : b.user;
                return (
                  bUserId === user.id ||
                  b.user_detail?.id === user.id ||
                  b.user_detail?.username === user.username
                );
              }))
        : [];
      setBookings(userBookings);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const handleCancelBooking = async (bookingId, courseTitle) => {
    if (window.confirm(`Are you sure you want to cancel your reservation for "${courseTitle}"? Your full payment will be refunded immediately.`)) {
      setCancellingId(bookingId);
      setActionMessage(null);
      try {
        await bookingsService.cancel(bookingId);
        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId ? { ...b, status: 'cancelled', payment_status: 'refunded' } : b
          )
        );
        setActionMessage({
          type: 'success',
          text: `Reservation #${bookingId} for "${courseTitle}" has been cancelled. Refund has been initiated.`
        });
      } catch (err) {
        console.error(err);
        setActionMessage({
          type: 'error',
          text: err.response?.data?.error || 'Failed to cancel reservation. Please try again.'
        });
      } finally {
        setCancellingId(null);
      }
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user, fetchBookings]);

  // Filtered list based on active tab
  const filteredBookings = bookings.filter((b) => {
    if (filterTab === 'confirmed') return b.status === 'confirmed';
    if (filterTab === 'cancelled') return b.status === 'cancelled';
    return true;
  });

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#e2ece5] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#eef4f0] text-[#3d5a48] rounded-lg">
              <Calendar className="w-5 h-5" />
            </span>
            <h1 className="text-3xl font-serif font-bold text-[#2d4335]">My Class Bookings</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1.5">
            Logged in as <span className="font-semibold text-[#2d4335]">{user?.first_name || user?.username}</span> ({user?.email}) — viewing your personal session reservations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/classes"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#e2c08d]" /> Book New Class
          </Link>
          <button
            onClick={fetchBookings}
            title="Refresh Bookings"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer shadow-2xs transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      {/* Action Notification Banner */}
      {actionMessage && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-center justify-between border ${
            actionMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {actionMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{actionMessage.text}</span>
          </div>
          <button
            onClick={() => setActionMessage(null)}
            className="text-gray-400 hover:text-gray-600 text-sm font-bold ml-4 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#e2ece5]">
        <button
          onClick={() => setFilterTab('all')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-2 shrink-0 ${
            filterTab === 'all'
              ? 'bg-[#2d4335] text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-[#f4f7f5] border border-gray-200'
          }`}
        >
          All Reservations
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            filterTab === 'all' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-700'
          }`}>
            {bookings.length}
          </span>
        </button>

        <button
          onClick={() => setFilterTab('confirmed')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-2 shrink-0 ${
            filterTab === 'confirmed'
              ? 'bg-[#2d4335] text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-[#f4f7f5] border border-gray-200'
          }`}
        >
          Confirmed Active
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            filterTab === 'confirmed' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-800'
          }`}>
            {confirmedCount}
          </span>
        </button>

        <button
          onClick={() => setFilterTab('cancelled')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-2 shrink-0 ${
            filterTab === 'cancelled'
              ? 'bg-[#2d4335] text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-[#f4f7f5] border border-gray-200'
          }`}
        >
          Cancelled & Refunded
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            filterTab === 'cancelled' ? 'bg-rose-600 text-white' : 'bg-rose-100 text-rose-800'
          }`}>
            {cancelledCount}
          </span>
        </button>
      </div>

      {/* Bookings List Cards */}
      {loading ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-gray-200 space-y-3">
          <RefreshCw className="w-8 h-8 text-[#3d5a48] animate-spin mx-auto" />
          <p className="text-xs text-gray-500 font-medium">Fetching your verified reservations...</p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 sm:p-16 text-center border border-dashed border-gray-300 space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center mx-auto">
            <Calendar className="w-8 h-8" />
          </div>
          <p className="text-lg font-serif font-bold text-[#2d4335]">
            {filterTab === 'cancelled'
              ? 'No Cancelled Reservations'
              : filterTab === 'confirmed'
              ? 'No Active Reservations'
              : 'No Reservations Found'}
          </p>
          <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
            {filterTab === 'all'
              ? 'You have not booked any yoga sessions yet. Explore our scheduled group classes and private teacher sessions to begin.'
              : `You have zero ${filterTab} reservations at this time.`}
          </p>
          <div className="pt-2">
            <Link
              to="/classes"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#e2c08d]" /> Explore Classes & Reserve Spot
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredBookings.map((b) => {
            const cls = b.class_detail || b.yoga_class_detail || (typeof b.yoga_class === 'object' && b.yoga_class ? b.yoga_class : {}) || {};
            const courseTitle = cls.title || b.course_title || b.class_title || 'Yoga Course Session';
            const instructorName = cls.instructor_name || cls.instructor?.user?.first_name
              ? `${cls.instructor?.user?.first_name} ${cls.instructor?.user?.last_name || ''}`.trim()
              : (cls.instructor?.user?.username || 'Certified Master Instructor');

            return (
              <div
                key={b.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-[#e2ece5] shadow-xs hover:shadow-md transition space-y-5"
              >
                {/* Top Section */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#e2ece5] pb-5">
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={cls.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=300'}
                      alt={courseTitle}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover shrink-0 border border-[#d8e4dc] shadow-2xs"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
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
                      <h3 className="text-lg sm:text-xl font-serif font-bold text-[#2d4335] truncate">{courseTitle}</h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-[#3d5a48]" />
                        <span>Instructor: <strong className="text-[#2d4335]">{instructorName}</strong></span>
                      </p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right shrink-0 bg-[#f9fbf9] p-3 rounded-2xl border border-[#e2ece5]">
                    <span className="text-[11px] font-mono font-semibold text-gray-400 block">Ref #{b.id}</span>
                    <span className="text-base font-bold text-[#3d5a48] block mt-0.5">
                      ₹{parseFloat(b.amount_paid || cls.price || 0).toFixed(2)}
                    </span>
                    <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">
                      {b.payment_status === 'refunded' ? 'Refunded' : 'Paid in Full'}
                    </span>
                  </div>
                </div>

                {/* Card Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs text-gray-600">
                  <div className="flex items-center gap-3 bg-[#fbfdfb] p-3.5 rounded-2xl border border-[#e2ece5]">
                    <div className="w-9 h-9 rounded-xl bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Session Time</p>
                      <p className="font-bold text-[#2d4335] truncate">
                        {cls.date_time ? new Date(cls.date_time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Scheduled Regular Session'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-[#fbfdfb] p-3.5 rounded-2xl border border-[#e2ece5]">
                    <div className="w-9 h-9 rounded-xl bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Venue / Format</p>
                      <p className="font-bold text-[#2d4335] truncate">
                        {cls.location_type === 'Online' ? 'Online Live Stream (Zoom HD)' : cls.location_address || 'Serene Studio Haven'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-[#fbfdfb] p-3.5 rounded-2xl border border-[#e2ece5]">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      b.status === 'cancelled'
                        ? 'bg-rose-50 text-rose-600 border-rose-200'
                        : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                    }`}>
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Status & Verification</p>
                      <p className={`font-bold truncate ${b.status === 'cancelled' ? 'text-rose-700' : 'text-emerald-800'}`}>
                        {b.status === 'cancelled' ? 'Cancelled • Full Refund Sent' : 'Seat Reserved • Confirmed'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#e2ece5] text-xs">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Clock className="w-3.5 h-3.5 text-[#3d5a48]" />
                    <span className="text-[11px]">
                      {b.booked_at ? `Booked on ${new Date(b.booked_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}` : 'Active Reservation'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {b.status === 'cancelled' ? (
                      <span className="text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200">
                        ✓ Refund Processed
                      </span>
                    ) : (
                      <button
                        onClick={() => handleCancelBooking(b.id, courseTitle)}
                        disabled={cancellingId === b.id}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition cursor-pointer shadow-2xs disabled:opacity-50"
                        title="Cancel reservation and receive instant full refund"
                      >
                        <RotateCcw className={`w-3.5 h-3.5 ${cancellingId === b.id ? 'animate-spin' : ''}`} />
                        {cancellingId === b.id ? 'Processing Refund...' : 'Cancel & Refund'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
