import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { instructorsService, classesService } from '../services/api';
import { useCart } from '../context/CartContext';
import { Calendar, MapPin, Clock, ArrowLeft, Sparkles, Globe, Video, UserCheck, ShoppingCart, Check, Award } from 'lucide-react';

export default function InstructorDetail({ onBookClass }) {
  const { id } = useParams();
  const { addToCart, isInCart } = useCart();
  const [instructor, setInstructor] = useState(null);
  const [instructorClasses, setInstructorClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [locationFilter, setLocationFilter] = useState('All'); // 'All', 'Online', 'Studio'
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('All');

  const fetchInstructorAndClasses = useCallback(async () => {
    setLoading(true);
    try {
      const [instData, allClassData] = await Promise.all([
        instructorsService.getById(id),
        classesService.getAll()
      ]);
      setInstructor(instData);

      const safeClasses = Array.isArray(allClassData) ? allClassData : [];
      const instClasses = safeClasses.filter(
        (c) => c && (c.instructor === parseInt(id) || c.instructor_detail?.id === parseInt(id))
      );
      setInstructorClasses(instClasses);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchInstructorAndClasses();
  }, [fetchInstructorAndClasses]);

  // Filter logic
  const filteredClasses = instructorClasses.filter((cls) => {
    // Location Filter
    if (locationFilter !== 'All' && cls.location_type.toLowerCase() !== locationFilter.toLowerCase()) {
      return false;
    }
    // Style Filter
    if (selectedStyle !== 'All' && cls.class_type.toLowerCase() !== selectedStyle.toLowerCase()) {
      return false;
    }
    // Date Filter
    if (selectedDate) {
      const classDateStr = new Date(cls.date_time).toISOString().slice(0, 10);
      if (classDateStr !== selectedDate) {
        return false;
      }
    }
    return true;
  });

  if (loading) {
    return <div className="text-center py-20 text-xs text-gray-500">Loading master instructor profile & sessions...</div>;
  }

  if (!instructor) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-sm font-semibold text-gray-700">Instructor profile not found.</p>
        <Link to="/instructors" className="inline-block px-4 py-2 bg-[#3d5a48] text-white text-xs rounded-xl">
          Back to Instructors Roster
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fadeIn">
      {/* Back button */}
      <Link
        to="/instructors"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#3d5a48] hover:text-[#2d4335] transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to All Instructors
      </Link>

      {/* Clean Instructor Profile Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#e2ece5] shadow-xs grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-4 text-center">
          <img
            src={instructor.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400'}
            alt={instructor.full_name}
            className="w-40 h-40 rounded-full object-cover mx-auto border-4 border-[#3d5a48] shadow-lg"
          />
          <span className="inline-block mt-3.5 bg-[#e2c08d] text-[#2d4335] text-xs font-extrabold px-4 py-1 rounded-full shadow-2xs uppercase tracking-wider">
            {instructor.experience_years}+ Years Experience
          </span>
        </div>

        <div className="md:col-span-8 space-y-4">
          <div className="border-b border-gray-100 pb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#3d5a48] bg-[#eef4f0] px-3 py-1 rounded-full border border-[#cbe4d7] inline-flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" /> Certified Master Teacher
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#2d4335] mt-2">
              {instructor.full_name}
            </h1>
            <p className="text-xs sm:text-sm text-[#3d5a48] font-semibold mt-1">{instructor.expertise}</p>
          </div>

          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            {instructor.bio || 'Dedicated practitioner facilitating holistic balance, body alignment, and mindful inner awareness.'}
          </p>

          <div className="flex flex-wrap gap-3 text-xs text-gray-600 pt-2">
            <span className="flex items-center gap-1.5 bg-[#f8faf9] px-3.5 py-1.5 rounded-xl border border-gray-200 font-medium">
              <Globe className="w-4 h-4 text-[#3d5a48]" /> Teaches Online & Studio Sessions
            </span>
            <span className="flex items-center gap-1.5 bg-[#f8faf9] px-3.5 py-1.5 rounded-xl border border-gray-200 font-medium">
              <UserCheck className="w-4 h-4 text-[#3d5a48]" /> Certified Mindfulness & Asana Coach
            </span>
          </div>
        </div>
      </div>

      {/* FILTER & BOOKING SECTION */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[#e2ece5] pb-4">
          <div>
            <h2 className="text-2xl font-serif font-bold text-[#2d4335]">
              Sessions & Schedule ({filteredClasses.length} Available)
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Select date, format (Online/Offline Studio), or style to filter and book sessions with {instructor.full_name}.
            </p>
          </div>

          {/* Interactive Filters Bar */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* ONLINE vs OFFLINE STUDIO TOGGLE */}
            <div className="flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200 text-xs font-semibold">
              <button
                onClick={() => setLocationFilter('All')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  locationFilter === 'All' ? 'bg-[#3d5a48] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                All Formats
              </button>
              <button
                onClick={() => setLocationFilter('Online')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                  locationFilter === 'Online' ? 'bg-blue-600 text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Video className="w-3.5 h-3.5" /> Online 💻
              </button>
              <button
                onClick={() => setLocationFilter('Studio')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                  locationFilter === 'Studio' ? 'bg-emerald-700 text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" /> Offline Studio 🧘
              </button>
            </div>

            {/* DATE PICKER */}
            <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-gray-300 text-xs">
              <Calendar className="w-4 h-4 text-[#3d5a48]" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent focus:outline-none text-xs font-medium cursor-pointer"
              />
              {selectedDate && (
                <button onClick={() => setSelectedDate('')} className="text-gray-400 hover:text-gray-600 text-xs ml-1">
                  ✕
                </button>
              )}
            </div>

            {/* STYLE SELECTOR */}
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white focus:outline-none cursor-pointer"
            >
              <option value="All">All Styles</option>
              <option value="Vinyasa">Vinyasa</option>
              <option value="Ashtanga">Ashtanga</option>
              <option value="Yin">Yin</option>
              <option value="Hatha">Hatha</option>
              <option value="Power">Power</option>
              <option value="Meditation">Meditation</option>
              <option value="Restorative">Restorative</option>
            </select>
          </div>
        </div>

        {/* Sessions Grid */}
        {filteredClasses.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-300 space-y-3">
            <Calendar className="w-10 h-10 text-[#a3b899] mx-auto" />
            <p className="text-sm font-semibold text-gray-700">No sessions match your filter criteria.</p>
            <p className="text-xs text-gray-500">Try clearing your date or location filter to see all classes.</p>
            <button
              onClick={() => { setLocationFilter('All'); setSelectedDate(''); setSelectedStyle('All'); }}
              className="px-4 py-2 bg-[#3d5a48] text-white rounded-xl text-xs font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClasses.map((cls) => (
              <div
                key={cls.id}
                className="bg-white rounded-3xl overflow-hidden border border-[#e2ece5] shadow-xs hover:shadow-lg transition duration-300 flex flex-col justify-between group"
              >
                {/* Image Banner */}
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={cls.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=500'}
                    alt={cls.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="bg-white/95 text-[#3d5a48] text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                      {cls.class_type}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs text-white ${
                      cls.location_type.toLowerCase() === 'online' ? 'bg-blue-600' : 'bg-emerald-700'
                    }`}>
                      {cls.location_type === 'Online' ? 'Online 💻' : 'Studio 🧘'}
                    </span>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); addToCart(cls); }}
                    className={`absolute top-3 right-3 px-3 py-1.5 rounded-full font-bold text-xs shadow-md transition cursor-pointer z-10 flex items-center gap-1.5 ${
                      isInCart(cls.id)
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white/95 text-[#3d5a48] hover:bg-[#eef4f0] border border-[#cbe4d7]'
                    }`}
                    title={isInCart(cls.id) ? "Added to Cart" : "Add Session to Cart"}
                  >
                    {isInCart(cls.id) ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Added
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-3.5 h-3.5 text-[#3d5a48]" /> + Cart
                      </>
                    )}
                  </button>
                  <span className="absolute bottom-3 right-3 bg-[#3d5a48] text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-xs">
                    ₹{parseFloat(cls.price).toFixed(2)}
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#3d5a48]" />
                        {new Date(cls.date_time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                      <span className="bg-[#eef4f0] text-[#3d5a48] px-2 py-0.5 rounded text-[10px] font-bold">
                        {cls.level}
                      </span>
                    </div>

                    <h3 className="text-base font-serif font-bold text-[#2d4335] line-clamp-1">
                      {cls.title}
                    </h3>

                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {cls.description}
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-gray-100 pt-3 text-xs text-gray-600">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#3d5a48]" /> {cls.duration_minutes} Minutes
                      </span>
                      <span className="text-gray-500 font-medium">Seats Left: {cls.seats_left}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-gray-500 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#3d5a48] shrink-0" />
                      <span className="truncate">{cls.location_address}</span>
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => addToCart(cls)}
                        className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1 ${
                          isInCart(cls.id)
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-[#eef4f0] text-[#3d5a48] hover:bg-[#e1ece4]'
                        }`}
                      >
                        {isInCart(cls.id) ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> In Cart
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => onBookClass(cls)}
                        className="flex-1 py-2.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-semibold rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#e2c08d]" /> Book Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
