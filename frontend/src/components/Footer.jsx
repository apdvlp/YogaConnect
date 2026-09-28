import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, Mail, Phone, MapPin, Share2, Globe, Compass } from 'lucide-react';

export default function Footer({ setActivePage }) {
  return (
    <footer className="bg-[#2a3c30] text-[#d6e3db] pt-12 pb-8 border-t border-[#3d5a48] safe-bottom">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Brand Col */}
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#e2c08d] text-[#2a3c30] flex items-center justify-center font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xl font-serif font-bold text-white tracking-wide">YogaConnect</span>
            </div>
            <p className="text-xs text-[#a8beae] leading-relaxed max-w-sm">
              Empowering wellness, mindful movement, and holistic healing through seamless class bookings, expert instructors, and a serene community space.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-[#395041] hover:bg-[#e2c08d] hover:text-[#2a3c30] flex items-center justify-center transition"
                aria-label="YogaConnect Website"
              >
                <Globe className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-[#395041] hover:bg-[#e2c08d] hover:text-[#2a3c30] flex items-center justify-center transition"
                aria-label="Explore Sanctuaries"
              >
                <Compass className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-[#395041] hover:bg-[#e2c08d] hover:text-[#2a3c30] flex items-center justify-center transition"
                aria-label="Share YogaConnect"
              >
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
                <Link to="/classes" className="hover:text-[#e2c08d] transition cursor-pointer block py-0.5">
                  Browse Yoga Classes
                </Link>
              </li>
              <li>
                <Link to="/instructors" className="hover:text-[#e2c08d] transition cursor-pointer block py-0.5">
                  Our Instructors
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#e2c08d] transition cursor-pointer block py-0.5">
                  Wellness Blog & Articles
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="hover:text-[#e2c08d] transition cursor-pointer block py-0.5">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#e2c08d] transition cursor-pointer block py-0.5">
                  About Our Sanctuary
                </Link>
              </li>
            </ul>
          </div>

          {/* Practice Types */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 border-b border-[#3d5a48] pb-1 inline-block">
              Class Styles
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/classes" className="hover:text-[#e2c08d] transition cursor-pointer block py-0.5">Vinyasa Flow</Link></li>
              <li><Link to="/classes" className="hover:text-[#e2c08d] transition cursor-pointer block py-0.5">Yin Yoga & Restorative</Link></li>
              <li><Link to="/classes" className="hover:text-[#e2c08d] transition cursor-pointer block py-0.5">Ashtanga Primary Series</Link></li>
              <li><Link to="/classes" className="hover:text-[#e2c08d] transition cursor-pointer block py-0.5">Guided Meditation & Sound Bath</Link></li>
              <li><Link to="/classes" className="hover:text-[#e2c08d] transition cursor-pointer block py-0.5">Pranayama Breathwork</Link></li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 border-b border-[#3d5a48] pb-1 inline-block">
              Sanctuary Contact
            </h4>
            <ul className="space-y-2.5 text-xs text-[#a8beae]">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#e2c08d] shrink-0" />
                <span>108 Shanti Way, Tranquil Haven, CA</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#e2c08d] shrink-0" />
                <span>+1 (800) YOGA-CONNECT</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#e2c08d] shrink-0" />
                <span>support@yogaconnect.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#395041] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#a8beae]">
          <p>© {new Date().getFullYear()} YogaConnect Sanctuary. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-[#e2c08d] transition">Privacy Policy</Link>
            <span>•</span>
            <Link to="/about" className="hover:text-[#e2c08d] transition">Terms of Service</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-[#e2c08d] transition">Contact Us</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
