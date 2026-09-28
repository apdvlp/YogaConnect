import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  Sparkles,
  Calendar,
  User,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  ShoppingCart,
  LogIn,
  ChevronRight,
  BookOpen,
  HelpCircle,
  Mail,
  Flame
} from 'lucide-react';
import defaultAvatar from '../assets/default-avatar.png';

export default function Navbar({ setActivePage, onOpenAuth }) {
  const { user, logout, defaultAvatar: ctxDefaultAvatar } = useAuth();
  const { cartCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const activeAvatar = user?.avatar_url || ctxDefaultAvatar || defaultAvatar;

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/classes', label: 'Classes' },
    { path: '/instructors', label: 'Instructors' },
    { path: '/blog', label: 'Blog' },
    { path: '/about', label: 'About' },
    { path: '/contact', label: 'Contact' },
  ];

  const isNavActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  // Close drawer on route navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile menu is active & listen to Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[#fdfbf7]/95 backdrop-blur-md border-b border-[#e2ece5] shadow-xs">
      {/* Top Notification Announcement Banner */}
      <div className="bg-[#3d5a48] text-white text-[11px] sm:text-xs py-1.5 px-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-1.5">
          <div className="flex items-center gap-1.5 mx-auto sm:mx-0 text-center sm:text-left">
            <Sparkles className="w-3.5 h-3.5 text-[#e2c08d] shrink-0" />
            <span className="font-light tracking-wide">
              Welcome to YogaConnect - Streamline your practice & mind
            </span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-[10px] text-[#d0e1d4]">
            <span className="bg-[#2d4335] text-[#e2c08d] px-2.5 py-0.5 rounded-full border border-[#527760] font-medium">
              Live Studio & Online Streams
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          {/* Brand Logo */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 sm:gap-2.5 group text-left cursor-pointer shrink-0 touch-target"
            aria-label="YogaConnect Home"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#3d5a48] text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-200">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#e2c08d]" />
            </div>
            <div className="leading-none">
              <span className="text-lg sm:text-xl font-serif font-bold text-[#2d4335] tracking-tight block">
                YogaConnect
              </span>
              <span className="text-[9px] sm:text-[10px] text-[#667b68] tracking-widest uppercase block font-medium mt-0.5">
                Serenity & Community
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (Visible on Large screens ≥1024px) */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2" aria-label="Main Navigation">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-2 rounded-xl text-xs xl:text-sm font-medium transition duration-150 cursor-pointer ${
                  isNavActive(item.path)
                    ? 'bg-[#eef4f0] text-[#3d5a48] font-semibold shadow-2xs'
                    : 'text-[#4a5568] hover:text-[#3d5a48] hover:bg-[#f4f7f5]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Shopping Cart Button - ALWAYS VISIBLE across all devices */}
            <Link
              to="/cart"
              className={`relative flex items-center justify-center w-10 h-10 rounded-xl transition-all cursor-pointer touch-target ${
                location.pathname.startsWith('/cart')
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'text-[#3d5a48] hover:bg-[#eef4f0]'
              }`}
              title="Shopping Cart"
              aria-label={`Shopping cart with ${cartCount} items`}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center shadow-xs animate-fadeIn">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Desktop-Only User Profile & Session Controls (≥1024px) */}
            <div className="hidden lg:flex items-center gap-2.5">
              {user ? (
                <>
                  <Link
                    to="/bookings"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      location.pathname.startsWith('/bookings')
                        ? 'bg-[#3d5a48] text-white shadow-2xs'
                        : 'bg-[#eef4f0] text-[#3d5a48] hover:bg-[#e1ece4]'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    My Bookings
                  </Link>

                  {/* Profile Pill Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      className="flex items-center gap-2 p-1 pr-3 rounded-full border border-[#d8e4dc] hover:border-[#a3b899] bg-white transition cursor-pointer shadow-2xs"
                      aria-expanded={userDropdownOpen}
                    >
                      <img
                        src={activeAvatar}
                        alt={user.first_name || 'User'}
                        className="w-7 h-7 rounded-full object-cover border border-[#3d5a48]"
                      />
                      <span className="text-xs font-semibold text-[#2d4335] max-w-[100px] truncate">
                        {user.first_name || user.username}
                      </span>
                      <span className="text-[10px] bg-[#eef4f0] text-[#3d5a48] px-1.5 py-0.5 rounded capitalize font-medium">
                        {user.role}
                      </span>
                    </button>

                    {userDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#e2ece5] py-2 z-50 animate-slideDown">
                        <div className="px-4 py-2.5 border-b border-[#f0f4f1] flex items-center gap-2.5">
                          <img
                            src={activeAvatar}
                            alt="Profile"
                            className="w-9 h-9 rounded-full border border-[#3d5a48] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#2d4335] truncate">
                              {user.first_name} {user.last_name}
                            </p>
                            <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
                          </div>
                        </div>

                        {user?.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setUserDropdownOpen(false)}
                            className="w-full text-left px-4 py-2 text-xs text-[#3d5a48] font-semibold hover:bg-[#f5f8f6] flex items-center gap-2 cursor-pointer"
                          >
                            <LayoutDashboard className="w-3.5 h-3.5 text-[#3d5a48]" /> Admin Dashboard
                          </Link>
                        )}

                        <Link
                          to="/cart"
                          onClick={() => setUserDropdownOpen(false)}
                          className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-[#f5f8f6] flex items-center justify-between cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <ShoppingCart className="w-3.5 h-3.5 text-[#3d5a48]" /> My Cart
                          </span>
                          {cartCount > 0 && (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                              {cartCount}
                            </span>
                          )}
                        </Link>

                        <Link
                          to="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-[#f5f8f6] flex items-center gap-2 cursor-pointer"
                        >
                          <User className="w-3.5 h-3.5 text-[#3d5a48]" /> Edit Profile
                        </Link>

                        <Link
                          to="/bookings"
                          onClick={() => setUserDropdownOpen(false)}
                          className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-[#f5f8f6] flex items-center gap-2 cursor-pointer"
                        >
                          <Calendar className="w-3.5 h-3.5 text-[#3d5a48]" /> Booking History
                        </Link>

                        <div className="border-t border-[#f0f4f1] my-1"></div>

                        <button
                          onClick={() => { logout(); setUserDropdownOpen(false); }}
                          className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-semibold cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" /> Sign Out / Logout
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Direct Logout Button */}
                  <button
                    onClick={logout}
                    className="p-2 rounded-xl text-rose-700 hover:bg-rose-50 hover:text-rose-800 transition cursor-pointer touch-target"
                    title="Sign Out"
                    aria-label="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#3d5a48] hover:bg-[#2d4335] transition-all cursor-pointer flex items-center gap-1.5 shadow-xs touch-target"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#e2c08d]" />
                  Sign In / Login
                </Link>
              )}
            </div>

            {/* Mobile / Tablet Menu Toggle (<1024px) */}
            <div className="lg:hidden flex items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="w-10 h-10 flex items-center justify-center rounded-xl text-gray-700 hover:text-[#3d5a48] hover:bg-[#eef4f0] transition-colors cursor-pointer touch-target"
                aria-label={mobileMenuOpen ? 'Close navigation drawer' : 'Open navigation drawer'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------------------
          INDUSTRY-LEVEL RESPONSIVE MOBILE & TABLET DRAWER
          ------------------------------------------------------------------- */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden animate-fadeIn">
          {/* Semi-transparent backdrop overlay */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Slide-in Navigation Drawer */}
          <aside className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-[#fdfbf7] shadow-2xl z-50 flex flex-col justify-between overflow-y-auto animate-slideInRight border-l border-[#e2ece5] safe-bottom">
            {/* Drawer Header */}
            <div>
              <div className="p-4 sm:p-5 border-b border-[#e2ece5] flex items-center justify-between bg-white/60">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#3d5a48] text-white flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-[#e2c08d]" />
                  </div>
                  <div>
                    <span className="text-base font-serif font-bold text-[#2d4335]">YogaConnect</span>
                    <span className="text-[9px] text-[#667b68] tracking-wider uppercase block font-medium">
                      Mindful Navigation
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:text-[#3d5a48] hover:bg-[#eef4f0] transition cursor-pointer touch-target"
                  aria-label="Close drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User Account Tile (If Logged In) */}
              {user ? (
                <div className="p-4 bg-[#eef4f0] border-b border-[#d8e5dc] space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeAvatar}
                      alt={user.first_name || 'User Profile'}
                      className="w-11 h-11 rounded-full object-cover border-2 border-[#3d5a48] shadow-xs"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#2d4335] truncate">
                        {user.first_name ? `${user.first_name} ${user.last_name || ''}` : user.username}
                      </p>
                      <p className="text-xs text-gray-600 truncate">{user.email}</p>
                      <span className="inline-block mt-0.5 text-[10px] font-bold bg-[#3d5a48] text-white px-2 py-0.5 rounded-full capitalize">
                        {user.role} Member
                      </span>
                    </div>
                  </div>

                  {/* Quick Action Tiles in Drawer */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link
                      to="/bookings"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 p-2.5 rounded-xl bg-white text-xs font-semibold text-[#2d4335] shadow-2xs hover:bg-[#f5f8f6] border border-[#d8e4dc]"
                    >
                      <Calendar className="w-4 h-4 text-[#3d5a48]" />
                      <span>Bookings</span>
                    </Link>

                    <Link
                      to="/cart"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white text-xs font-semibold text-[#2d4335] shadow-2xs hover:bg-[#f5f8f6] border border-[#d8e4dc]"
                    >
                      <span className="flex items-center gap-2">
                        <ShoppingCart className="w-4 h-4 text-[#3d5a48]" />
                        <span>Cart</span>
                      </span>
                      {cartCount > 0 && (
                        <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                          {cartCount}
                        </span>
                      )}
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-[#f4f7f5] border-b border-[#e2ece5] space-y-2">
                  <p className="text-xs text-gray-600">
                    Sign in to manage your class reservations, profile, and active orders.
                  </p>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 px-4 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-xs cursor-pointer touch-target"
                  >
                    <LogIn className="w-4 h-4 text-[#e2c08d]" /> Sign In / Register
                  </Link>
                </div>
              )}

              {/* Navigation Links */}
              <nav className="p-3 space-y-1" aria-label="Mobile Navigation Drawer">
                {navItems.map((item) => {
                  const active = isNavActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition cursor-pointer touch-target ${
                        active
                          ? 'bg-[#3d5a48] text-white font-semibold shadow-xs'
                          : 'text-gray-700 hover:bg-[#eef4f0] hover:text-[#3d5a48]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronRight className={`w-4 h-4 ${active ? 'text-white' : 'text-gray-400'}`} />
                    </Link>
                  );
                })}

                {user && (
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-[#eef4f0] hover:text-[#3d5a48] transition cursor-pointer touch-target"
                  >
                    <span className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#3d5a48]" /> Edit Profile
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </Link>
                )}

                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#3d5a48] bg-[#eef4f0] mt-2 border border-[#cbe4d7] cursor-pointer touch-target"
                  >
                    <span className="flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#3d5a48]" />
                  </Link>
                )}
              </nav>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="p-4 border-t border-[#e2ece5] bg-white/60 space-y-3">
              {user ? (
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 flex items-center justify-center gap-2 cursor-pointer transition touch-target"
                >
                  <LogOut className="w-4 h-4" /> Sign Out / Logout
                </button>
              ) : (
                <div className="text-center text-[11px] text-gray-500">
                  <span>Need assistance? </span>
                  <Link
                    to="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-[#3d5a48] font-bold underline"
                  >
                    Contact Sanctuary Support
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
