import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { Heart, Calendar, MapPin, Clock, ArrowRight, Sparkles, User, Trash2 } from 'lucide-react';

export default function Wishlist({ onBookClass }) {
  const { wishlistItems, toggleWishlist, wishlistCount } = useWishlist();
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#e2ece5] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
              <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
            </div>
            <h1 className="text-3xl font-serif font-bold text-[#2d4335]">Saved Yoga Sessions</h1>
            <span className="bg-rose-100 text-rose-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {wishlistCount} {wishlistCount === 1 ? 'Class' : 'Classes'}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Keep track of your favorite classes and book your spot when you're ready to practice.
          </p>
        </div>

        <Link
          to="/classes"
          className="flex items-center gap-1.5 px-4 py-2 bg-[#3d5a48] text-white rounded-xl text-xs font-semibold hover:bg-[#2d4335] transition cursor-pointer"
        >
          Explore Schedule <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Grid of Wishlist Items */}
      {wishlistCount === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-300 space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-400 flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8 text-rose-400" />
          </div>
          <h3 className="text-lg font-serif font-bold text-[#2d4335]">Your Wishlist is Empty</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            You haven't saved any yoga sessions yet. Browse our class schedule and click the heart icon on any session to save it here!
          </p>
          <Link
            to="/classes"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3d5a48] text-white rounded-xl text-xs font-semibold shadow-md hover:bg-[#2d4335] transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#e2c08d]" /> Browse Available Classes
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((yogaClass) => (
            <div
              key={yogaClass.id}
              className="bg-white rounded-3xl overflow-hidden border border-[#e2ece5] shadow-xs hover:shadow-md transition group flex flex-col justify-between"
            >
              {/* Image Banner */}
              <div className="relative h-48 overflow-hidden bg-gray-100">
                <img
                  src={yogaClass.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=500'}
                  alt={yogaClass.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>

                {/* Top Badges */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-[#3d5a48] text-white px-2.5 py-1 rounded-full shadow-xs">
                    {yogaClass.class_type}
                  </span>
                  <span className="text-[10px] font-medium bg-white/90 text-gray-800 px-2 py-0.5 rounded-full backdrop-blur-xs">
                    {yogaClass.level}
                  </span>
                </div>

                {/* Heart Remove Button */}
                <button
                  onClick={() => toggleWishlist(yogaClass)}
                  title="Remove from wishlist"
                  className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-rose-500 hover:bg-rose-50 shadow-md transition cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-rose-500" />
                </button>

                {/* Price pill */}
                <div className="absolute bottom-3 left-3 text-white font-bold text-lg drop-shadow-md">
                  ₹{parseFloat(yogaClass.price).toFixed(2)}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3
                    onClick={() => navigate(`/classes/${yogaClass.id}`)}
                    className="text-base font-serif font-bold text-[#2d4335] group-hover:text-[#3d5a48] transition cursor-pointer line-clamp-1"
                  >
                    {yogaClass.title}
                  </h3>

                  <p className="text-xs text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                    {yogaClass.description}
                  </p>
                </div>

                <div className="space-y-2 text-xs text-gray-600 border-t border-gray-100 pt-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#3d5a48]" />
                    <span>{new Date(yogaClass.date_time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#3d5a48]" />
                    <span>{yogaClass.duration_minutes} Minutes • {yogaClass.location_type}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-[#3d5a48]" />
                    <span>Instructor: {yogaClass.instructor_detail?.full_name || 'Master Instructor'}</span>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => onBookClass(yogaClass)}
                    className="flex-1 py-2.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer text-center"
                  >
                    Book Session
                  </button>

                  <button
                    onClick={() => toggleWishlist(yogaClass)}
                    className="p-2.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 border border-gray-200 rounded-xl transition cursor-pointer"
                    title="Remove from saved wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
