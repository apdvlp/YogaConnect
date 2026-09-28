import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { classesService, instructorsService } from '../services/api';
import { useCart } from '../context/CartContext';
import { Search, Filter, MapPin, Calendar, ShoppingCart, Check } from 'lucide-react';

export default function Classes({ setSelectedClassId, setActivePage, onBookClass }) {
  const { addToCart, isInCart } = useCart();
  const [searchParams] = useSearchParams();
  const [classes, setClasses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedInstructor, setSelectedInstructor] = useState('');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearch(q);
    }
  }, [searchParams]);

  const classTypes = ['All', 'Vinyasa', 'Yin', 'Hatha', 'Ashtanga', 'Restorative', 'Power', 'Meditation'];
  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced', 'All Levels'];

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await classesService.getAll({
        search,
        type: selectedType,
        level: selectedLevel,
        instructor: selectedInstructor,
      });
      setClasses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setClasses([]);
    } finally {
      setLoading(false);
    }
  }, [search, selectedType, selectedLevel, selectedInstructor]);

  useEffect(() => {
    instructorsService.getAll()
      .then((data) => setInstructors(Array.isArray(data) ? data : []))
      .catch((err) => { console.error(err); setInstructors([]); });
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="bg-[#3d5a48] text-white rounded-3xl p-8 sm:p-12 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#e2c08d]">Class Schedule & Registration</span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold">Discover Your Daily Practice</h1>
          <p className="text-xs sm:text-sm text-[#d0e1d4] font-light leading-relaxed">
            Filter by yoga discipline, skill level, date/time, or favorite instructor. Reserve your spot for live studio classes or virtual online streams.
          </p>
        </div>
        <div className="absolute right-0 bottom-0 w-80 h-80 bg-white/5 rounded-full blur-3xl"></div>
      </div>

      {/* Filter Bar Controls */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-[#e2ece5] space-y-4 sm:space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Search Input */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            <input
              type="text"
              placeholder="Search by class title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-[#fbfdfc] border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
            />
          </div>

          {/* Level Filter */}
          <div>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#fbfdfc] border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48] text-gray-700"
            >
              {levels.map((lvl) => (
                <option key={lvl} value={lvl}>Level: {lvl}</option>
              ))}
            </select>
          </div>

          {/* Instructor Filter */}
          <div>
            <select
              value={selectedInstructor}
              onChange={(e) => setSelectedInstructor(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#fbfdfc] border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48] text-gray-700"
            >
              <option value="">All Instructors</option>
              {instructors.map((inst) => (
                <option key={inst.id} value={inst.id}>{inst.full_name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Type Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-t border-gray-100 pt-3 sm:pt-4">
          <span className="text-xs font-semibold text-gray-500 mr-1 sm:mr-2 flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5 text-[#3d5a48]" /> Style:
          </span>
          {classTypes.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer touch-target ${
                selectedType === type
                  ? 'bg-[#3d5a48] text-white shadow-xs'
                  : 'bg-[#f4f7f5] text-gray-700 hover:bg-[#e8efea]'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Class Schedule Grid */}
      {loading ? (
        <div className="text-center py-16 text-xs text-gray-500">Loading yoga class schedules...</div>
      ) : classes.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 sm:p-12 text-center border border-dashed border-gray-300">
          <p className="text-sm font-semibold text-gray-700">No classes match your selected filters.</p>
          <p className="text-xs text-gray-500 mt-1">Try broadening your search term or resetting category pills.</p>
          <button
            onClick={() => { setSearch(''); setSelectedType('All'); setSelectedLevel('All'); setSelectedInstructor(''); }}
            className="mt-4 px-4 py-2 bg-[#3d5a48] text-white rounded-xl text-xs font-medium cursor-pointer touch-target"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((cls) => (
            <div key={cls.id} className="bg-white rounded-2xl overflow-hidden border border-[#e2ece5] shadow-xs hover:shadow-lg transition flex flex-col justify-between group">
              <div>
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={cls.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=500'}
                    alt={cls.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="bg-white/95 backdrop-blur-xs text-[#3d5a48] text-[11px] font-bold px-2.5 py-1 rounded-md shadow-xs">
                      {cls.class_type}
                    </span>
                    <span className="bg-[#e2c08d] text-[#2d4335] text-[11px] font-bold px-2.5 py-1 rounded-md shadow-xs">
                      {cls.location_type}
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
                  <span className="absolute bottom-3 right-3 bg-[#3d5a48] text-white text-xs font-bold px-3 py-1 rounded-md shadow-xs">
                    ₹{parseFloat(cls.price).toFixed(2)}
                  </span>
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-gray-500">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#3d5a48]" /> {new Date(cls.date_time).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="bg-[#eef4f0] text-[#3d5a48] px-2 py-0.5 rounded font-medium">{cls.level}</span>
                  </div>

                  <h3
                    onClick={() => { setSelectedClassId(cls.id); setActivePage('classDetail'); }}
                    className="text-base font-serif font-bold text-[#2d4335] group-hover:text-[#4a6b5d] transition cursor-pointer"
                  >
                    {cls.title}
                  </h3>

                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                    {cls.description}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-gray-600 bg-[#f8faf9] p-2.5 rounded-xl border border-[#e8efea]">
                    <MapPin className="w-4 h-4 text-[#3d5a48] shrink-0" />
                    <span className="truncate">{cls.location_address}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-[#f0f4f1] mt-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={cls.instructor_detail?.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100'}
                    alt={cls.instructor_detail?.full_name}
                    className="w-7 h-7 rounded-full object-cover border border-[#3d5a48] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-gray-800 truncate">{cls.instructor_detail?.full_name || 'Instructor'}</p>
                    <p className="text-[10px] text-emerald-600 font-medium">{cls.seats_left} seats left</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => addToCart(cls)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1 ${
                      isInCart(cls.id)
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-[#eef4f0] text-[#3d5a48] hover:bg-[#e1ece4]'
                    }`}
                    title={isInCart(cls.id) ? "Already in Cart" : "Add Session to Cart"}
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
                    className="px-3.5 py-1.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-semibold rounded-xl transition shadow-xs cursor-pointer"
                  >
                    Book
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
