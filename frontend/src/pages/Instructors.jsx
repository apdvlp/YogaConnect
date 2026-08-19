import React, { useState, useEffect } from 'react';
import { instructorsService, classesService } from '../services/api';
import { Star, Award, Calendar, Clock, MapPin, ArrowRight } from 'lucide-react';

export default function Instructors({ setSelectedClassId, setActivePage, onBookClass }) {
  const [instructors, setInstructors] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([instructorsService.getAll(), classesService.getAll()])
      .then(([instData, clsData]) => {
        setInstructors(instData);
        setClasses(clsData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#4a6b5d] bg-[#eef4f0] px-3 py-1 rounded-full">
          Master Teachers
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#2d4335]">
          Guided by Passionate, Certified Instructors
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 font-light leading-relaxed">
          Our teachers bring decades of traditional yoga study, anatomical precision, and compassionate mindfulness to every session.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-xs text-gray-500">Loading instructor profiles...</div>
      ) : (
        <div className="space-y-12">
          {instructors.map((inst) => {
            const instClasses = classes.filter((c) => c.instructor === inst.id || c.instructor_detail?.id === inst.id);
            return (
              <div
                key={inst.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2ece5] shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                {/* Instructor Info */}
                <div className="lg:col-span-4 text-center lg:text-left space-y-4 border-b lg:border-b-0 lg:border-r border-[#e2ece5] pb-6 lg:pb-0 lg:pr-6">
                  <img
                    src={inst.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300'}
                    alt={inst.full_name}
                    className="w-32 h-32 rounded-full object-cover mx-auto lg:mx-0 border-4 border-[#3d5a48] shadow-sm"
                  />
                  <div>
                    <h2 className="text-2xl font-serif font-bold text-[#2d4335]">{inst.full_name}</h2>
                    <p className="text-xs font-semibold text-[#4a6b5d] mt-1">{inst.expertise}</p>
                    <div className="flex items-center justify-center lg:justify-start gap-1 text-amber-500 text-xs font-bold mt-2">
                      <Star className="w-4 h-4 fill-amber-400" /> {inst.rating} / 5.0 Rating
                    </div>
                  </div>

                  <div className="flex items-center justify-center lg:justify-start gap-2 text-xs text-gray-500">
                    <Award className="w-4 h-4 text-[#3d5a48]" />
                    <span>{inst.experience_years}+ Years Teaching Experience</span>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed font-light">
                    {inst.bio}
                  </p>
                </div>

                {/* Classes Taught by Instructor */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-serif font-bold text-[#2d4335] uppercase tracking-wider">
                      Classes Taught by {inst.full_name} ({instClasses.length})
                    </h3>
                  </div>

                  {instClasses.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No upcoming classes currently scheduled for this instructor.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {instClasses.map((cls) => (
                        <div key={cls.id} className="bg-[#f8faf9] rounded-2xl p-4 border border-[#e2ece5] space-y-3 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between text-[11px] text-gray-500">
                              <span className="font-semibold text-[#3d5a48]">{cls.class_type}</span>
                              <span>${parseFloat(cls.price).toFixed(2)}</span>
                            </div>
                            <h4
                              onClick={() => { setSelectedClassId(cls.id); setActivePage('classDetail'); }}
                              className="text-sm font-semibold text-[#2d4335] hover:text-[#4a6b5d] transition cursor-pointer mt-1"
                            >
                              {cls.title}
                            </h4>
                            <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-2">
                              <Calendar className="w-3.5 h-3.5 text-[#3d5a48]" />
                              <span>{new Date(cls.date_time).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </div>

                          <button
                            onClick={() => onBookClass(cls)}
                            className="w-full py-1.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-semibold rounded-xl transition cursor-pointer shadow-xs"
                          >
                            Book Session
                          </button>
                        </div>
                      ))}
                    </div>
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
