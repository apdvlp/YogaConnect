import React, { useState, useEffect } from 'react';
import { bookingsService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, MapPin, CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

export default function Bookings({ setActivePage }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await bookingsService.getAll();
      setBookings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const handleCancelBooking = async (id) => {
    setCancellingId(id);
    try {
      await bookingsService.cancel(id);
      await fetchBookings();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const upcomingBookings = bookings.filter((b) => b.status === 'confirmed');
  const pastOrCancelledBookings = bookings.filter((b) => b.status === 'cancelled');

  const displayBookings = activeTab === 'upcoming' ? upcomingBookings : pastOrCancelledBookings;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#e2ece5] pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2d4335]">My Class Reservations</h1>
          <p className="text-xs text-gray-500 mt-1">Manage your registered yoga sessions and view receipts</p>
        </div>

        <button
          onClick={fetchBookings}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-medium text-gray-600 hover:bg-gray-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`pb-3 text-xs font-semibold border-b-2 transition cursor-pointer ${
            activeTab === 'upcoming'
              ? 'border-[#3d5a48] text-[#3d5a48]'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Upcoming Confirmed ({upcomingBookings.length})
        </button>
        <button
          onClick={() => setActiveTab('cancelled')}
          className={`pb-3 text-xs font-semibold border-b-2 transition cursor-pointer ${
            activeTab === 'cancelled'
              ? 'border-[#3d5a48] text-[#3d5a48]'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Cancelled / Refunded ({pastOrCancelledBookings.length})
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="text-center py-16 text-xs text-gray-500">Loading your reservation history...</div>
      ) : displayBookings.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-gray-300 space-y-3">
          <Calendar className="w-10 h-10 text-[#a3b899] mx-auto" />
          <p className="text-sm font-semibold text-gray-700">No {activeTab} bookings found.</p>
          <p className="text-xs text-gray-500">Explore available yoga classes and reserve your spot today.</p>
          <button
            onClick={() => setActivePage('classes')}
            className="px-4 py-2 bg-[#3d5a48] text-white rounded-xl text-xs font-medium cursor-pointer"
          >
            Browse Class Schedule
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {displayBookings.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl p-5 border border-[#e2ece5] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <img
                  src={b.class_detail?.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=200'}
                  alt={b.class_detail?.title}
                  className="w-16 h-16 rounded-xl object-cover border border-[#e2ece5]"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-bold text-[#3d5a48] bg-[#eef4f0] px-2 py-0.5 rounded">
                      {b.class_detail?.class_type}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      b.status === 'confirmed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {b.status === 'confirmed' ? '✓ Confirmed' : 'Cancelled'}
                    </span>
                  </div>

                  <h3 className="text-base font-serif font-bold text-[#2d4335]">
                    {b.class_detail?.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#3d5a48]" /> {new Date(b.class_detail?.date_time).toLocaleString()}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#3d5a48]" /> {b.class_detail?.location_address}</span>
                  </div>
                </div>
              </div>

              <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-gray-100">
                <div className="text-right text-xs">
                  <p className="font-bold text-[#2d4335]">${parseFloat(b.amount_paid).toFixed(2)}</p>
                  <p className="text-[10px] text-gray-400">Paid via Stripe</p>
                </div>

                {b.status === 'confirmed' && (
                  <button
                    onClick={() => handleCancelBooking(b.id)}
                    disabled={cancellingId === b.id}
                    className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition cursor-pointer disabled:opacity-50"
                  >
                    {cancellingId === b.id ? 'Cancelling...' : 'Cancel Booking'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
