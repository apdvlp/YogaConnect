import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Calendar, BookOpen, User, Shield, LogOut, Menu, X, Heart, Compass, LayoutDashboard } from 'lucide-react';

export default function Navbar({ activePage, setActivePage, onOpenAuth }) {
  const { user, logout, switchRole } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);


  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'classes', label: 'Classes' },
    { id: 'instructors', label: 'Instructors' },
    { id: 'blog', label: 'Blog' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (pageId) => {
    setActivePage(pageId);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#fdfbf7]/90 backdrop-blur-md border-b border-[#e2ece5] shadow-xs">
      {/* Top Notification / Role Switcher Banner */}
      <div className="bg-[#3d5a48] text-white text-xs py-1.5 px-4 text-center flex flex-wrap justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center gap-1.5 mx-auto sm:mx-0">
          <Sparkles className="w-3.5 h-3.5 text-[#e2c08d]" />
          <span>Welcome to YogaConnect - Streamline your practice & mind</span>
        </div>
        <div className="flex items-center gap-2 mx-auto sm:mx-0 mt-1 sm:mt-0">
          <span className="text-[#d0e1d4]">Switch Demo Role:</span>
          <div className="flex items-center bg-[#2d4335] rounded-full p-0.5 border border-[#527760]">
            <button
              onClick={() => switchRole('student')}
              className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition ${user?.role === 'student' ? 'bg-[#e2c08d] text-[#1e2d24] font-semibold' : 'text-gray-300 hover:text-white'}`}
            >
              Student
            </button>
            <button
              onClick={() => switchRole('instructor')}
              className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition ${user?.role === 'instructor' ? 'bg-[#e2c08d] text-[#1e2d24] font-semibold' : 'text-gray-300 hover:text-white'}`}
            >
              Instructor
            </button>
            <button
              onClick={() => switchRole('admin')}
              className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition ${user?.role === 'admin' ? 'bg-[#e2c08d] text-[#1e2d24] font-semibold' : 'text-gray-300 hover:text-white'}`}
            >
              Admin
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button onClick={() => handleNavClick('home')} className="flex items-center gap-2.5 group text-left cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-[#3d5a48] text-white flex items-center justify-center shadow-md group-hover:scale-105 transition">
              <Sparkles className="w-5 h-5 text-[#e2c08d]" />
            </div>
            <div>
              <span className="text-xl font-serif font-bold text-[#2d4335] tracking-tight block">YogaConnect</span>
              <span className="text-[10px] text-[#667b68] tracking-widest uppercase block -mt-1 font-medium">Serenity & Community</span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                  activePage === item.id
                    ? 'bg-[#eef4f0] text-[#3d5a48] font-semibold shadow-xs'
                    : 'text-[#4a5568] hover:text-[#3d5a48] hover:bg-[#f4f7f5]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right User Controls */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                {user.role === 'admin' && (
                  <button
                    onClick={() => handleNavClick('admin')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      activePage === 'admin'
                        ? 'bg-[#3d5a48] text-white'
                        : 'bg-[#eef4f0] text-[#3d5a48] hover:bg-[#e1ece4]'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Admin Dashboard
                  </button>
                )}

                {(user.role === 'student' || user.role === 'instructor') && (
                  <button
                    onClick={() => handleNavClick('bookings')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                      activePage === 'bookings'
                        ? 'bg-[#3d5a48] text-white'
                        : 'bg-[#eef4f0] text-[#3d5a48] hover:bg-[#e1ece4]'
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    My Bookings
                  </button>
                )}

                {/* Profile Pill Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1 pr-3 rounded-full border border-[#d8e4dc] hover:border-[#a3b899] bg-white transition cursor-pointer"
                  >
                    <img
                      src={user.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100'}
                      alt={user.first_name}
                      className="w-7 h-7 rounded-full object-cover border border-[#3d5a48]"
                    />
                    <span className="text-xs font-semibold text-[#2d4335]">
                      {user.first_name || user.username}
                    </span>
                    <span className="text-[10px] bg-[#eef4f0] text-[#3d5a48] px-1.5 py-0.5 rounded capitalize font-medium">
                      {user.role}
                    </span>
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-[#e2ece5] py-2 z-50 animate-fadeIn">
                      <div className="px-4 py-2 border-b border-[#f0f4f1]">
                        <p className="text-xs font-semibold text-[#2d4335]">{user.first_name} {user.last_name}</p>
                        <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
                      </div>
                      <button
                        onClick={() => handleNavClick('profile')}
                        className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-[#f5f8f6] flex items-center gap-2 cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-[#3d5a48]" /> Edit Profile
                      </button>
                      <button
                        onClick={() => handleNavClick('bookings')}
                        className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-[#f5f8f6] flex items-center gap-2 cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5 text-[#3d5a48]" /> Booking History
                      </button>
                      <div className="border-t border-[#f0f4f1] my-1"></div>
                      <button
                        onClick={() => { logout(); setUserDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenAuth}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[#3d5a48] border border-[#3d5a48] hover:bg-[#eef4f0] transition cursor-pointer"
                >
                  Sign In / Create Account
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-600 hover:text-[#3d5a48] hover:bg-[#eef4f0] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#e2ece5] bg-[#fdfbf7] px-4 pt-2 pb-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                activePage === item.id
                  ? 'bg-[#3d5a48] text-white font-semibold'
                  : 'text-gray-700 hover:bg-[#eef4f0]'
              }`}
            >
              {item.label}
            </button>
          ))}
          {user?.role === 'admin' && (
            <button
              onClick={() => handleNavClick('admin')}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold bg-[#e2c08d] text-[#2d4335] mt-2 cursor-pointer"
            >
              Admin Dashboard
            </button>
          )}
          <button
            onClick={() => handleNavClick('bookings')}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#3d5a48] bg-[#eef4f0] mt-1 cursor-pointer"
          >
            My Bookings
          </button>
        </div>
      )}
    </header>
  );
}
