import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminService, classesService, instructorsService, blogService, bookingsService, paymentsService, contactService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import defaultAvatar from '../assets/default-avatar.png';
import {
  Users, Calendar, IndianRupee, BookOpen, Layers, Plus, Trash2, Edit, X,
  Sparkles, Award, Phone, Mail, UserCheck, ShieldCheck, Search, Filter, CheckCircle2, UserPlus, Star, User,
  TrendingUp, Activity, ChevronRight, LayoutDashboard, CreditCard, FileText, Check, AlertCircle,
  LogOut, ArrowLeft, Upload, MessageSquare, Menu, RotateCcw, RefreshCw
} from 'lucide-react';

export default function AdminDashboard() {
  const { user, logout, switchRole, defaultAvatar: ctxDefaultAvatar } = useAuth();
  const activeAvatar = user?.avatar_url || ctxDefaultAvatar || defaultAvatar;

  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'classes', 'instructors', 'users', 'bookings', 'payments', 'blogs'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Data lists
  const [classesList, setClassesList] = useState([]);
  const [instructorsList, setInstructorsList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [blogsList, setBlogsList] = useState([]);
  const [paymentsList, setPaymentsList] = useState([]);
  const [messagesList, setMessagesList] = useState([]);

  // Search & Filter state
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [instructorSearch, setInstructorSearch] = useState('');
  const [classSearch, setClassSearch] = useState('');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');

  // Interactive Chart State
  const [chartPeriod, setChartPeriod] = useState('Month'); // 'Month', 'Quarter', 'Year'
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [selectedNodeIndex, setSelectedNodeIndex] = useState(null);

  // Modal State for Administrator Details Profile Card
  const [showAdminModal, setShowAdminModal] = useState(false);

  // Newly Added Instructor Banner Notification
  const [newlyAddedInstructor, setNewlyAddedInstructor] = useState(null);

  // Modal State for Instructor Form
  const [showInstructorModal, setShowInstructorModal] = useState(false);
  const [editingInstructorId, setEditingInstructorId] = useState(null);
  const [instructorForm, setInstructorForm] = useState({
    full_name: '',
    username: '',
    email: '',
    phone: '',
    expertise: 'Hatha & Vinyasa Flow',
    experience_years: 5,
    bio: '',
    profile_image: ''
  });

  // Modal State for Class / Course Form
  const [showClassModal, setShowClassModal] = useState(false);
  const [editingClassId, setEditingClassId] = useState(null);
  const [classForm, setClassForm] = useState({
    title: '',
    description: '',
    class_type: 'Vinyasa',
    level: 'All Levels',
    instructor: '',
    date_time: '',
    duration_minutes: 60,
    price: 25.00,
    capacity: 20,
    location_type: 'Studio',
    location_address: 'Serene Studio A, 108 Shanti Way',
    image_url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800'
  });

  // Modal State for Blog Form
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [editingBlogId, setEditingBlogId] = useState(null);
  const [blogForm, setBlogForm] = useState({
    title: '',
    category: 'Wellness',
    excerpt: '',
    content: '',
    image_url: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800'
  });

  // Modal State for Payment Form
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    user: '',
    class_id: '',
    amount: 25.00,
    payment_method: 'Stripe Credit Card',
    status: 'completed',
    transaction_id: ''
  });

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [st, cls, inst, usr, bk, blg, pym, msg] = await Promise.all([
        adminService.getStats(),
        classesService.getAll(),
        instructorsService.getAll(),
        adminService.getUsers(),
        bookingsService.getAll(),
        blogService.getAll(),
        paymentsService.getAll(),
        contactService.getAll().catch(() => [])
      ]);
      setStats(st);
      setClassesList(Array.isArray(cls) ? cls : []);
      setInstructorsList(Array.isArray(inst) ? inst : []);
      setUsersList(Array.isArray(usr) ? usr : []);
      setBookingsList(Array.isArray(bk) ? bk : []);
      setBlogsList(Array.isArray(blg) ? blg : []);
      setPaymentsList(Array.isArray(pym) ? pym : []);
      setMessagesList(Array.isArray(msg) ? msg : []);

      // Default select first instructor in class form if empty
      if (Array.isArray(inst) && inst.length > 0 && !classForm.instructor) {
        setClassForm((prev) => ({ ...prev, instructor: inst[0].id }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Handle Add/Edit Class (Course)
  const handleSaveClass = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...classForm,
        instructor: parseInt(classForm.instructor) || (instructorsList[0]?.id || 1)
      };

      if (editingClassId) {
        await classesService.update(editingClassId, payload);
      } else {
        await classesService.create(payload);
      }
      setShowClassModal(false);
      setEditingClassId(null);
      await loadAllData();
    } catch (err) {
      console.error(err);
      alert('Failed to save course/class.');
    }
  };

  const handleDeleteClass = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course/class?')) return;
    try {
      await classesService.delete(id);
      await loadAllData();
    } catch (err) {
      console.error(err);
      alert('Failed to delete class.');
    }
  };

  const handleDeleteInstructor = async (id, fullName) => {
    if (!window.confirm(`Are you sure you want to delete instructor "${fullName}"?`)) return;
    try {
      await instructorsService.delete(id);
      await loadAllData();
    } catch (err) {
      console.error(err);
      alert('Failed to delete instructor.');
    }
  };

  const openClassModalForEdit = (cls) => {
    setEditingClassId(cls.id);
    setClassForm({
      title: cls.title,
      description: cls.description,
      class_type: cls.class_type,
      level: cls.level,
      instructor: cls.instructor || (cls.instructor_detail?.id || ''),
      date_time: cls.date_time ? new Date(cls.date_time).toISOString().slice(0, 16) : '',
      duration_minutes: cls.duration_minutes,
      price: cls.price,
      capacity: cls.capacity,
      location_type: cls.location_type,
      location_address: cls.location_address,
      image_url: cls.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800'
    });
    setShowClassModal(true);
  };

  const openClassModalForCreate = () => {
    setEditingClassId(null);
    setClassForm({
      title: '',
      description: '',
      class_type: 'Vinyasa',
      level: 'All Levels',
      instructor: instructorsList[0]?.id || '',
      date_time: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
      duration_minutes: 60,
      price: 25.00,
      capacity: 20,
      location_type: 'Studio',
      location_address: 'Serene Studio A, 108 Shanti Way',
      image_url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800'
    });
    setShowClassModal(true);
  };

  // Open Instructor Modal for Edit
  const openInstructorModalForEdit = (inst) => {
    const usr = inst.user || inst.user_detail || {};
    setEditingInstructorId(inst.id);
    setInstructorForm({
      full_name: inst.full_name || (usr.first_name ? `${usr.first_name} ${usr.last_name || ''}`.trim() : (usr.username || '')),
      username: usr.username || inst.username || (inst.full_name ? inst.full_name.toLowerCase().replace(/\s+/g, '') : ''),
      email: usr.email || inst.email || (usr.username ? `${usr.username}@yogaconnect.com` : ''),
      phone: usr.phone || inst.phone || '',
      expertise: inst.expertise || 'Hatha & Vinyasa Flow',
      experience_years: inst.experience_years || 5,
      bio: inst.bio || usr.bio || '',
      profile_image: inst.profile_image || usr.avatar_url || ''
    });
    setShowInstructorModal(true);
  };

  // Handle Add or Edit Instructor
  const handleSaveInstructor = async (e) => {
    e.preventDefault();
    try {
      if (editingInstructorId) {
        const updated = await instructorsService.update(editingInstructorId, instructorForm);
        setInstructorsList((prev) =>
          prev.map((inst) =>
            inst.id === editingInstructorId
              ? {
                  ...inst,
                  ...updated,
                  full_name: instructorForm.full_name || inst.full_name,
                  expertise: instructorForm.expertise || inst.expertise,
                  experience_years: instructorForm.experience_years || inst.experience_years,
                  bio: instructorForm.bio || inst.bio,
                  profile_image: instructorForm.profile_image || inst.profile_image,
                  user: {
                    ...(inst.user || {}),
                    email: instructorForm.email,
                    phone: instructorForm.phone,
                    username: instructorForm.username
                  }
                }
              : inst
          )
        );
      } else {
        const created = await instructorsService.create(instructorForm);
        setNewlyAddedInstructor(created);
      }
      setShowInstructorModal(false);
      setEditingInstructorId(null);
      setInstructorForm({
        full_name: '',
        username: '',
        email: '',
        phone: '',
        expertise: 'Hatha & Vinyasa Flow',
        experience_years: 5,
        bio: '',
        profile_image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400'
      });
      await loadAllData();
    } catch (err) {
      console.error(err);
      alert(editingInstructorId ? 'Failed to update instructor.' : 'Failed to add new instructor.');
    }
  };

  // Open Blog Modal for Edit
  const openBlogModalForEdit = (b) => {
    setEditingBlogId(b.id);
    setBlogForm({
      title: b.title || '',
      category: b.category || 'Wellness',
      excerpt: b.excerpt || '',
      content: b.content || '',
      image_url: b.image_url || 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800'
    });
    setShowBlogModal(true);
  };

  // Handle Add or Edit Blog
  const handleSaveBlog = async (e) => {
    e.preventDefault();
    try {
      if (editingBlogId) {
        const updated = await blogService.update(editingBlogId, blogForm);
        setBlogsList((prev) =>
          prev.map((b) => (b.id === editingBlogId ? { ...b, ...updated, ...blogForm } : b))
        );
      } else {
        await blogService.create(blogForm);
      }
      setShowBlogModal(false);
      setEditingBlogId(null);
      await loadAllData();
    } catch (err) {
      console.error(err);
      alert(editingBlogId ? 'Failed to update blog post.' : 'Failed to publish blog post.');
    }
  };

  // Handle Delete Blog
  const handleDeleteBlog = async (blogId, blogTitle) => {
    if (window.confirm(`Are you sure you want to delete the blog post "${blogTitle || 'this article'}"? This action cannot be undone.`)) {
      try {
        await blogService.delete(blogId);
        setBlogsList((prev) => prev.filter((b) => b.id !== blogId));
      } catch (err) {
        console.error(err);
        alert('Failed to delete blog post. Please try again.');
      }
    }
  };

  // Handle Record / Add Payment
  const handleSavePayment = async (e) => {
    e.preventDefault();
    try {
      const created = await paymentsService.create(paymentForm);
      setPaymentsList((prev) => [created, ...prev]);
      setShowPaymentModal(false);
      setPaymentForm({
        user: '',
        class_id: '',
        amount: 25.00,
        payment_method: 'Stripe Credit Card',
        status: 'completed',
        transaction_id: ''
      });
      await loadAllData();
    } catch (err) {
      console.error(err);
      alert('Failed to record payment transaction.');
    }
  };

  // Handle Delete Payment
  const handleDeletePayment = async (paymentId, txnId) => {
    if (window.confirm(`Are you sure you want to delete payment transaction #${txnId || paymentId}? This action cannot be undone.`)) {
      try {
        await paymentsService.delete(paymentId);
        setPaymentsList((prev) => prev.filter((p) => p.id !== paymentId));
      } catch (err) {
        console.error(err);
        alert('Failed to delete payment record.');
      }
    }
  };

  // Handle Cancel & Refund Booking
  const handleCancelBooking = async (bookingId, courseName) => {
    if (window.confirm(`Are you sure you want to cancel reservation #${bookingId} for "${courseName || 'Yoga Course'}" and issue a full refund to the student?`)) {
      try {
        await bookingsService.cancel(bookingId);
        setBookingsList((prev) =>
          prev.map((b) =>
            b.id === bookingId ? { ...b, status: 'cancelled', payment_status: 'refunded' } : b
          )
        );
        await loadAllData();
      } catch (err) {
        console.error(err);
        alert('Failed to cancel reservation. Please try again.');
      }
    }
  };

  // Filter Users
  const filteredUsers = usersList.filter((u) => {
    const matchesSearch =
      u.username?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.first_name?.toLowerCase().includes(userSearch.toLowerCase());

    const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  // Filter Instructors
  const filteredInstructors = instructorsList.filter((inst) =>
    inst.full_name?.toLowerCase().includes(instructorSearch.toLowerCase()) ||
    inst.expertise?.toLowerCase().includes(instructorSearch.toLowerCase())
  );

  // Filter Classes
  const filteredClasses = classesList.filter((c) =>
    c.title?.toLowerCase().includes(classSearch.toLowerCase()) ||
    c.class_type?.toLowerCase().includes(classSearch.toLowerCase())
  );

  // Filter Bookings / Reservations
  const filteredBookings = bookingsList.filter((b) => {
    const cls = b.class_detail || b.yoga_class_detail || classesList.find((c) => c.id === (b.yoga_class?.id || b.yoga_class)) || {};
    const courseTitle = (b.course_title || cls.title || '').toLowerCase();
    const studentName = (
      (b.user_detail?.first_name || '') +
      ' ' +
      (b.user_detail?.last_name || '') +
      ' ' +
      (b.user_detail?.username || '')
    ).toLowerCase();
    const bookingId = String(b.id);
    const searchLower = bookingSearch.toLowerCase().trim();

    const matchesSearch =
      !searchLower ||
      courseTitle.includes(searchLower) ||
      studentName.includes(searchLower) ||
      bookingId.includes(searchLower);

    const matchesStatus =
      bookingStatusFilter === 'all' || b.status === bookingStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // Filter Payments / Transactions
  const filteredPayments = paymentsList.filter((p) => {
    const relatedBooking = bookingsList.find((b) => b.id === (p.booking?.id || p.booking));
    const courseTitle = (
      p.course_title ||
      p.booking_detail?.course_title ||
      p.booking_detail?.class_detail?.title ||
      p.booking_detail?.yoga_class_detail?.title ||
      relatedBooking?.course_title ||
      relatedBooking?.class_detail?.title ||
      relatedBooking?.yoga_class_detail?.title ||
      classesList.find((c) => c.id === p.class_id || c.id === (relatedBooking?.yoga_class?.id || relatedBooking?.yoga_class))?.title ||
      ''
    ).toLowerCase();
    const payerName = (
      (p.user_detail?.first_name || '') +
      ' ' +
      (p.user_detail?.last_name || '') +
      ' ' +
      (p.user_detail?.username || '')
    ).toLowerCase();
    const txnId = (p.transaction_id || '').toLowerCase();
    const method = (p.payment_method || '').toLowerCase();
    const searchLower = paymentSearch.toLowerCase().trim();

    const matchesSearch =
      !searchLower ||
      courseTitle.includes(searchLower) ||
      payerName.includes(searchLower) ||
      txnId.includes(searchLower) ||
      method.includes(searchLower);

    const matchesStatus =
      paymentStatusFilter === 'all' || p.status === paymentStatusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="h-screen w-full bg-[#fdfbf7] flex overflow-hidden relative">
      {/* Mobile Backdrop Overlay when sidebar is open on small screens */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 md:hidden transition-opacity cursor-pointer"
        />
      )}

      {/* SAGE GREEN ADMIN STATIC SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-[#2d4335] text-[#d0e1d4] flex flex-col justify-between border-r border-[#1e2f24] transition-all duration-300 ease-in-out h-screen ${
          isSidebarOpen ? 'w-64 translate-x-0' : 'w-20 max-md:-translate-x-full md:translate-x-0'
        }`}
      >
        {/* COLLAPSED STATE */}
        {!isSidebarOpen ? (
          <>
            {/* Upper Side: ONLY 3-line hamburger menu button */}
            <div className="h-16 flex items-center justify-center bg-[#1e2f24] border-b border-[#344e3e] shrink-0">
              <button
                onClick={() => setIsSidebarOpen(true)}
                title="Open Menu"
                className="w-10 h-10 rounded-xl bg-[#3d5a48]/80 hover:bg-[#3d5a48] text-[#e2c08d] hover:text-white border border-[#527760] flex items-center justify-center transition cursor-pointer shadow-sm hover:scale-105 active:scale-95"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>

            {/* Middle: Empty space (no other icons) */}
            <div className="flex-1"></div>

            {/* Down Side: Static Admin Profile in Desktop */}
            <div className="p-3 border-t border-[#344e3e] bg-[#1e2f24]/80 flex flex-col items-center gap-3 shrink-0">
              <div
                onClick={() => setShowAdminModal(true)}
                className="relative group cursor-pointer transition-transform hover:scale-110"
                title="Click to view Administrator Details"
              >
                <img
                  src={activeAvatar}
                  alt="Administrator Avatar"
                  className="w-10 h-10 rounded-full object-cover border-2 border-[#e2c08d] shadow-sm"
                />
                <span className="absolute left-14 top-1 bg-[#1e2f24] text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg shadow-lg border border-[#344e3e] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  View Admin Details
                </span>
              </div>
              <button
                onClick={logout}
                title="Sign Out / Logout"
                className="relative group w-10 h-10 bg-rose-900/60 hover:bg-rose-800 text-rose-100 rounded-xl flex items-center justify-center transition cursor-pointer border border-rose-700/50"
              >
                <LogOut className="w-4 h-4" />
                <span className="absolute left-14 bg-rose-950 text-rose-100 text-[11px] font-semibold px-2.5 py-1 rounded-lg shadow-lg border border-rose-800 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  Sign Out
                </span>
              </button>
            </div>
          </>
        ) : (
          /* OPENED STATE: Full Details with Logo and Name for Each Item */
          <>
            <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
              {/* Upper Side Header: Logo, Name & 3-Line Menu Close Button */}
              <div className="h-16 px-4 flex items-center justify-between bg-[#1e2f24] border-b border-[#344e3e] shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#3d5a48] border border-[#527760] text-white flex items-center justify-center font-bold shadow-sm shrink-0">
                    <Sparkles className="w-4 h-4 text-[#e2c08d]" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-white tracking-wide truncate">YogaConnect</h2>
                    <p className="text-[10px] text-[#e2c08d] font-semibold tracking-wider uppercase">Admin Portal</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  title="Collapse Menu"
                  className="w-9 h-9 rounded-xl bg-[#3d5a48]/80 hover:bg-[#3d5a48] text-[#e2c08d] hover:text-white border border-[#527760] flex items-center justify-center transition cursor-pointer shrink-0 hover:scale-105 active:scale-95"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links: Logo and Name of Particular Logo (Scrolls inside sidebar only) */}
              <nav className="p-3 space-y-1.5 flex flex-col overflow-y-auto flex-1">
                {/* Dashboard */}
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all cursor-pointer text-left ${
                    activeTab === 'dashboard'
                      ? 'bg-[#3d5a48] text-white shadow-sm border border-[#527760] font-semibold'
                      : 'text-[#d0e1d4] hover:bg-[#344e3e] hover:text-white font-medium'
                  }`}
                >
                  <LayoutDashboard className="w-5 h-5 text-[#e2c08d] shrink-0" />
                  <span className="text-sm tracking-wide">Dashboard</span>
                </button>

                <div className="w-full border-t border-[#344e3e]/60 my-1"></div>

                {/* Courses */}
                <button
                  onClick={() => setActiveTab('classes')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all cursor-pointer text-left ${
                    activeTab === 'classes'
                      ? 'bg-[#3d5a48] text-white shadow-sm border border-[#527760] font-semibold'
                      : 'text-[#d0e1d4] hover:bg-[#344e3e] hover:text-white font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Layers className="w-5 h-5 shrink-0" />
                    <span className="text-sm tracking-wide">Courses</span>
                  </div>
                  <span className="bg-[#1e2f24] text-[#e2c08d] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#344e3e]">
                    {classesList.length}
                  </span>
                </button>

                {/* Instructors */}
                <button
                  onClick={() => setActiveTab('instructors')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all cursor-pointer text-left ${
                    activeTab === 'instructors'
                      ? 'bg-[#3d5a48] text-white shadow-sm border border-[#527760] font-semibold'
                      : 'text-[#d0e1d4] hover:bg-[#344e3e] hover:text-white font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <UserCheck className="w-5 h-5 shrink-0" />
                    <span className="text-sm tracking-wide">Instructors</span>
                  </div>
                  <span className="bg-[#1e2f24] text-[#e2c08d] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#344e3e]">
                    {instructorsList.length}
                  </span>
                </button>

                {/* Users */}
                <button
                  onClick={() => setActiveTab('users')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all cursor-pointer text-left ${
                    activeTab === 'users'
                      ? 'bg-[#3d5a48] text-white shadow-sm border border-[#527760] font-semibold'
                      : 'text-[#d0e1d4] hover:bg-[#344e3e] hover:text-white font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 shrink-0" />
                    <span className="text-sm tracking-wide">Users</span>
                  </div>
                  <span className="bg-[#1e2f24] text-[#e2c08d] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#344e3e]">
                    {usersList.length}
                  </span>
                </button>

                <div className="w-full border-t border-[#344e3e]/60 my-1"></div>

                {/* Reservations */}
                <button
                  onClick={() => setActiveTab('bookings')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all cursor-pointer text-left ${
                    activeTab === 'bookings'
                      ? 'bg-[#3d5a48] text-white shadow-sm border border-[#527760] font-semibold'
                      : 'text-[#d0e1d4] hover:bg-[#344e3e] hover:text-white font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 shrink-0" />
                    <span className="text-sm tracking-wide">Reservations</span>
                  </div>
                  <span className="bg-[#1e2f24] text-[#e2c08d] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#344e3e]">
                    {bookingsList.length}
                  </span>
                </button>

                {/* Transactions */}
                <button
                  onClick={() => setActiveTab('payments')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all cursor-pointer text-left ${
                    activeTab === 'payments'
                      ? 'bg-[#3d5a48] text-white shadow-sm border border-[#527760] font-semibold'
                      : 'text-[#d0e1d4] hover:bg-[#344e3e] hover:text-white font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 shrink-0" />
                    <span className="text-sm tracking-wide">Transactions</span>
                  </div>
                  <span className="bg-[#1e2f24] text-[#e2c08d] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#344e3e]">
                    {paymentsList.length}
                  </span>
                </button>

                {/* Blogs */}
                <button
                  onClick={() => setActiveTab('blogs')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all cursor-pointer text-left ${
                    activeTab === 'blogs'
                      ? 'bg-[#3d5a48] text-white shadow-sm border border-[#527760] font-semibold'
                      : 'text-[#d0e1d4] hover:bg-[#344e3e] hover:text-white font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 shrink-0" />
                    <span className="text-sm tracking-wide">Blogs</span>
                  </div>
                  <span className="bg-[#1e2f24] text-[#e2c08d] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#344e3e]">
                    {blogsList.length}
                  </span>
                </button>

                {/* Support Inbox */}
                <button
                  onClick={() => setActiveTab('messages')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all cursor-pointer text-left ${
                    activeTab === 'messages'
                      ? 'bg-[#3d5a48] text-white shadow-sm border border-[#527760] font-semibold'
                      : 'text-[#d0e1d4] hover:bg-[#344e3e] hover:text-white font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 shrink-0" />
                    <span className="text-sm tracking-wide">Support Inbox</span>
                  </div>
                  <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-600">
                    {messagesList.filter(m => !m.is_resolved).length || messagesList.length}
                  </span>
                </button>
              </nav>
            </div>

            {/* Down Side: Static Admin Profile in Open State */}
            <div className="p-3.5 border-t border-[#344e3e] bg-[#1e2f24]/90 flex items-center justify-between gap-3 shrink-0">
              <div
                onClick={() => setShowAdminModal(true)}
                className="flex items-center gap-3 cursor-pointer group min-w-0 flex-1"
                title="Click to view Administrator Details"
              >
                <img
                  src={activeAvatar}
                  alt="Administrator Avatar"
                  className="w-10 h-10 rounded-full object-cover border-2 border-[#e2c08d] shrink-0 shadow-sm transition-transform group-hover:scale-105"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-white truncate group-hover:text-[#e2c08d] transition-colors">
                    {user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : 'Administrator'}
                  </p>
                  <p className="text-[11px] text-[#a3c2ac] uppercase tracking-wider font-semibold truncate">
                    {user?.role === 'admin' ? 'Super Admin' : 'Admin'}
                  </p>
                </div>
              </div>
              <button
                onClick={logout}
                title="Sign Out / Logout"
                className="w-9 h-9 bg-rose-900/60 hover:bg-rose-800 text-rose-100 rounded-xl flex items-center justify-center transition cursor-pointer shrink-0 border border-rose-700/50 hover:scale-105 active:scale-95"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </aside>

      {/* MAIN DASHBOARD CONTENT (Independent scroll container, sidebar remains 100% static) */}
      <div
        className={`flex-1 flex flex-col min-w-0 h-screen overflow-hidden transition-all duration-300 ease-in-out ${
          isSidebarOpen ? 'md:ml-64 ml-0' : 'md:ml-20 ml-0'
        }`}
      >
        {/* Top Navbar Header */}
        <header className="h-16 bg-white border-b border-[#e2ece5] px-4 sm:px-6 flex items-center justify-between shrink-0 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden p-2 text-[#2d4335] hover:bg-[#eef4f0] rounded-xl transition cursor-pointer"
              title="Toggle Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <ShieldCheck className="w-4 h-4 text-[#3d5a48]" />
              <span className="text-[#2d4335] font-bold uppercase tracking-wider">Admin Portal</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[#3d5a48] font-semibold uppercase tracking-wider">{activeTab}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://yogaconnect-frontend-840510906140.asia-south1.run.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#2d4335] hover:text-[#1e2f24] bg-[#eef4f0] hover:bg-[#dce9df] px-3 py-1.5 rounded-xl transition border border-[#c4dacb]"
              title="Open Live Student Portal"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Student Portal
            </a>
          </div>
        </header>

        {/* Dashboard Content Container */}
        <main className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8">
          {/* NEW INSTRUCTOR ADDED NOTIFICATION BANNER */}
          {newlyAddedInstructor && (
            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between animate-fadeIn">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                  <UserPlus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest bg-emerald-800/60 px-2 py-0.5 rounded text-emerald-200">
                    New Instructor Added
                  </span>
                  <h3 className="text-sm font-bold mt-0.5">
                    {newlyAddedInstructor.full_name} ({newlyAddedInstructor.expertise})
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setNewlyAddedInstructor(null)}
                className="p-1 hover:bg-white/10 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* VIBRANT METRIC WIDGET CARDS (SERENE SAGE GREEN DESIGN MATCH) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: Sage Green Users */}
            <div className="bg-gradient-to-br from-[#3d5a48] to-[#2d4335] rounded-3xl p-5 text-white shadow-xs relative overflow-hidden group border border-[#527760]">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-3xl font-serif font-bold tracking-tight">
                    {stats?.total_users || usersList.length || '26K'}
                  </h2>
                  <p className="text-xs font-medium text-[#d0e1d4] mt-1">Total Users Directory</p>
                </div>
                <div className="p-2.5 bg-white/10 rounded-2xl border border-white/10">
                  <Users className="w-5 h-5 text-[#e2c08d]" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1 text-[11px] text-[#e2c08d]">
                <TrendingUp className="w-3.5 h-3.5 text-[#e2c08d]" /> +12.4% vs last month
              </div>
            </div>

            {/* Card 2: Deep Jade Revenue */}
            <div className="bg-gradient-to-br from-[#2c4f3b] to-[#1a3829] rounded-3xl p-5 text-white shadow-xs relative overflow-hidden group border border-[#3e6850]">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-3xl font-serif font-bold tracking-tight">
                    ₹{stats?.total_revenue ? stats.total_revenue.toFixed(2) : '6,200'}
                  </h2>
                  <p className="text-xs font-medium text-emerald-100 mt-1">Total Course Income</p>
                </div>
                <div className="p-2.5 bg-white/10 rounded-2xl border border-white/10">
                  <IndianRupee className="w-5 h-5 text-[#e2c08d]" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1 text-[11px] text-emerald-200">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-300" /> +40.9% revenue growth
              </div>
            </div>

            {/* Card 3: Soft Sage Courses */}
            <div className="bg-gradient-to-br from-[#527760] to-[#3d5a48] rounded-3xl p-5 text-white shadow-xs relative overflow-hidden group border border-[#6b967b]">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-3xl font-serif font-bold tracking-tight">
                    {stats?.total_classes || classesList.length || '44'}
                  </h2>
                  <p className="text-xs font-medium text-[#d0e1d4] mt-1">Active Yoga Courses</p>
                </div>
                <div className="p-2.5 bg-white/10 rounded-2xl border border-white/10">
                  <Layers className="w-5 h-5 text-[#e2c08d]" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1 text-[11px] text-[#e2c08d]">
                <Activity className="w-3.5 h-3.5 text-[#e2c08d]" /> Assigned to Instructors
              </div>
            </div>

            {/* Card 4: Forest Bookings */}
            <div className="bg-gradient-to-br from-[#415e4c] to-[#273d2f] rounded-3xl p-5 text-white shadow-xs relative overflow-hidden group border border-[#537661]">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-3xl font-serif font-bold tracking-tight">
                    {stats?.total_bookings || bookingsList.length || '128'}
                  </h2>
                  <p className="text-xs font-medium text-[#d0e1d4] mt-1">Total Booked Sessions</p>
                </div>
                <div className="p-2.5 bg-white/10 rounded-2xl border border-white/10">
                  <Calendar className="w-5 h-5 text-[#e2c08d]" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1 text-[11px] text-[#e2c08d]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#e2c08d]" /> Live Reservations Log
              </div>
            </div>
          </div>

          {/* TAB 1: OVERVIEW DASHBOARD & TRAFFIC CHART */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Traffic / Bookings Visual Chart Card */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-lg font-serif font-bold text-slate-800">Traffic & Course Bookings Trend</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {chartPeriod === 'Month' && 'Monthly breakdown of student registrations & online/studio course bookings'}
                      {chartPeriod === 'Quarter' && 'Quarterly performance metrics & course sales growth'}
                      {chartPeriod === 'Year' && 'Annual comparison of platform adoption & total bookings'}
                    </p>
                  </div>

                  {/* Interactive Period Toggle Buttons */}
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600 border border-slate-200">
                    {['Month', 'Quarter', 'Year'].map((period) => (
                      <button
                        key={period}
                        onClick={() => {
                          setChartPeriod(period);
                          setHoveredIndex(null);
                          setSelectedNodeIndex(null);
                        }}
                        className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer font-bold ${
                          chartPeriod === period
                            ? 'bg-white text-indigo-600 shadow-2xs'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {period}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chart Legend */}
                <div className="flex items-center justify-between text-xs px-2">
                  <div className="flex items-center gap-6">
                    <span className="flex items-center gap-2 font-bold text-indigo-600">
                      <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block shadow-2xs"></span>
                      Course Bookings (Purple)
                    </span>
                    <span className="flex items-center gap-2 font-bold text-emerald-600">
                      <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block shadow-2xs"></span>
                      Student Registrations (Green)
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Showing {chartPeriod} Data • Click/Hover for details
                  </span>
                </div>

                {/* Interactive SVG Chart */}
                {(() => {
                  const chartData = {
                    Month: {
                      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
                      bookings: [42, 68, 55, 74, 98, 120, 145],
                      registrations: [50, 40, 75, 95, 82, 30, 110],
                      purplePath: 'M 30 110 C 80 40, 130 90, 180 70 C 230 50, 280 30, 330 15 C 380 40, 430 80, 470 95',
                      greenPath: 'M 30 95 C 80 115, 130 65, 180 35 C 230 20, 280 55, 330 90 C 380 135, 430 140, 470 20',
                      nodes: [
                        { label: 'Jan', x: 30, purpleY: 110, greenY: 95, bk: 42, reg: 50, rev: '₹1,050' },
                        { label: 'Feb', x: 103, purpleY: 72, greenY: 90, bk: 68, reg: 40, rev: '₹1,700' },
                        { label: 'Mar', x: 176, purpleY: 71, greenY: 38, bk: 55, reg: 75, rev: '₹1,375' },
                        { label: 'Apr', x: 250, purpleY: 42, greenY: 28, bk: 74, reg: 95, rev: '₹1,850' },
                        { label: 'May', x: 323, purpleY: 18, greenY: 85, bk: 98, reg: 82, rev: '₹2,450' },
                        { label: 'Jun', x: 396, purpleY: 55, greenY: 125, bk: 120, reg: 30, rev: '₹3,000' },
                        { label: 'Jul', x: 470, purpleY: 95, greenY: 20, bk: 145, reg: 110, rev: '₹3,625' },
                      ]
                    },
                    Quarter: {
                      labels: ['Q1 (Jan-Mar)', 'Q2 (Apr-Jun)', 'Q3 (Jul-Sep)', 'Q4 (Oct-Dec)'],
                      bookings: [165, 292, 380, 450],
                      registrations: [165, 207, 310, 390],
                      purplePath: 'M 50 120 Q 180 80, 310 40 T 450 15',
                      greenPath: 'M 50 110 Q 180 90, 310 50 T 450 25',
                      nodes: [
                        { label: 'Q1 (Jan-Mar)', x: 50, purpleY: 120, greenY: 110, bk: 165, reg: 165, rev: '₹4,125' },
                        { label: 'Q2 (Apr-Jun)', x: 183, purpleY: 80, greenY: 90, bk: 292, reg: 207, rev: '₹7,300' },
                        { label: 'Q3 (Jul-Sep)', x: 316, purpleY: 40, greenY: 50, bk: 380, reg: 310, rev: '₹9,500' },
                        { label: 'Q4 (Oct-Dec)', x: 450, purpleY: 15, greenY: 25, bk: 450, reg: 390, rev: '₹11,250' },
                      ]
                    },
                    Year: {
                      labels: ['2023', '2024', '2025', '2026'],
                      bookings: [450, 780, 1240, 1850],
                      registrations: [520, 890, 1310, 1920],
                      purplePath: 'M 50 130 C 180 110, 310 60, 450 15',
                      greenPath: 'M 50 120 C 180 95, 310 45, 450 10',
                      nodes: [
                        { label: '2023', x: 50, purpleY: 130, greenY: 120, bk: 450, reg: 520, rev: '₹11,250' },
                        { label: '2024', x: 183, purpleY: 100, greenY: 88, bk: 780, reg: 890, rev: '₹19,500' },
                        { label: '2025', x: 316, purpleY: 55, greenY: 42, bk: 1240, reg: 1310, rev: '₹31,000' },
                        { label: '2026', x: 450, purpleY: 15, greenY: 10, bk: 1850, reg: 1920, rev: '₹46,250' },
                      ]
                    }
                  };

                  const currentData = chartData[chartPeriod];
                  const activeIndex = hoveredIndex !== null ? hoveredIndex : selectedNodeIndex;

                  return (
                    <div className="relative">
                      {/* Canvas Card */}
                      <div
                        className="h-64 w-full bg-[#f8fafc] rounded-2xl p-4 border border-slate-200/80 relative"
                        onClick={() => {
                          setSelectedNodeIndex(null);
                          setHoveredIndex(null);
                        }}
                      >
                        <svg className="w-full h-full overflow-visible" viewBox="0 0 500 150" preserveAspectRatio="none">
                          {/* Grid Background Lines */}
                          <line x1="0" y1="30" x2="500" y2="30" stroke="#e2e8f0" strokeDasharray="4 4" strokeWidth="1" />
                          <line x1="0" y1="75" x2="500" y2="75" stroke="#e2e8f0" strokeDasharray="4 4" strokeWidth="1" />
                          <line x1="0" y1="120" x2="500" y2="120" stroke="#e2e8f0" strokeDasharray="4 4" strokeWidth="1" />

                          {/* Purple Curve (Bookings) */}
                          <path
                            d={currentData.purplePath}
                            fill="none"
                            stroke="#6366f1"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            className="transition-all duration-700 ease-in-out"
                          />

                          {/* Green Curve (Registrations) */}
                          <path
                            d={currentData.greenPath}
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            className="transition-all duration-700 ease-in-out"
                          />

                          {/* Interactive Hover & Click Circles */}
                          {currentData.nodes.map((node, idx) => {
                            const isCurrentActive = activeIndex === idx;
                            return (
                              <g
                                key={idx}
                                className="cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedNodeIndex(idx);
                                  setHoveredIndex(idx);
                                }}
                                onMouseEnter={() => setHoveredIndex(idx)}
                              >
                                {/* Active Column Guideline */}
                                {isCurrentActive && (
                                  <line
                                    x1={node.x}
                                    y1="10"
                                    x2={node.x}
                                    y2="135"
                                    stroke="#6366f1"
                                    strokeWidth="1.5"
                                    strokeDasharray="3 3"
                                    opacity="0.45"
                                  />
                                )}

                                {/* Outer Halo Ring when Active */}
                                {isCurrentActive && (
                                  <>
                                    <circle
                                      cx={node.x}
                                      cy={node.purpleY}
                                      r="12"
                                      fill="none"
                                      stroke="#6366f1"
                                      strokeWidth="2.5"
                                      opacity="0.5"
                                      className="animate-pulse"
                                    />
                                    <circle
                                      cx={node.x}
                                      cy={node.greenY}
                                      r="12"
                                      fill="none"
                                      stroke="#10b981"
                                      strokeWidth="2.5"
                                      opacity="0.5"
                                      className="animate-pulse"
                                    />
                                  </>
                                )}

                                {/* Purple Dot (Bookings) */}
                                <circle
                                  cx={node.x}
                                  cy={node.purpleY}
                                  r={isCurrentActive ? "7.5" : "4.5"}
                                  fill="#ffffff"
                                  stroke="#6366f1"
                                  strokeWidth="3"
                                  className="transition-all duration-200"
                                />

                                {/* Green Dot (Registrations) */}
                                <circle
                                  cx={node.x}
                                  cy={node.greenY}
                                  r={isCurrentActive ? "7.5" : "4.5"}
                                  fill="#ffffff"
                                  stroke="#10b981"
                                  strokeWidth="3"
                                  className="transition-all duration-200"
                                />

                                {/* Expanded generous transparent hit-target for effortless clicking on mobile & desktop */}
                                <rect
                                  x={node.x - 22}
                                  y="0"
                                  width="44"
                                  height="150"
                                  fill="transparent"
                                  className="cursor-pointer"
                                />
                              </g>
                            );
                          })}
                        </svg>

                        {/* Floating Tooltip Box */}
                        {activeIndex !== null && currentData.nodes[activeIndex] && (() => {
                          const activeNode = currentData.nodes[activeIndex];
                          const total = currentData.nodes.length;

                          // Horizontal position & alignment to prevent clipping on first/last items
                          let leftPercent = (activeNode.x / 500) * 100;
                          let transformX = '-50%';
                          let arrowLeft = '50%';

                          if (activeIndex === 0) {
                            leftPercent = Math.max(3, leftPercent);
                            transformX = '0%';
                            arrowLeft = '22px';
                          } else if (activeIndex === total - 1) {
                            leftPercent = Math.min(97, leftPercent);
                            transformX = '-100%';
                            arrowLeft = 'calc(100% - 22px)';
                          } else if (activeIndex === 1 && total >= 6) {
                            transformX = '-30%';
                            arrowLeft = '30%';
                          } else if (activeIndex === total - 2 && total >= 6) {
                            transformX = '-70%';
                            arrowLeft = '70%';
                          }

                          // Vertical position: if higher circle is near top, display below to prevent clipping
                          const higherCircleY = Math.min(activeNode.purpleY, activeNode.greenY);
                          const lowerCircleY = Math.max(activeNode.purpleY, activeNode.greenY);
                          const placeBelow = higherCircleY < 55;

                          const topPercent = placeBelow
                            ? ((lowerCircleY + 14) / 150) * 100
                            : ((higherCircleY - 10) / 150) * 100;
                          const transformY = placeBelow ? '6px' : '-100%';

                          return (
                            <div
                              className="absolute z-30 bg-[#0f172a]/95 backdrop-blur-md text-white p-3 rounded-xl shadow-2xl border border-indigo-500/40 text-xs transition-all duration-200 min-w-[195px] pointer-events-auto"
                              style={{
                                left: `${leftPercent}%`,
                                top: `${topPercent}%`,
                                transform: `translate(${transformX}, ${transformY})`,
                              }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              {/* Arrow Pip */}
                              {placeBelow ? (
                                <div
                                  className="absolute -top-1.5 w-3 h-3 bg-[#0f172a] border-l border-t border-indigo-500/40 transform rotate-45"
                                  style={{ left: arrowLeft, marginLeft: '-6px' }}
                                />
                              ) : (
                                <div
                                  className="absolute -bottom-1.5 w-3 h-3 bg-[#0f172a] border-r border-b border-indigo-500/40 transform rotate-45"
                                  style={{ left: arrowLeft, marginLeft: '-6px' }}
                                />
                              )}

                              {/* Title with Close button */}
                              <div className="flex items-center justify-between gap-3 border-b border-slate-700/80 pb-1.5 mb-1.5">
                                <p className="font-bold text-indigo-300 uppercase tracking-wider text-[10px] font-mono flex items-center gap-1.5">
                                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
                                  {activeNode.label} Metrics
                                </p>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedNodeIndex(null);
                                    setHoveredIndex(null);
                                  }}
                                  className="text-slate-400 hover:text-white text-xs cursor-pointer p-0.5 rounded hover:bg-slate-800 transition"
                                  title="Close details"
                                >
                                  ✕
                                </button>
                              </div>

                              <div className="space-y-1 pt-0.5">
                                <p className="flex items-center justify-between gap-3 text-indigo-200">
                                  <span>🟣 Bookings:</span>
                                  <span className="font-bold text-white font-mono">{activeNode.bk}</span>
                                </p>
                                <p className="flex items-center justify-between gap-3 text-emerald-200">
                                  <span>🟢 Registrations:</span>
                                  <span className="font-bold text-white font-mono">{activeNode.reg}</span>
                                </p>
                                <p className="flex items-center justify-between gap-3 text-amber-200 pt-0.5 border-t border-slate-800/80">
                                  <span>💰 Course Revenue:</span>
                                  <span className="font-bold text-amber-300 font-mono">{activeNode.rev}</span>
                                </p>
                              </div>
                            </div>
                          );
                        })()}

                        {/* X-Axis Labels */}
                        <div className="absolute bottom-2 left-4 right-4 flex justify-between text-[10px] font-mono text-slate-400">
                          {currentData.labels.map((lbl, i) => (
                            <span
                              key={i}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedNodeIndex(i);
                                setHoveredIndex(i);
                              }}
                              className={`cursor-pointer transition px-1.5 py-0.5 rounded ${
                                activeIndex === i ? 'text-indigo-600 font-bold underline bg-indigo-50' : 'hover:text-slate-700'
                              }`}
                            >
                              {lbl}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Summary Metrics Bar below Chart */}
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-slate-100 text-center text-xs">
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                          <p className="text-[10px] text-slate-400 font-mono uppercase">Visits</p>
                          <p className="font-bold text-slate-800 text-sm mt-0.5">29,703</p>
                          <span className="text-[10px] text-emerald-600 font-semibold">(40%)</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                          <p className="text-[10px] text-slate-400 font-mono uppercase">Unique Users</p>
                          <p className="font-bold text-slate-800 text-sm mt-0.5">24,093</p>
                          <span className="text-[10px] text-indigo-600 font-semibold">(20%)</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                          <p className="text-[10px] text-slate-400 font-mono uppercase">Pageviews</p>
                          <p className="font-bold text-slate-800 text-sm mt-0.5">78,708</p>
                          <span className="text-[10px] text-amber-600 font-semibold">(60%)</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                          <p className="text-[10px] text-slate-400 font-mono uppercase">New Students</p>
                          <p className="font-bold text-slate-800 text-sm mt-0.5">22,123</p>
                          <span className="text-[10px] text-emerald-600 font-semibold">(80%)</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 col-span-2 sm:col-span-1">
                          <p className="text-[10px] text-slate-400 font-mono uppercase">Conversion Rate</p>
                          <p className="font-bold text-slate-800 text-sm mt-0.5">40.15%</p>
                          <span className="text-[10px] text-purple-600 font-semibold">Active</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TAB 2: COURSES & CLASSES MANAGEMENT */}
          {activeTab === 'classes' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                    <Layers className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-serif font-bold text-slate-800">Course & Class Catalog</h2>
                    <p className="text-xs text-slate-500">Create new courses, assign instructors, set prices, and update schedules.</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-xl text-xs flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search courses..."
                      value={classSearch}
                      onChange={(e) => setClassSearch(e.target.value)}
                      className="bg-transparent focus:outline-none w-full"
                    />
                  </div>
                  <button
                    onClick={openClassModalForCreate}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Add Course
                  </button>
                </div>
              </div>

              {/* Course Catalog Table */}
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-mono tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="py-3.5 px-4">Course Title</th>
                        <th className="py-3.5 px-4">Assigned Instructor</th>
                        <th className="py-3.5 px-4">Type & Format</th>
                        <th className="py-3.5 px-4">Schedule Date</th>
                        <th className="py-3.5 px-4">Price</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredClasses.map((cls) => {
                        const inst = instructorsList.find(
                          (i) => i.id === cls.instructor || i.id === cls.instructor_detail?.id
                        );

                        return (
                          <tr key={cls.id} className="hover:bg-slate-50/80 transition">
                            <td className="py-3.5 px-4 font-bold text-slate-800">
                              <div className="flex items-center gap-3">
                                <img
                                  src={cls.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=100'}
                                  alt={cls.title}
                                  className="w-10 h-10 rounded-xl object-cover"
                                />
                                <div>
                                  <p className="font-serif text-sm font-bold text-slate-800">{cls.title}</p>
                                  <span className="text-[10px] text-slate-400">{cls.level}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-indigo-700">
                              <div className="flex items-center gap-2">
                                <img
                                  src={inst?.profile_image || cls.instructor_detail?.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100'}
                                  alt={inst?.full_name || 'Instructor'}
                                  className="w-7 h-7 rounded-full object-cover border border-indigo-400"
                                />
                                <span>{inst?.full_name || cls.instructor_detail?.full_name || 'Unassigned'}</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                cls.location_type === 'Online' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                              }`}>
                                {cls.class_type} ({cls.location_type === 'Online' ? 'Online 💻' : 'Studio 🧘'})
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-slate-600">
                              {new Date(cls.date_time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                            </td>
                            <td className="py-3.5 px-4 font-bold text-slate-800">
                              ₹{parseFloat(cls.price).toFixed(2)}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => openClassModalForEdit(cls)}
                                  className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg cursor-pointer"
                                  title="Edit Course & Assigned Instructor"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteClass(cls.id)}
                                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                  title="Delete Course"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MASTER INSTRUCTORS ROSTER */}
          {activeTab === 'instructors' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-serif font-bold text-slate-800">Master Instructor Roster</h2>
                    <p className="text-xs text-slate-500">View active teachers, add new instructors, and manage assigned courses.</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setEditingInstructorId(null);
                    setInstructorForm({
                      full_name: '',
                      username: '',
                      email: '',
                      phone: '',
                      expertise: 'Hatha & Vinyasa Flow',
                      experience_years: 5,
                      bio: '',
                      profile_image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400'
                    });
                    setShowInstructorModal(true);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" /> Add New Instructor
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredInstructors.map((inst) => {
                  const assignedClasses = classesList.filter(
                    (c) => c.instructor === inst.id || c.instructor_detail?.id === inst.id
                  );

                  return (
                    <div key={inst.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 relative group hover:shadow-md transition flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="absolute top-4 right-4 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openInstructorModalForEdit(inst)}
                            className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-xl transition cursor-pointer"
                            title="Edit Instructor"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteInstructor(inst.id, inst.full_name)}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                            title="Delete Instructor"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center gap-4 pr-14">
                          <img
                            src={inst.profile_image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300'}
                            alt={inst.full_name}
                            className="w-16 h-16 rounded-full object-cover border-2 border-indigo-600 shadow-md shrink-0"
                          />
                          <div>
                            <h3 className="font-serif font-bold text-slate-900 text-base">{inst.full_name}</h3>
                            <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                              {inst.expertise}
                            </span>
                            <p className="text-[11px] text-slate-500 mt-1">{inst.experience_years}+ Yrs Experience</p>
                          </div>
                        </div>

                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs text-slate-600 space-y-1">
                          <span className="font-bold text-slate-800 block mb-1">
                            Assigned Courses ({assignedClasses.length}):
                          </span>
                          {assignedClasses.length === 0 ? (
                            <p className="text-[11px] text-slate-400 italic">No courses assigned yet.</p>
                          ) : (
                            <ul className="space-y-1">
                              {assignedClasses.slice(0, 3).map((c) => (
                                <li key={c.id} className="truncate text-[11px] text-indigo-700 font-medium">
                                  • {c.title} ({c.location_type})
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>

                      {/* Instructor Action Buttons */}
                      <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => openInstructorModalForEdit(inst)}
                          className="flex-1 py-2 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl border border-indigo-200 transition cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit Instructor
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteInstructor(inst.id, inst.full_name)}
                          className="py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200 transition cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                          title="Delete Instructor"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: USERS DIRECTORY */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
                <div>
                  <h2 className="text-xl font-serif font-bold text-slate-800">Every User Detail Directory</h2>
                  <p className="text-xs text-slate-500">Comprehensive view of students, instructors, and system administrators.</p>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-xl text-xs flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="bg-transparent focus:outline-none w-full"
                    />
                  </div>
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Roles</option>
                    <option value="student">Students Only</option>
                    <option value="instructor">Instructors Only</option>
                    <option value="admin">Admins Only</option>
                  </select>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-mono tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="py-3.5 px-4">User</th>
                        <th className="py-3.5 px-4">Username</th>
                        <th className="py-3.5 px-4">Email</th>
                        <th className="py-3.5 px-4">Role</th>
                        <th className="py-3.5 px-4">Date Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3.5 px-4 font-bold text-slate-800 flex items-center gap-3">
                            <img
                              src={u.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100'}
                              alt={u.username}
                              className="w-8 h-8 rounded-full object-cover border border-slate-300"
                            />
                            <span>{u.first_name || u.username} {u.last_name || ''}</span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 font-mono">@{u.username}</td>
                          <td className="py-3.5 px-4 text-slate-600">{u.email}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              u.role === 'admin' ? 'bg-purple-100 text-purple-800' : u.role === 'instructor' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {u.date_joined ? new Date(u.date_joined).toLocaleDateString() : 'Active Member'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: RESERVATION LOGS */}
          {activeTab === 'bookings' && (
            <div className="space-y-6">
              {/* Header & Metric Cards */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
                <div>
                  <h2 className="text-xl font-serif font-bold text-slate-800 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#3d5a48]" /> Student Reservations & Course Bookings
                  </h2>
                  <p className="text-xs text-slate-500">Live feed of student yoga course enrollments and cancellation refund records.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                    {bookingsList.filter((b) => b.status !== 'cancelled').length} Confirmed
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                    {bookingsList.filter((b) => b.status === 'cancelled').length} Refunded
                  </span>
                </div>
              </div>

              {/* Dynamic Search & Status Filter Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                <div className="flex items-center gap-2 bg-slate-100 px-3.5 py-2.5 rounded-xl text-xs flex-1">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Search reservations by course name, student, or booking ID..."
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    className="bg-transparent focus:outline-none w-full text-slate-700"
                  />
                  {bookingSearch && (
                    <button onClick={() => setBookingSearch('')} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-2 rounded-xl text-xs">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <select
                      value={bookingStatusFilter}
                      onChange={(e) => setBookingStatusFilter(e.target.value)}
                      className="bg-transparent focus:outline-none text-slate-700 font-medium cursor-pointer"
                    >
                      <option value="all">All Reservations ({bookingsList.length})</option>
                      <option value="confirmed">Confirmed Only</option>
                      <option value="cancelled">Cancelled & Refunded</option>
                    </select>
                  </div>
                  <button
                    onClick={loadAllData}
                    title="Refresh data"
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Reservations Table */}
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-mono tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="py-3.5 px-4">Booking Ref</th>
                        <th className="py-3.5 px-4">Student</th>
                        <th className="py-3.5 px-4">Yoga Course</th>
                        <th className="py-3.5 px-4">Amount</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredBookings.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="py-12 text-center text-slate-400 font-light text-xs">
                            <p className="font-semibold text-slate-600 mb-1">No reservations match your criteria</p>
                            <p className="text-slate-400 text-[11px]">Try clearing search filters or search for another term.</p>
                            {(bookingSearch || bookingStatusFilter !== 'all') && (
                              <button
                                onClick={() => { setBookingSearch(''); setBookingStatusFilter('all'); }}
                                className="mt-3 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer transition"
                              >
                                Reset Filters
                              </button>
                            )}
                          </td>
                        </tr>
                      ) : (
                        filteredBookings.map((b) => {
                          const cls = b.class_detail || b.yoga_class_detail || classesList.find((c) => c.id === (b.yoga_class?.id || b.yoga_class)) || {};
                          const courseTitle = b.course_title || cls.title || 'Yoga Course';
                          const student = b.user_detail || {};
                          const studentName = student.first_name
                            ? `${student.first_name} ${student.last_name || ''}`.trim()
                            : (student.username || 'Student');

                          return (
                            <tr key={b.id} className="hover:bg-slate-50/80 transition">
                              <td className="py-3.5 px-4">
                                <span className="font-mono font-bold text-slate-700 block">#{b.id}</span>
                                <span className="text-[10px] text-slate-400 block font-normal">
                                  {b.booked_at ? new Date(b.booked_at).toLocaleDateString() : 'Active'}
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={student.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100'}
                                    alt={studentName}
                                    className="w-8 h-8 rounded-full object-cover border border-slate-200 shadow-2xs shrink-0"
                                  />
                                  <div>
                                    <p className="font-bold text-slate-800 text-xs">{studentName}</p>
                                    <span className="text-[10px] text-slate-400 font-normal">
                                      {student.email || `@${student.username || 'student'}`}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3 min-w-[220px]">
                                  <img
                                    src={cls.image_url || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=120'}
                                    alt={courseTitle}
                                    className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-2xs shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="font-bold text-[#2d4335] text-xs truncate max-w-xs" title={courseTitle}>
                                      {courseTitle}
                                    </p>
                                    <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-400 font-medium">
                                      <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold">{cls.class_type || 'General'}</span>
                                      <span>•</span>
                                      <span>{cls.level || 'All Levels'}</span>
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="font-bold text-slate-800 font-mono block">
                                  ₹{parseFloat(b.amount_paid || cls.price || 0).toFixed(2)}
                                </span>
                                <span className="text-[10px] font-semibold text-emerald-600">
                                  {b.payment_status ? b.payment_status.toUpperCase() : 'PAID'}
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                  b.status === 'cancelled'
                                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${b.status === 'cancelled' ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                                  {b.status === 'cancelled' ? 'Cancelled & Refunded' : 'Confirmed'}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                {b.status === 'cancelled' ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                                    <CheckCircle2 className="w-3 h-3 text-slate-400" /> Refunded
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleCancelBooking(b.id, courseTitle)}
                                    className="inline-flex items-center gap-1 px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 border border-rose-200 text-[11px] font-bold rounded-xl transition cursor-pointer shadow-2xs hover:shadow-xs"
                                    title="Cancel reservation and process full refund"
                                  >
                                    <RotateCcw className="w-3 h-3" /> Refund & Cancel
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: PAYMENTS & FINANCE */}
          {activeTab === 'payments' && (
            <div className="space-y-6">
              {/* Header & Metric Cards */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
                <div>
                  <h2 className="text-xl font-serif font-bold text-slate-800 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-emerald-700" /> Payment & Transaction Logs
                  </h2>
                  <p className="text-xs text-slate-500">Record payments, manage student transactions, and monitor platform revenue receipts.</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-1.5 rounded-xl text-xs font-bold">
                    <IndianRupee className="w-4 h-4 text-emerald-600" />
                    <span>Total: ₹{paymentsList.filter((p) => p.status === 'completed').reduce((sum, p) => sum + parseFloat(p.amount || 0), 0).toFixed(2)}</span>
                  </div>
                  <button
                    onClick={() => {
                      setPaymentForm({
                        user: usersList[0]?.id || '',
                        class_id: classesList[0]?.id || '',
                        amount: classesList[0]?.price || 25.00,
                        payment_method: 'Stripe Credit Card',
                        status: 'completed',
                        transaction_id: `TXN-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
                      });
                      setShowPaymentModal(true);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Add Payment
                  </button>
                </div>
              </div>

              {/* Dynamic Search & Status Filter Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                <div className="flex items-center gap-2 bg-slate-100 px-3.5 py-2.5 rounded-xl text-xs flex-1">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Search transactions by course name, TXN ID, student, or payment method..."
                    value={paymentSearch}
                    onChange={(e) => setPaymentSearch(e.target.value)}
                    className="bg-transparent focus:outline-none w-full text-slate-700"
                  />
                  {paymentSearch && (
                    <button onClick={() => setPaymentSearch('')} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-2 rounded-xl text-xs">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <select
                      value={paymentStatusFilter}
                      onChange={(e) => setPaymentStatusFilter(e.target.value)}
                      className="bg-transparent focus:outline-none text-slate-700 font-medium cursor-pointer"
                    >
                      <option value="all">All Transactions ({paymentsList.length})</option>
                      <option value="completed">Completed</option>
                      <option value="refunded">Refunded</option>
                      <option value="pending">Pending</option>
                    </select>
                  </div>
                  <button
                    onClick={loadAllData}
                    title="Refresh data"
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Transactions Table */}
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-mono tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="py-3.5 px-4">Sr. No.</th>
                        <th className="py-3.5 px-4">Paid By (Student)</th>
                        <th className="py-3.5 px-4">TXN ID</th>
                        <th className="py-3.5 px-4">Course / Purpose</th>
                        <th className="py-3.5 px-4">Method</th>
                        <th className="py-3.5 px-4">Amount</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4">Date</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredPayments.length === 0 ? (
                        <tr>
                          <td colSpan="9" className="py-12 text-center text-slate-400 font-light text-xs">
                            <p className="font-semibold text-slate-600 mb-1">No transaction records match your criteria</p>
                            <p className="text-slate-400 text-[11px]">Try clearing search filters or click "Add Payment" to record a new transaction.</p>
                            {(paymentSearch || paymentStatusFilter !== 'all') && (
                              <button
                                onClick={() => { setPaymentSearch(''); setPaymentStatusFilter('all'); }}
                                className="mt-3 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer transition"
                              >
                                Reset Filters
                              </button>
                            )}
                          </td>
                        </tr>
                      ) : (
                        filteredPayments.map((p, index) => {
                          const payer = p.user_detail || {};
                          const payerName = payer.first_name
                            ? `${payer.first_name} ${payer.last_name || ''}`.trim()
                            : (payer.username || 'Guest Student');

                          const relatedBooking = bookingsList.find((b) => b.id === (p.booking?.id || p.booking));
                          const courseTitle =
                            p.course_title ||
                            p.booking_detail?.course_title ||
                            p.booking_detail?.class_detail?.title ||
                            p.booking_detail?.yoga_class_detail?.title ||
                            relatedBooking?.course_title ||
                            relatedBooking?.class_detail?.title ||
                            relatedBooking?.yoga_class_detail?.title ||
                            classesList.find((c) => c.id === p.class_id || c.id === (relatedBooking?.yoga_class?.id || relatedBooking?.yoga_class))?.title ||
                            'Yoga Course';

                          return (
                            <tr key={p.id} className="hover:bg-slate-50/80 transition">
                              <td className="py-3.5 px-4 font-mono font-bold text-slate-500">
                                #{index + 1}
                              </td>
                              <td className="py-3.5 px-4 font-bold text-slate-800">
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={payer.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100'}
                                    alt={payerName}
                                    className="w-7 h-7 rounded-full object-cover border border-slate-300 shadow-2xs shrink-0"
                                  />
                                  <div>
                                    <p className="font-semibold text-slate-800 text-xs">{payerName}</p>
                                    <span className="text-[10px] text-slate-400 font-normal">
                                      {payer.email || `@${payer.username || 'student'}`}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 font-mono font-bold text-indigo-700">
                                {p.transaction_id}
                              </td>
                              <td className="py-3.5 px-4 font-semibold text-slate-800 max-w-xs">
                                <div className="flex items-center gap-1.5">
                                  <BookOpen className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  <span className="truncate text-xs font-bold text-[#2d4335]" title={courseTitle}>
                                    {courseTitle}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 font-medium text-slate-700">
                                {p.payment_method}
                              </td>
                              <td className="py-3.5 px-4 font-bold text-slate-800 font-mono">
                                ₹{parseFloat(p.amount).toFixed(2)}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  p.status === 'completed'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : p.status === 'pending'
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                    : 'bg-rose-100 text-rose-800 border border-rose-200'
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${
                                    p.status === 'completed' ? 'bg-emerald-500' : p.status === 'pending' ? 'bg-amber-500' : 'bg-rose-500'
                                  }`}></span>
                                  {p.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-slate-500">
                                {new Date(p.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleDeletePayment(p.id, p.transaction_id)}
                                  className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                  title="Delete Payment Record"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: BLOG POSTS */}
          {activeTab === 'blogs' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
                <div>
                  <h2 className="text-xl font-serif font-bold text-slate-800">Mindfulness Blog Articles</h2>
                  <p className="text-xs text-slate-500">Publish articles, wellness guides, and yoga posture advice.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingBlogId(null);
                    setBlogForm({
                      title: '',
                      category: 'Wellness',
                      excerpt: '',
                      content: '',
                      image_url: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800'
                    });
                    setShowBlogModal(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Publish Post
                </button>
              </div>

              {blogsList.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center shadow-xs">
                  <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-base font-serif font-bold text-slate-700">No Blog Articles Published</h3>
                  <p className="text-xs text-slate-400 mt-1">Click "Publish Post" to add a new mindfulness article.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {blogsList.map((b) => (
                    <div key={b.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between group hover:shadow-md transition">
                      <div className="space-y-3">
                        <div className="overflow-hidden rounded-2xl">
                          <img src={b.image_url} alt={b.title} className="w-full h-36 object-cover transition duration-300 group-hover:scale-105" />
                        </div>
                        <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                          {b.category}
                        </span>
                        <h3 className="font-serif font-bold text-slate-900 text-base line-clamp-1">{b.title}</h3>
                        <p className="text-xs text-slate-500 line-clamp-2">{b.excerpt}</p>
                      </div>

                      {/* Single Edit Blog & Single Delete Blog Buttons on the card */}
                      <div className="flex items-center gap-2 pt-4 mt-3 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => openBlogModalForEdit(b)}
                          className="flex-1 py-2 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl border border-indigo-200 transition cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBlog(b.id, b.title)}
                          className="flex-1 py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200 transition cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 8: SUPPORT MESSAGES INBOX */}
          {activeTab === 'messages' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
                <div>
                  <h2 className="text-xl font-serif font-bold text-slate-800 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-emerald-700" /> Student Support & Concierge Inbox
                  </h2>
                  <p className="text-xs text-slate-500">View and respond to incoming contact inquiries from students and website visitors.</p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full font-bold">
                    {messagesList.filter(m => !m.is_resolved).length} Pending
                  </span>
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full font-bold">
                    {messagesList.filter(m => m.is_resolved).length} Resolved
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-mono tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="py-3.5 px-4">Message ID</th>
                        <th className="py-3.5 px-4">Student & Contact</th>
                        <th className="py-3.5 px-4">Topic & Subject</th>
                        <th className="py-3.5 px-4">Message Content</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {messagesList.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="py-8 text-center text-slate-400 font-light text-xs">
                            No student contact messages received yet.
                          </td>
                        </tr>
                      ) : (
                        messagesList.map((m) => (
                          <tr key={m.id} className="hover:bg-slate-50/80 transition">
                            <td className="py-3.5 px-4 font-mono font-bold text-slate-700">#MSG-{m.id}</td>
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-slate-800">{m.name}</p>
                              <p className="text-[11px] text-indigo-600">{m.email}</p>
                              {m.phone && <p className="text-[10px] text-slate-400">{m.phone}</p>}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-bold block w-max mb-1">
                                {m.topic}
                              </span>
                              <p className="font-bold text-slate-800 line-clamp-1">{m.subject}</p>
                            </td>
                            <td className="py-3.5 px-4 max-w-xs text-slate-600">
                              <p className="line-clamp-2 text-xs font-light">{m.message}</p>
                              <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                                Received {new Date(m.created_at).toLocaleString()}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                m.is_resolved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {m.is_resolved ? 'Resolved ✓' : 'Pending Inquiry'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={async () => {
                                    try {
                                      const updated = await contactService.updateStatus(m.id, !m.is_resolved);
                                      setMessagesList(prev => prev.map(msg => msg.id === m.id ? updated : msg));
                                    } catch (e) { console.error(e); }
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition ${
                                    m.is_resolved ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  }`}
                                >
                                  {m.is_resolved ? 'Mark Pending' : 'Mark Resolved'}
                                </button>
                                <button
                                  onClick={async () => {
                                    if (window.confirm('Delete this contact message?')) {
                                      try {
                                        await contactService.deleteMessage(m.id);
                                        setMessagesList(prev => prev.filter(msg => msg.id !== m.id));
                                      } catch (e) { console.error(e); }
                                    }
                                  }}
                                  className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                                  title="Delete Message"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL 1: ADD / EDIT COURSE (CLASS) WITH INSTRUCTOR SELECTION */}
      {showClassModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-100 max-h-[90vh] flex flex-col">
            <div className="bg-indigo-600 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5" />
                <h3 className="font-serif font-bold text-base">
                  {editingClassId ? 'Edit Course & Instructor' : 'Add New Course / Yoga Class'}
                </h3>
              </div>
              <button onClick={() => setShowClassModal(false)} className="text-white/80 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClass} className="p-6 space-y-4 overflow-y-auto text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Course Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunrise Vinyasa Flow"
                  value={classForm.title}
                  onChange={(e) => setClassForm({ ...classForm, title: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* CRITICAL: INSTRUCTOR SELECTION DROPDOWN */}
              <div className="space-y-1 bg-indigo-50/60 p-3 rounded-2xl border border-indigo-200">
                <label className="font-bold text-indigo-900 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-indigo-600" /> Assign Master Instructor *
                </label>
                <p className="text-[10px] text-indigo-700">
                  Selecting an instructor binds this course to their profile and renders it under their card.
                </p>
                <select
                  required
                  value={classForm.instructor}
                  onChange={(e) => setClassForm({ ...classForm, instructor: e.target.value })}
                  className="w-full p-2.5 bg-white border border-indigo-300 rounded-xl focus:outline-none font-semibold text-indigo-900 cursor-pointer shadow-2xs"
                >
                  <option value="">Select Instructor...</option>
                  {instructorsList.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      🧘 {inst.full_name} ({inst.expertise})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Class Type / Style</label>
                  <select
                    value={classForm.class_type}
                    onChange={(e) => setClassForm({ ...classForm, class_type: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none bg-white cursor-pointer"
                  >
                    <option value="Vinyasa">Vinyasa</option>
                    <option value="Yin">Yin</option>
                    <option value="Hatha">Hatha</option>
                    <option value="Ashtanga">Ashtanga</option>
                    <option value="Restorative">Restorative</option>
                    <option value="Power">Power</option>
                    <option value="Meditation">Meditation</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Difficulty Level</label>
                  <select
                    value={classForm.level}
                    onChange={(e) => setClassForm({ ...classForm, level: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none bg-white cursor-pointer"
                  >
                    <option value="All Levels">All Levels</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Schedule Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={classForm.date_time}
                    onChange={(e) => setClassForm({ ...classForm, date_time: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Price ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={classForm.price}
                    onChange={(e) => setClassForm({ ...classForm, price: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Format</label>
                  <select
                    value={classForm.location_type}
                    onChange={(e) => setClassForm({ ...classForm, location_type: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none bg-white cursor-pointer"
                  >
                    <option value="Studio">Offline Studio 🧘</option>
                    <option value="Online">Online Session 💻</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Location / Zoom Link</label>
                  <input
                    type="text"
                    value={classForm.location_address}
                    onChange={(e) => setClassForm({ ...classForm, location_address: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Description</label>
                <textarea
                  rows="3"
                  value={classForm.description}
                  onChange={(e) => setClassForm({ ...classForm, description: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
                >
                  {editingClassId ? 'Update Course & Assignment' : 'Publish Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD OR EDIT INSTRUCTOR */}
      {showInstructorModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-100">
            <div className="bg-emerald-700 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                <h3 className="font-serif font-bold text-base">
                  {editingInstructorId ? 'Edit Master Instructor' : 'Add New Instructor'}
                </h3>
              </div>
              <button onClick={() => setShowInstructorModal(false)} className="text-white/80 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveInstructor} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maya Lin"
                  value={instructorForm.full_name}
                  onChange={(e) => setInstructorForm({ ...instructorForm, full_name: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Username *</label>
                  <input
                    type="text"
                    required
                    placeholder="mayalin"
                    value={instructorForm.username}
                    onChange={(e) => setInstructorForm({ ...instructorForm, username: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Email Address</label>
                  <input
                    type="email"
                    placeholder="maya@yogaconnect.com"
                    value={instructorForm.email}
                    onChange={(e) => setInstructorForm({ ...instructorForm, email: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Specialty / Expertise</label>
                  <input
                    type="text"
                    value={instructorForm.expertise}
                    onChange={(e) => setInstructorForm({ ...instructorForm, expertise: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Years Experience</label>
                  <input
                    type="number"
                    value={instructorForm.experience_years}
                    onChange={(e) => setInstructorForm({ ...instructorForm, experience_years: parseInt(e.target.value) || 1 })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700">Profile Image <span className="text-gray-400 font-normal">(Optional)</span></label>
                  {instructorForm.profile_image && (
                    <button
                      type="button"
                      onClick={() => setInstructorForm({ ...instructorForm, profile_image: '' })}
                      className="text-[11px] text-rose-600 hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <X className="w-3 h-3" /> Clear Custom Photo
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-2.5 border border-slate-300 rounded-xl">
                  <img
                    src={instructorForm.profile_image || activeAvatar}
                    alt="Instructor Avatar Preview"
                    className="w-10 h-10 rounded-full object-cover border border-[#3d5a48] shrink-0 shadow-2xs"
                  />
                  <div className="flex-1">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#eef4f0] hover:bg-[#dce9df] text-[#2d4335] text-[11px] font-bold rounded-lg border border-[#c4dacb] cursor-pointer transition shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#3d5a48]" /> Device File
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => setInstructorForm({ ...instructorForm, profile_image: reader.result });
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Instructor Bio</label>
                <textarea
                  rows="3"
                  placeholder="Short bio & background..."
                  value={instructorForm.bio}
                  onChange={(e) => setInstructorForm({ ...instructorForm, bio: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
              >
                {editingInstructorId ? 'Save Instructor Changes' : 'Create Instructor Profile & User Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: PUBLISH OR EDIT BLOG */}
      {showBlogModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-100">
            <div className="bg-indigo-600 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                <h3 className="font-serif font-bold text-base">
                  {editingBlogId ? 'Edit Blog Article' : 'Publish Blog Article'}
                </h3>
              </div>
              <button onClick={() => setShowBlogModal(false)} className="text-white/80 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBlog} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Article Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 5 Benefits of Daily Morning Yoga"
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Category</label>
                <input
                  type="text"
                  value={blogForm.category}
                  onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Short Excerpt</label>
                <input
                  type="text"
                  value={blogForm.excerpt}
                  onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Article Content</label>
                <textarea
                  rows="4"
                  value={blogForm.content}
                  onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700">Article Cover Image</label>
                  {blogForm.image_url && (
                    <button
                      type="button"
                      onClick={() => setBlogForm({ ...blogForm, image_url: '' })}
                      className="text-[11px] text-rose-600 hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <X className="w-3 h-3" /> Clear Custom Photo
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-2.5 border border-slate-300 rounded-xl">
                  {blogForm.image_url ? (
                    <img
                      src={blogForm.image_url}
                      alt="Blog Cover Preview"
                      className="w-14 h-10 rounded-lg object-cover border border-slate-300 shrink-0 shadow-2xs"
                    />
                  ) : (
                    <div className="w-14 h-10 rounded-lg bg-slate-200 border border-slate-300 shrink-0 flex items-center justify-center text-slate-400 text-[10px]">
                      No Image
                    </div>
                  )}
                  <div className="flex-1">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#eef4f0] hover:bg-[#dce9df] text-[#2d4335] text-[11px] font-bold rounded-lg border border-[#c4dacb] cursor-pointer transition shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#3d5a48]" /> Upload Device Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => setBlogForm({ ...blogForm, image_url: reader.result });
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
              >
                {editingBlogId ? 'Save Article Changes' : 'Publish Article'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: ADMINISTRATOR DETAILS & PROFILE */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-[#d8e4dc]">
            {/* Dark Forest Green Header */}
            <div className="bg-[#2d4335] px-6 py-5 text-white flex items-center justify-between border-b border-[#1e2f24]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#e2c08d]" />
                <h3 className="font-serif font-bold text-base tracking-wide">Administrator Details</h3>
              </div>
              <button
                onClick={() => setShowAdminModal(false)}
                className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Content */}
            <div className="p-6 space-y-5">
              {/* Avatar & Header Card */}
              <div className="flex items-center gap-4 bg-[#f4f7f5] p-4 rounded-2xl border border-[#e2ece5]">
                <div className="relative">
                  <img
                    src={activeAvatar}
                    alt="Administrator Profile"
                    className="w-16 h-16 rounded-full object-cover border-2 border-[#3d5a48] shadow-md"
                  />
                  <span className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" title="Active Administrator"></span>
                </div>
                <div>
                  <h4 className="font-serif font-bold text-lg text-[#2d4335]">
                    {user?.first_name ? `${user.first_name} ${user.last_name}` : (user?.username || 'Administrator')}
                  </h4>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#3d5a48] text-[#e2c08d] px-2.5 py-0.5 rounded-full uppercase tracking-wider mt-1 border border-[#527760]">
                    <Sparkles className="w-3 h-3 text-[#e2c08d]" />
                    {user?.role === 'admin' ? 'Super Administrator' : 'Administrator'}
                  </span>
                </div>
              </div>

              {/* Details List */}
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200">
                  <div className="w-8 h-8 rounded-lg bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Admin Username / ID</p>
                    <p className="font-bold text-slate-800 truncate">{user?.username || 'admin'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200">
                  <div className="w-8 h-8 rounded-lg bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Registered Email</p>
                    <p className="font-bold text-slate-800 truncate">{user?.email || 'admin@yogaconnect.com'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200">
                  <div className="w-8 h-8 rounded-lg bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Phone Contact</p>
                    <p className="font-bold text-slate-800 truncate">{user?.phone || '+1 (555) 019-2831'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200">
                  <div className="w-8 h-8 rounded-lg bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Department & Role</p>
                    <p className="font-bold text-slate-800">{user?.bio || 'Head Administrator & Wellness Coordinator'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-emerald-900">Active Administrator Access</p>
                    <p className="text-[10px] text-emerald-700">Full management, course publishing, and database access privileges enabled.</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer text-center"
                >
                  Close Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminModal(false);
                    logout();
                  }}
                  className="py-2.5 px-4 bg-rose-900 hover:bg-rose-800 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: RECORD NEW PAYMENT TRANSACTION */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-100">
            <div className="bg-emerald-700 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-200" />
                <h3 className="font-serif font-bold text-base">Record Payment Transaction</h3>
              </div>
              <button onClick={() => setShowPaymentModal(false)} className="text-white/80 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePayment} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Select Payer (Student / Member) *</label>
                <select
                  required
                  value={paymentForm.user}
                  onChange={(e) => setPaymentForm({ ...paymentForm, user: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none bg-white cursor-pointer"
                >
                  <option value="">-- Choose Student / Member --</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.first_name ? `${u.first_name} ${u.last_name || ''}`.trim() : u.username} ({u.email || u.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Yoga Course / Class (Optional)</label>
                <select
                  value={paymentForm.class_id}
                  onChange={(e) => {
                    const selectedCls = classesList.find((c) => String(c.id) === String(e.target.value));
                    setPaymentForm({
                      ...paymentForm,
                      class_id: e.target.value,
                      amount: selectedCls?.price || paymentForm.amount
                    });
                  }}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none bg-white cursor-pointer"
                >
                  <option value="">General Membership / Direct Studio Payment</option>
                  {classesList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} (₹{parseFloat(c.price).toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Amount (₹ INR) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Payment Status *</label>
                  <select
                    value={paymentForm.status}
                    onChange={(e) => setPaymentForm({ ...paymentForm, status: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none bg-white cursor-pointer"
                  >
                    <option value="completed">Completed (Paid)</option>
                    <option value="pending">Pending</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Payment Method</label>
                <select
                  value={paymentForm.payment_method}
                  onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none bg-white cursor-pointer"
                >
                  <option value="Stripe Credit Card">Stripe Credit Card</option>
                  <option value="Cash at Studio">Cash at Studio</option>
                  <option value="Razorpay Gateway">Razorpay Gateway</option>
                  <option value="Bank Wire Transfer">Bank Wire Transfer</option>
                  <option value="PayPal">PayPal</option>
                  <option value="UPI / Direct Transfer">UPI / Direct Transfer</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Transaction ID Reference</label>
                <input
                  type="text"
                  placeholder="e.g. TXN-8A9B1C2D"
                  value={paymentForm.transaction_id}
                  onChange={(e) => setPaymentForm({ ...paymentForm, transaction_id: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" /> Save & Record Transaction
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
