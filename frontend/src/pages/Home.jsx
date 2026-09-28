import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { classesService, instructorsService, blogService } from '../services/api';
import { useCart } from '../context/CartContext';
import SafeImage from '../components/SafeImage';
import { Sparkles, Calendar, Search, ArrowRight, ShieldCheck, ShoppingCart, Check, Star, Clock, Heart } from 'lucide-react';

export default function Home({ setActivePage, setSelectedClassId, setSelectedBlogId, onBookClass }) {
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();
  const [featuredClasses, setFeaturedClasses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [recentArticles, setRecentArticles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');

  useEffect(() => {
    const params = selectedType !== 'All' ? { type: selectedType } : {};
    classesService.getAll(params)
      .then((data) => setFeaturedClasses(Array.isArray(data) ? data : []))
      .catch((err) => { console.error(err); setFeaturedClasses([]); });
  }, [selectedType]);

  useEffect(() => {
    instructorsService.getAll()
      .then((data) => setInstructors(Array.isArray(data) ? data.slice(0, 3) : []))
      .catch((err) => { console.error(err); setInstructors([]); });
    blogService.getAll()
      .then((data) => setRecentArticles(Array.isArray(data) ? data.slice(0, 3) : []))
      .catch((err) => { console.error(err); setRecentArticles([]); });
  }, []);

  const categories = ['All', 'Vinyasa', 'Yin', 'Hatha', 'Ashtanga', 'Meditation'];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      navigate(`/classes?search=${encodeURIComponent(query)}`);
    } else {
      navigate('/classes');
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#eef4f0] via-[#fdfbf7] to-[#fdfbf7] pt-12 pb-20 px-4 sm:px-6 lg:px-8 border-b border-[#e2ece5]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-[#e2c08d]/30 text-[#66502e] px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide">
              <Sparkles className="w-4 h-4 text-[#8a6b38]" /> Your Sanctuary for Mindful Movement & Peace
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-extrabold text-[#2d4335] leading-tight">
              Reconnect with Your Body, <span className="italic text-[#4a6b5d] underline decoration-[#e2c08d]">Breath & Inner Calm</span>
            </h1>

            <p className="text-base sm:text-lg text-[#55695c] max-w-2xl mx-auto lg:mx-0 font-light leading-relaxed">
              Book online & in-studio yoga sessions with certified world-class instructors. Explore specialized Vinyasa, Yin, Ashtanga, and Meditation practices tailored to all skill levels.
            </p>

            {/* Quick Search Box */}
            <form onSubmit={handleSearchSubmit} className="bg-white p-2.5 rounded-2xl shadow-lg border border-[#d8e4dc] flex flex-col sm:flex-row items-center gap-2 max-w-xl mx-auto lg:mx-0">
              <div className="flex items-center gap-2 px-3 py-2 flex-1 w-full">
                <Search className="w-5 h-5 text-[#4a6b5d]" />
                <input
                  type="text"
                  placeholder="Search class style (e.g. Vinyasa, Yin)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-transparent focus:outline-none text-gray-800"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                Explore Classes <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-4 text-xs text-[#55695c]">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-[#3d5a48]" /> Verified Instructors</span>
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-[#3d5a48]" /> Flexible Schedules</span>
              <span className="flex items-center gap-1.5"><Heart className="w-4 h-4 text-[#3d5a48]" /> 100% Satisfaction Guarantee</span>
            </div>
          </div>

          {/* Hero Visual Image Grid */}
          <div className="lg:col-span-5 relative">
            <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
              <SafeImage
                src="https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&auto=format&fit=crop&q=80"
                alt="Yoga Practice"
                className="w-full h-[420px] object-cover hover:scale-105 transition duration-700"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-white/50 shadow-lg flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#2d4335]">Morning Sunrise Flow</p>
                  <p className="text-[11px] text-gray-500">Live Studio & Virtual Stream</p>
                </div>
                <span className="bg-[#3d5a48] text-white text-[11px] font-bold px-3 py-1 rounded-full">
                  ₹22.00
                </span>
              </div>
            </div>
            {/* Background Accent Pill */}
            <div className="absolute -top-6 -right-6 w-72 h-72 bg-[#e2c08d]/20 rounded-full blur-2xl -z-10"></div>
          </div>
        </div>
      </section>

      {/* Class Category Pills Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2d4335]">Explore Class Styles</h2>
            <p className="text-xs text-gray-500 mt-1">Discover structured yoga traditions for your mind and body</p>
          </div>
          <button
            onClick={() => setActivePage('classes')}
            className="text-xs font-semibold text-[#3d5a48] hover:text-[#2d4335] flex items-center gap-1 cursor-pointer self-start sm:self-auto touch-target"
          >
            View Full Schedule <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedType(cat)}
              className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer touch-target ${
                selectedType === cat
                  ? 'bg-[#3d5a48] text-white shadow-md'
                  : 'bg-white text-gray-700 border border-[#d8e4dc] hover:bg-[#eef4f0]'
              }`}
            >
              {cat === 'All' ? 'All Styles' : `${cat} Yoga`}
            </button>
          ))}
        </div>
      </section>

      {/* Featured Yoga Classes Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#4a6b5d]">
            {selectedType === 'All' ? 'Upcoming Sessions' : `${selectedType} Yoga Practices`}
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2d4335] mt-1">
            {selectedType === 'All' ? 'Featured Yoga Classes' : `${selectedType} Yoga Classes`}
          </h2>
          <p className="text-xs text-gray-500 mt-2">
            {selectedType === 'All'
              ? 'Reserve your spot in our top-rated upcoming online and studio sessions.'
              : `Explore and book available ${selectedType} sessions directly.`}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {featuredClasses.map((cls) => (
            <div key={cls.id} className="bg-white rounded-2xl overflow-hidden border border-[#e2ece5] shadow-xs hover:shadow-xl transition duration-300 flex flex-col group hover-elevate">
              <div className="relative h-44 sm:h-48 overflow-hidden">
                <SafeImage
                  src={cls.image_url}
                  alt={cls.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-[#3d5a48] text-[11px] font-bold px-2.5 py-1 rounded-md shadow-xs">
                  {cls.class_type}
                </span>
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

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-gray-500 mb-2">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#3d5a48]" /> {cls.duration_minutes} mins</span>
                    <span className="bg-[#eef4f0] text-[#3d5a48] px-2 py-0.5 rounded font-medium">{cls.level}</span>
                  </div>
                  <h3
                    onClick={() => { setSelectedClassId(cls.id); setActivePage('classDetail'); }}
                    className="text-base font-serif font-bold text-[#2d4335] line-clamp-1 group-hover:text-[#4a6b5d] transition cursor-pointer"
                  >
                    {cls.title}
                  </h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mt-1.5 leading-relaxed">
                    {cls.description}
                  </p>
                </div>

                <div className="border-t border-[#f0f4f1] pt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <SafeImage
                      src={cls.instructor_detail?.profile_image}
                      alt={cls.instructor_detail?.full_name}
                      isAvatar={true}
                      className="w-7 h-7 rounded-full object-cover border border-[#3d5a48] shrink-0"
                    />
                    <span className="text-xs font-semibold text-gray-700 truncate">{cls.instructor_detail?.full_name || 'Instructor'}</span>
                  </div>
                  <button
                    onClick={() => onBookClass(cls)}
                    className="px-3.5 py-1.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-semibold rounded-lg transition cursor-pointer shadow-xs shrink-0"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Instructor Highlights */}
      <section className="bg-[#f4f7f5] py-12 sm:py-16 border-y border-[#e2ece5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#4a6b5d]">Expert Masters</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2d4335] mt-1">Meet Our Dedicated Instructors</h2>
            <p className="text-xs text-gray-500 mt-2">Certified practitioners with years of experience guiding students toward physical and mental harmony.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {instructors.map((inst) => (
              <div key={inst.id} className="bg-white rounded-3xl p-6 text-center border border-[#e2ece5] shadow-xs hover:shadow-xl transition duration-300 flex flex-col justify-between group hover-elevate">
                <div className="space-y-3">
                  <div className="relative inline-block">
                    <SafeImage
                      src={inst.profile_image}
                      alt={inst.full_name}
                      isAvatar={true}
                      className="w-24 h-24 rounded-full object-cover mx-auto border-4 border-[#3d5a48] shadow-md group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute bottom-0 right-0 bg-[#e2c08d] text-[#2d4335] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                      {inst.experience_years}+ Yrs
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-serif font-bold text-[#2d4335]">{inst.full_name}</h3>
                    <span className="inline-block bg-[#eef4f0] text-[#3d5a48] text-[11px] font-semibold px-2.5 py-0.5 rounded-full mt-1">
                      {inst.expertise}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed px-2">{inst.bio}</p>
                </div>
                <button
                  onClick={() => setActivePage('instructors')}
                  className="mt-5 w-full py-2.5 border border-[#3d5a48] text-[#3d5a48] hover:bg-[#3d5a48] hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer shadow-xs touch-target"
                >
                  View Profile & Classes
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Blog Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2d4335]">Latest Wellness Insights</h2>
            <p className="text-xs text-gray-500 mt-1">Articles on pranayama, posture alignment, and holistic health</p>
          </div>
          <button
            onClick={() => setActivePage('blog')}
            className="text-xs font-semibold text-[#3d5a48] hover:text-[#2d4335] flex items-center gap-1 cursor-pointer self-start sm:self-auto touch-target"
          >
            Read All Articles <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {recentArticles.map((art) => (
            <div
              key={art.id}
              onClick={() => { setSelectedBlogId(art.id); setActivePage('blogDetail'); }}
              className="bg-white rounded-2xl overflow-hidden border border-[#e2ece5] shadow-xs hover:shadow-lg transition cursor-pointer group hover-elevate"
            >
              <div className="h-44 overflow-hidden">
                <SafeImage
                  src={art.image_url}
                  alt={art.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-5 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#4a6b5d] bg-[#eef4f0] px-2 py-0.5 rounded">
                  {art.category}
                </span>
                <h3 className="text-base font-serif font-bold text-[#2d4335] group-hover:text-[#4a6b5d] transition line-clamp-1">
                  {art.title}
                </h3>
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                  {art.excerpt}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
