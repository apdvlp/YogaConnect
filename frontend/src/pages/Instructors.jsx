import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { instructorsService, classesService } from '../services/api';
import { Calendar, ArrowRight, Video, MapPin, Sparkles, Award } from 'lucide-react';

export default function Instructors({ setSelectedClassId, setActivePage, onBookClass }) {
  const [instructors, setInstructors] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([instructorsService.getAll(), classesService.getAll()])
      .then(([instData, clsData]) => {
        setInstructors(Array.isArray(instData) ? instData : []);
        setClasses(Array.isArray(clsData) ? clsData : []);
      })
      .catch((err) => {
        console.error(err);
        setInstructors([]);
        setClasses([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-fadeIn">
      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-[#3d5a48] bg-[#eef4f0] px-4 py-1.5 rounded-full border border-[#cbe4d7] inline-flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5" /> Certified Master Guides
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#2d4335] tracking-tight">
          Meet Our Dedicated Instructors
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 font-light leading-relaxed max-w-2xl mx-auto">
          Passionate mindfulness practitioners bringing decades of anatomical precision, traditional study, and holistic wellness to every session.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-20 text-xs text-gray-500">Loading master instructor roster...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {instructors.map((inst) => {
            const instClasses = classes.filter(
              (c) => c.instructor === inst.id || c.instructor_detail?.id === inst.id
            );
            // Show only 2 to 3 classes per instructor card
            const sampleClasses = instClasses.slice(0, 3);

            return (
              <div
                key={inst.id}
                className="bg-white rounded-3xl p-6 border border-[#e2ece5] shadow-xs hover:shadow-xl transition duration-300 flex flex-col justify-between group relative"
              >
                {/* READ MORE CORNER BADGE */}
                <Link
                  to={`/instructors/${inst.id}`}
                  className="absolute top-4 right-4 text-xs font-bold text-[#3d5a48] hover:text-white bg-[#eef4f0] hover:bg-[#3d5a48] px-3 py-1.5 rounded-full transition duration-200 flex items-center gap-1 z-10 cursor-pointer shadow-2xs"
                  title="Read full bio & view all sessions"
                >
                  Read More <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <div className="space-y-5 pt-2">
                  {/* Card Avatar & Experience */}
                  <div className="relative text-center">
                    <img
                      src={inst.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300'}
                      alt={inst.full_name}
                      className="w-24 h-24 rounded-full object-cover mx-auto border-4 border-[#3d5a48] shadow-md group-hover:scale-105 transition duration-500"
                    />
                    <span className="inline-block mt-2.5 bg-[#e2c08d] text-[#2d4335] text-[10px] font-extrabold px-3 py-0.5 rounded-full shadow-2xs uppercase tracking-wider">
                      {inst.experience_years}+ Years Exp
                    </span>
                  </div>

                  {/* Instructor Name & Specialty */}
                  <div className="text-center space-y-1.5">
                    <Link to={`/instructors/${inst.id}`} className="hover:underline">
                      <h2 className="text-xl font-serif font-bold text-[#2d4335]">{inst.full_name}</h2>
                    </Link>
                    <span className="inline-block bg-[#eef4f0] text-[#3d5a48] text-xs font-semibold px-3 py-1 rounded-full border border-[#d8e4dc]">
                      {inst.expertise}
                    </span>
                  </div>

                  {/* Clean Bio Snippet */}
                  <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 text-center px-1">
                    {inst.bio}
                  </p>

                  {/* Sample Classes Preview */}
                  <div className="border-t border-[#f0f4f1] pt-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-gray-600">
                      <span>Sessions Preview</span>
                      <span className="text-[#3d5a48] font-bold bg-[#eef4f0] px-2 py-0.5 rounded-full">{instClasses.length} Available</span>
                    </div>

                    {sampleClasses.length === 0 ? (
                      <p className="text-[11px] text-gray-400 italic text-center py-2">No upcoming sessions scheduled</p>
                    ) : (
                      <div className="space-y-2">
                        {sampleClasses.map((cls) => (
                          <div
                            key={cls.id}
                            className="bg-[#f8faf9] rounded-xl p-2.5 border border-[#e8efea] flex items-center justify-between text-xs hover:bg-[#eef4f0] transition cursor-pointer"
                            onClick={() => { setSelectedClassId(cls.id); setActivePage('classDetail'); }}
                          >
                            <div className="min-w-0 pr-2">
                              <div className="flex items-center gap-1.5">
                                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded text-white ${
                                  cls.location_type === 'Online' ? 'bg-blue-600' : 'bg-emerald-700'
                                }`}>
                                  {cls.location_type === 'Online' ? 'Online 💻' : 'Studio 🧘'}
                                </span>
                                <p className="font-semibold text-[#2d4335] truncate">{cls.title}</p>
                              </div>
                              <p className="text-[10px] text-gray-500 mt-0.5">
                                {new Date(cls.date_time).toLocaleDateString([], { month: 'short', day: 'numeric' })} • ₹{parseFloat(cls.price).toFixed(2)}
                              </p>
                            </div>
                            <button
                              onClick={(e) => { e.stopPropagation(); onBookClass(cls); }}
                              className="px-3 py-1 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-[10px] font-semibold rounded-lg shrink-0 transition cursor-pointer shadow-2xs"
                            >
                              Book
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Action Button */}
                <Link
                  to={`/instructors/${inst.id}`}
                  className="w-full mt-5 py-2.5 bg-[#eef4f0] hover:bg-[#3d5a48] text-[#3d5a48] hover:text-white text-xs font-semibold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  View Profile & All {instClasses.length} Sessions <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
