import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, Mail, Phone, MapPin, Clock, ArrowUp,
  ShieldCheck, Award, Send, CheckCircle2, Lock, Heart
} from 'lucide-react';

export default function Footer({ setActivePage }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subError, setSubError] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    setSubError('');
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email || !emailRegex.test(email.trim())) {
      setSubError('Please enter a valid email address.');
      return;
    }
    setSubscribed(true);
    setEmail('');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#1c2b20] text-[#d6e3db] border-t border-[#2e4334] safe-bottom relative overflow-hidden">
      {/* Decorative Subtle Accent Gradient */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#e2c08d]/60 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8 space-y-12">
        {/* SECTION 1: NEWSLETTER BANNER */}
        <div className="bg-[#243729] rounded-3xl p-6 sm:p-8 border border-[#344d3b] shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center lg:text-left max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e2c08d]/15 text-[#e2c08d] text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Sanctuary Circle Journal
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-white tracking-wide">
              Embrace Stillness & Mindful Living
            </h3>
            <p className="text-xs text-[#a3bfa9] leading-relaxed">
              Subscribe to receive weekly guided meditations, seasonal class schedules, wellness recipes, and exclusive retreat invites.
            </p>
          </div>

          <div className="w-full lg:w-auto min-w-[320px]">
            {subscribed ? (
              <div className="bg-[#1c2b20] border border-emerald-500/40 text-emerald-300 px-5 py-3.5 rounded-2xl text-xs flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Thank you for subscribing! Mindful reflections are on their way. 🌿</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex items-center bg-[#1c2b20] border border-[#3d5a48] rounded-2xl p-1.5 focus-within:border-[#e2c08d] transition shadow-inner">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address..."
                    className="flex-1 bg-transparent px-3 py-2 text-xs text-white placeholder-[#789580] focus:outline-none"
                    aria-label="Email Address for Newsletter"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#e2c08d] hover:bg-[#d4b079] text-[#1c2b20] font-bold text-xs rounded-xl transition flex items-center gap-1.5 shrink-0 shadow-sm cursor-pointer hover:scale-[1.02] active:scale-95"
                  >
                    <span>Subscribe</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                {subError && (
                  <p className="text-[11px] text-rose-300 pl-2">{subError}</p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* SECTION 2: 4-COLUMN FOOTER NAVIGATION */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand & Philosophy */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#e2c08d] text-[#1c2b20] flex items-center justify-center font-bold shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-2xl font-serif font-bold text-white tracking-wide">
                YogaConnect
              </span>
            </div>
            <p className="text-xs text-[#a3bfa9] leading-relaxed">
              A certified sanctuary committed to mindful movement, breathwork, and holistic wellness. Empowering practitioners of every level through authentic teachings and expert guidance.
            </p>
            <div className="pt-2 space-y-2">
              <div className="flex items-center gap-2 text-[11px] text-[#e2c08d]">
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>Yoga Alliance Registered School (RYS-500)</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#a3bfa9]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Verified SSL Secure Booking Platform</span>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4 border-b border-[#2e4334] pb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e2c08d]"></span>
              Sanctuary Navigation
            </h4>
            <ul className="space-y-2.5 text-xs text-[#a3bfa9]">
              <li>
                <Link to="/classes" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5">
                  Browse Scheduled Classes
                </Link>
              </li>
              <li>
                <Link to="/instructors" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5">
                  Meet Our Instructors
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5 font-semibold text-white">
                  My Class Bookings
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5">
                  Wellness Articles & Guides
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5">
                  Member Profile & Settings
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5">
                  About Our Sanctuary
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Practice Styles */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4 border-b border-[#2e4334] pb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e2c08d]"></span>
              Practice Styles
            </h4>
            <ul className="space-y-2.5 text-xs text-[#a3bfa9]">
              <li>
                <Link to="/classes" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5">
                  Vinyasa Dynamic Flow
                </Link>
              </li>
              <li>
                <Link to="/classes" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5">
                  Yin Yoga & Deep Stretch
                </Link>
              </li>
              <li>
                <Link to="/classes" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5">
                  Ashtanga Primary Series
                </Link>
              </li>
              <li>
                <Link to="/classes" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5">
                  Guided Meditation & Sound Bath
                </Link>
              </li>
              <li>
                <Link to="/classes" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5">
                  Pranayama & Breath Sanctuary
                </Link>
              </li>
              <li>
                <Link to="/classes" className="hover:text-[#e2c08d] hover:translate-x-1 transition-all inline-block py-0.5">
                  Private 1-on-1 Sessions
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Hours */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4 border-b border-[#2e4334] pb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e2c08d]"></span>
              Sanctuary Contact
            </h4>
            <ul className="space-y-3 text-xs text-[#a3bfa9]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#e2c08d] shrink-0 mt-0.5" />
                <span>108 Shanti Way, Tranquil Haven, CA 90210</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#e2c08d] shrink-0" />
                <span>+1 (800) YOGA-CONNECT</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#e2c08d] shrink-0" />
                <span>support@yogaconnect.com</span>
              </li>
              <li className="flex items-start gap-2.5 pt-1">
                <Clock className="w-4 h-4 text-[#e2c08d] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Daily Studio Hours:</p>
                  <p className="text-[11px] text-[#8ea894]">Monday – Sunday: 6:00 AM – 9:00 PM IST</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* SECTION 3: BOTTOM BAR WITH LEGAL & CONTROLS */}
        <div className="border-t border-[#2a3d2e] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8ea894]">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <p>© {new Date().getFullYear()} YogaConnect Sanctuary Inc. All rights reserved.</p>
          </div>

          <div className="flex items-center gap-4 flex-wrap justify-center">
            <Link to="/about" className="hover:text-[#e2c08d] transition">Privacy Policy</Link>
            <span>•</span>
            <Link to="/about" className="hover:text-[#e2c08d] transition">Terms of Service</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-[#e2c08d] transition">Contact Us</Link>
            <span>•</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-[#e2c08d] hover:underline transition font-semibold"
              title="Studio Administrator Portal"
            >
              <Lock className="w-3 h-3" />
              <span>Admin Portal</span>
            </Link>
          </div>

          <button
            onClick={scrollToTop}
            title="Scroll to Top"
            className="w-8 h-8 rounded-full bg-[#243729] hover:bg-[#e2c08d] hover:text-[#1c2b20] border border-[#344d3b] flex items-center justify-center transition cursor-pointer text-[#a3bfa9] hover:scale-110 active:scale-95 shadow-sm"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
