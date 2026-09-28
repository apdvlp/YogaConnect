import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { classesService } from '../services/api';
import { useCart } from '../context/CartContext';
import { ArrowLeft, Clock, MapPin, Calendar, Star, Sparkles, ShoppingCart, Check } from 'lucide-react';

export default function ClassDetail({ classId: propClassId, setActivePage, onBookClass }) {
  const { id } = useParams();
  const classId = propClassId || id;
  const { addToCart, isInCart } = useCart();
  const [yogaClass, setYogaClass] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (classId) {
      setLoading(true);
      classesService.getById(classId)
        .then(setYogaClass)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [classId]);

  if (loading) {
    return <div className="text-center py-20 text-xs text-gray-500">Loading class details...</div>;
  }

  if (!yogaClass) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-sm font-semibold text-gray-700">Class detail not found.</p>
        <Link
          to="/classes"
          className="mt-4 inline-block px-4 py-2 bg-[#3d5a48] text-white rounded-xl text-xs cursor-pointer"
        >
          Back to Class Schedule
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/classes"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#3d5a48] hover:text-[#2d4335] transition cursor-pointer"
      >

        <ArrowLeft className="w-4 h-4" /> Back to All Classes
      </Link>

      {/* Main Detail Header Card */}
      <div className="bg-white rounded-3xl overflow-hidden border border-[#e2ece5] shadow-sm grid grid-cols-1 md:grid-cols-12 gap-0">
        <div className="md:col-span-6 relative h-64 md:h-auto">
          <img
            src={yogaClass.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800'}
            alt={yogaClass.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="bg-white/90 backdrop-blur-xs text-[#3d5a48] text-xs font-bold px-3 py-1 rounded-lg">
              {yogaClass.class_type}
            </span>
            <span className="bg-[#e2c08d] text-[#2d4335] text-xs font-bold px-3 py-1 rounded-lg">
              {yogaClass.level}
            </span>
          </div>
        </div>

        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#3d5a48]" /> {yogaClass.duration_minutes} Minutes Duration</span>
              <span className="text-emerald-600 font-semibold">{yogaClass.seats_left} seats remaining</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#2d4335]">{yogaClass.title}</h1>
            <p className="text-2xl font-bold text-[#3d5a48] mt-2">₹{parseFloat(yogaClass.price).toFixed(2)}</p>
          </div>

          <div className="bg-[#f8faf9] rounded-2xl p-4 border border-[#e2ece5] space-y-2.5 text-xs">
            <div className="flex items-center gap-2.5 text-gray-700">
              <Calendar className="w-4 h-4 text-[#3d5a48]" />
              <span className="font-medium">{new Date(yogaClass.date_time).toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2.5 text-gray-700">
              <MapPin className="w-4 h-4 text-[#3d5a48]" />
              <span>{yogaClass.location_address} ({yogaClass.location_type})</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => addToCart(yogaClass)}
              className={`flex-1 w-full py-3.5 px-4 rounded-2xl font-semibold border transition cursor-pointer flex items-center justify-center gap-2 ${
                isInCart(yogaClass.id)
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                  : 'bg-[#eef4f0] text-[#3d5a48] border-[#cbe4d7] hover:bg-[#e1ece4]'
              }`}
            >
              {isInCart(yogaClass.id) ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700" /> Added to Cart
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 text-[#3d5a48]" /> Add to Cart
                </>
              )}
            </button>
            <button
              onClick={() => onBookClass(yogaClass)}
              className="flex-1 w-full py-3.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white rounded-2xl font-semibold shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#e2c08d]" /> Book Class Now
            </button>
          </div>
        </div>
      </div>

      {/* Description & Instructor Profile Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#e2ece5] space-y-4 shadow-xs">
          <h2 className="text-xl font-serif font-bold text-[#2d4335]">About This Practice</h2>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-line">
            {yogaClass.description}
          </p>

          <div className="border-t border-gray-100 pt-4 space-y-2">
            <h3 className="text-xs font-semibold text-gray-700 uppercase tracking-wider">What to Bring & Expect</h3>
            <ul className="text-xs text-gray-600 space-y-1.5 list-disc pl-4">
              <li>Comfortable, stretchable yoga attire.</li>
              <li>A personal yoga mat (studio mats available upon request).</li>
              <li>Water bottle and hand towel.</li>
              <li>Arrive 10 minutes prior to session start.</li>
            </ul>
          </div>
        </div>

        <div className="md:col-span-5 bg-white rounded-3xl p-6 border border-[#e2ece5] space-y-4 shadow-xs">
          <h3 className="text-sm font-semibold text-[#2d4335] uppercase tracking-wider">Your Instructor</h3>
          <div className="flex items-center gap-4">
            <img
              src={yogaClass.instructor_detail?.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200'}
              alt={yogaClass.instructor_detail?.full_name}
              className="w-16 h-16 rounded-full object-cover border-2 border-[#3d5a48]"
            />
            <div>
              <h4 className="text-base font-serif font-bold text-[#2d4335]">
                {yogaClass.instructor_detail?.full_name || 'Yoga Instructor'}
              </h4>
              <p className="text-xs text-[#4a6b5d] font-medium">{yogaClass.instructor_detail?.expertise}</p>
              <div className="flex items-center gap-1 text-amber-500 text-xs font-bold mt-1">
                <Star className="w-3.5 h-3.5 fill-amber-400" /> {yogaClass.instructor_detail?.rating || 4.9} rating
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed italic">
            "{yogaClass.instructor_detail?.bio || 'Dedicated practitioner helping students achieve physical alignment and peaceful focus.'}"
          </p>
        </div>
      </div>
    </div>
  );
}
