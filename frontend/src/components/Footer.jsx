import React from 'react';
import { Sparkles, Heart, Mail, Phone, MapPin, Share2, Globe, Compass } from 'lucide-react';

export default function Footer({ setActivePage }) {
  return (
    <footer className="bg-[#2a3c30] text-[#d6e3db] pt-12 pb-8 border-t border-[#3d5a48]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#e2c08d] text-[#2a3c30] flex items-center justify-center font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xl font-serif font-bold text-white tracking-wide">YogaConnect</span>
            </div>
            <p className="text-xs text-[#a8beae] leading-relaxed">
              Empowering wellness, mindful movement, and holistic healing through seamless class bookings, expert instructors, and a serene community space.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="w-8 h-8 rounded-full bg-[#395041] hover:bg-[#e2c08d] hover:text-[#2a3c30] flex items-center justify-center transition">
                <Globe className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-[#395041] hover:bg-[#e2c08d] hover:text-[#2a3c30] flex items-center justify-center transition">
                <Compass className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-[#395041] hover:bg-[#e2c08d] hover:text-[#2a3c30] flex items-center justify-center transition">
                <Share2 className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 border-b border-[#3d5a48] pb-1 inline-block">
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setActivePage('classes')} className="hover:text-[#e2c08d] transition cursor-pointer">
                  Browse Yoga Classes
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('instructors')} className="hover:text-[#e2c08d] transition cursor-pointer">
                  Our Instructors
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('blog')} className="hover:text-[#e2c08d] transition cursor-pointer">
                  Wellness Blog & Articles
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('bookings')} className="hover:text-[#e2c08d] transition cursor-pointer">
                  My Bookings
                </button>
              </li>
            </ul>
          </div>

          {/* Practice Types */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 border-b border-[#3d5a48] pb-1 inline-block">
              Class Styles
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="hover:text-[#e2c08d] cursor-pointer" onClick={() => setActivePage('classes')}>Vinyasa Flow</li>
              <li className="hover:text-[#e2c08d] cursor-pointer" onClick={() => setActivePage('classes')}>Yin Yoga & Restorative</li>
              <li className="hover:text-[#e2c08d] cursor-pointer" onClick={() => setActivePage('classes')}>Ashtanga Primary Series</li>
              <li className="hover:text-[#e2c08d] cursor-pointer" onClick={() => setActivePage('classes')}>Guided Meditation & Sound Bath</li>
              <li className="hover:text-[#e2c08d] cursor-pointer" onClick={() => setActivePage('classes')}>Pranayama Breathwork</li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 border-b border-[#3d5a48] pb-1 inline-block">
              Sanctuary Contact
            </h4>
            <ul className="space-y-2.5 text-xs text-[#a8beae]">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#e2c08d]" /> 108 Shanti Way, Tranquil Haven, CA
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#e2c08d]" /> +1 (800) YOGA-CONNECT
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#e2c08d]" /> support@yogaconnect.com
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#395041] pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-[#8ca493] gap-3">
          <p>© {new Date().getFullYear()} YogaConnect Application. Designed for Serenity and Health.</p>
          <div className="flex items-center gap-1">
            <span>Built with mindfulness and React + Django</span>
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
          </div>
        </div>
      </div>
    </footer>
  );
}
