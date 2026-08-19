import React, { useState, useEffect } from 'react';
import { adminService, classesService, instructorsService, blogService, bookingsService, paymentsService } from '../services/api';
import {
  Users, Calendar, DollarSign, BookOpen, Layers, Plus, Trash2, Edit, CheckCircle, XCircle, RefreshCw, Shield, AlertCircle, X
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('classes'); // 'classes', 'instructors', 'users', 'bookings', 'blogs', 'payments'
  const [loading, setLoading] = useState(true);

  // Lists
  const [classesList, setClassesList] = useState([]);
  const [instructorsList, setInstructorsList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [blogsList, setBlogsList] = useState([]);
  const [paymentsList, setPaymentsList] = useState([]);

  // Modal State for Class Form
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
  const [blogForm, setBlogForm] = useState({
    title: '',
    category: 'Wellness',
    excerpt: '',
    content: '',
    image_url: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800'
  });

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [st, cls, inst, usr, bk, blg, pym] = await Promise.all([
        adminService.getStats(),
        classesService.getAll(),
        instructorsService.getAll(),
        adminService.getUsers(),
        bookingsService.getAll(),
        blogService.getAll(),
        paymentsService.getAll(),
      ]);
      setStats(st);
      setClassesList(cls);
      setInstructorsList(inst);
      setUsersList(usr);
      setBookingsList(bk);
      setBlogsList(blg);
      setPaymentsList(pym);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Class Actions
  const handleSaveClass = async (e) => {
    e.preventDefault();
    try {
      if (editingClassId) {
        await classesService.update(editingClassId, classForm);
      } else {
        await classesService.create(classForm);
      }
      setShowClassModal(false);
      setEditingClassId(null);
      await loadAllData();
    } catch (err) {
      console.error(err);
      alert('Failed to save class.');
    }
  };

  const handleDeleteClass = async (id) => {
    if (!window.confirm('Are you sure you want to delete this yoga class?')) return;
    try {
      await classesService.delete(id);
      await loadAllData();
    } catch (err) {
      console.error(err);
      alert('Failed to delete class.');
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
      image_url: cls.image_url
    });
    setShowClassModal(true);
  };

  // User Role Action
  const handleUserRoleChange = async (userId, newRole) => {
    try {
      await adminService.updateUserRole(userId, newRole);
      await loadAllData();
    } catch (err) {
      console.error(err);
      alert('Failed to update user role.');
    }
  };

  // Blog Actions
  const handleSaveBlog = async (e) => {
    e.preventDefault();
    try {
      await blogService.create(blogForm);
      setShowBlogModal(false);
      setBlogForm({ title: '', category: 'Wellness', excerpt: '', content: '', image_url: '' });
      await loadAllData();
    } catch (err) {
      console.error(err);
      alert('Failed to save article.');
    }
  };

  const handleDeleteBlog = async (id) => {
    if (!window.confirm('Delete this blog post?')) return;
    try {
      await blogService.delete(id);
      await loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Title Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#e2ece5] pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#3d5a48] bg-[#eef4f0] px-3 py-1 rounded-full">
            Administrative Control Panel
          </span>
          <h1 className="text-3xl font-serif font-bold text-[#2d4335] mt-1">Management Dashboard</h1>
        </div>

        <button
          onClick={loadAllData}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#d8e4dc] text-xs font-semibold text-gray-700 hover:bg-[#f4f7f5] transition cursor-pointer shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#3d5a48] ${loading ? 'animate-spin' : ''}`} /> Sync Live Data
        </button>
      </div>

      {/* Metrics Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#e2ece5] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Users</p>
            <p className="text-2xl font-serif font-bold text-[#2d4335]">{stats?.total_users || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e2ece5] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Bookings</p>
            <p className="text-2xl font-serif font-bold text-[#2d4335]">{stats?.total_bookings || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e2ece5] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Gross Revenue</p>
            <p className="text-2xl font-serif font-bold text-[#2d4335]">${(stats?.total_revenue || 0).toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e2ece5] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Active Classes</p>
            <p className="text-2xl font-serif font-bold text-[#2d4335]">{stats?.active_classes || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e2ece5] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Blog Articles</p>
            <p className="text-2xl font-serif font-bold text-[#2d4335]">{stats?.blog_count || 0}</p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-gray-200 pb-2 scrollbar-none">
        {[
          { id: 'classes', label: `Classes (${classesList.length})` },
          { id: 'instructors', label: `Instructors (${instructorsList.length})` },
          { id: 'users', label: `Users (${usersList.length})` },
          { id: 'bookings', label: `Bookings (${bookingsList.length})` },
          { id: 'blogs', label: `Blog (${blogsList.length})` },
          { id: 'payments', label: `Payments (${paymentsList.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#3d5a48] text-white shadow-xs'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Class Management */}
      {activeTab === 'classes' && (
        <div className="bg-white rounded-3xl p-6 border border-[#e2ece5] shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-serif font-bold text-[#2d4335]">Manage Yoga Classes</h2>
            <button
              onClick={() => {
                setEditingClassId(null);
                setClassForm({
                  title: '',
                  description: '',
                  class_type: 'Vinyasa',
                  level: 'All Levels',
                  instructor: instructorsList[0]?.id || 1,
                  date_time: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
                  duration_minutes: 60,
                  price: 25.00,
                  capacity: 20,
                  location_type: 'Studio',
                  location_address: 'Serene Studio A, 108 Shanti Way',
                  image_url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800'
                });
                setShowClassModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#3d5a48] text-white rounded-xl text-xs font-semibold hover:bg-[#2d4335] transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add New Class
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-[#f8faf9] text-gray-600 font-semibold uppercase tracking-wider">
                  <th className="p-3">Class</th>
                  <th className="p-3">Style / Level</th>
                  <th className="p-3">Instructor</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Booked / Cap</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {classesList.map((c) => (
                  <tr key={c.id} className="hover:bg-[#fbfdfc]">
                    <td className="p-3 font-bold text-[#2d4335] flex items-center gap-3">
                      <img src={c.image_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      <span>{c.title}</span>
                    </td>
                    <td className="p-3">
                      <span className="bg-[#eef4f0] text-[#3d5a48] px-2 py-0.5 rounded font-medium mr-1">{c.class_type}</span>
                      <span className="text-gray-500">{c.level}</span>
                    </td>
                    <td className="p-3 text-gray-700">{c.instructor_detail?.full_name || 'Assigned'}</td>
                    <td className="p-3 font-bold text-gray-900">${parseFloat(c.price).toFixed(2)}</td>
                    <td className="p-3">{c.booked_count} / {c.capacity}</td>
                    <td className="p-3 text-right space-x-2">
                      <button onClick={() => openClassModalForEdit(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteClass(c.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Instructors */}
      {activeTab === 'instructors' && (
        <div className="bg-white rounded-3xl p-6 border border-[#e2ece5] shadow-xs space-y-6">
          <h2 className="text-lg font-serif font-bold text-[#2d4335]">Instructor Roster</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {instructorsList.map((inst) => (
              <div key={inst.id} className="bg-[#f8faf9] p-5 rounded-2xl border border-[#e2ece5] space-y-3">
                <div className="flex items-center gap-3">
                  <img src={inst.profile_image} alt="" className="w-12 h-12 rounded-full object-cover border border-[#3d5a48]" />
                  <div>
                    <h3 className="text-sm font-bold text-[#2d4335]">{inst.full_name}</h3>
                    <p className="text-xs text-[#4a6b5d] font-medium">{inst.expertise}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-500">{inst.experience_years} Years Experience • Rating: {inst.rating}/5.0</p>
                <p className="text-xs text-gray-600 italic line-clamp-2">{inst.bio}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Users */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl p-6 border border-[#e2ece5] shadow-xs space-y-6">
          <h2 className="text-lg font-serif font-bold text-[#2d4335]">Registered User Accounts & Roles</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-[#f8faf9] text-gray-600 font-semibold uppercase">
                  <th className="p-3">User</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Current Role</th>
                  <th className="p-3">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-[#fbfdfc]">
                    <td className="p-3 font-bold text-[#2d4335] flex items-center gap-2">
                      <img src={u.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100'} alt="" className="w-7 h-7 rounded-full object-cover" />
                      <span>{u.first_name} {u.last_name} ({u.username})</span>
                    </td>
                    <td className="p-3 text-gray-600">{u.email}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded text-[11px] font-bold capitalize ${
                        u.role === 'admin' ? 'bg-amber-100 text-amber-900' :
                        u.role === 'instructor' ? 'bg-purple-100 text-purple-900' : 'bg-emerald-100 text-emerald-900'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3">
                      <select
                        value={u.role}
                        onChange={(e) => handleUserRoleChange(u.id, e.target.value)}
                        className="px-2 py-1 bg-white border border-gray-300 rounded text-xs focus:outline-none"
                      >
                        <option value="student">student</option>
                        <option value="instructor">instructor</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Bookings */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-3xl p-6 border border-[#e2ece5] shadow-xs space-y-6">
          <h2 className="text-lg font-serif font-bold text-[#2d4335]">All Student Reservations</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-[#f8faf9] text-gray-600 font-semibold uppercase">
                  <th className="p-3">Booking ID</th>
                  <th className="p-3">Student</th>
                  <th className="p-3">Class</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookingsList.map((b) => (
                  <tr key={b.id} className="hover:bg-[#fbfdfc]">
                    <td className="p-3 font-mono font-bold text-[#3d5a48]">#{b.id}</td>
                    <td className="p-3 font-medium">{b.user_detail?.first_name || b.user_detail?.username}</td>
                    <td className="p-3 font-bold text-gray-800">{b.class_detail?.title}</td>
                    <td className="p-3 text-gray-500">{new Date(b.booked_at).toLocaleDateString()}</td>
                    <td className="p-3 font-bold">${parseFloat(b.amount_paid).toFixed(2)}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                        b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Blog */}
      {activeTab === 'blogs' && (
        <div className="bg-white rounded-3xl p-6 border border-[#e2ece5] shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-serif font-bold text-[#2d4335]">Manage Articles & Journal</h2>
            <button
              onClick={() => setShowBlogModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#3d5a48] text-white rounded-xl text-xs font-semibold hover:bg-[#2d4335] transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Write Article
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {blogsList.map((post) => (
              <div key={post.id} className="bg-[#f8faf9] p-4 rounded-2xl border border-[#e2ece5] flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#3d5a48] bg-[#eef4f0] px-2 py-0.5 rounded">{post.category}</span>
                  <h3 className="text-sm font-serif font-bold text-[#2d4335] mt-1">{post.title}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mt-1">{post.excerpt}</p>
                </div>
                <button onClick={() => handleDeleteBlog(post.id)} className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Payments */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-3xl p-6 border border-[#e2ece5] shadow-xs space-y-6">
          <h2 className="text-lg font-serif font-bold text-[#2d4335]">Payment & Transaction Logs</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-[#f8faf9] text-gray-600 font-semibold uppercase">
                  <th className="p-3">Transaction ID</th>
                  <th className="p-3">Payer</th>
                  <th className="p-3">Method</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paymentsList.map((p) => (
                  <tr key={p.id} className="hover:bg-[#fbfdfc]">
                    <td className="p-3 font-mono font-bold text-[#3d5a48]">{p.transaction_id}</td>
                    <td className="p-3">{p.user_detail?.first_name || p.user_detail?.username}</td>
                    <td className="p-3 text-gray-600">{p.payment_method}</td>
                    <td className="p-3 font-bold text-gray-900">${parseFloat(p.amount).toFixed(2)}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                        p.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3 text-gray-500">{new Date(p.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Class Create / Edit Modal */}
      {showClassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl border border-[#e2ece5]">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-serif font-bold text-[#2d4335]">
                {editingClassId ? 'Edit Yoga Class' : 'Create New Yoga Class'}
              </h3>
              <button onClick={() => setShowClassModal(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClass} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Class Title</label>
                <input
                  type="text"
                  required
                  value={classForm.title}
                  onChange={(e) => setClassForm({ ...classForm, title: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Class Type</label>
                  <select
                    value={classForm.class_type}
                    onChange={(e) => setClassForm({ ...classForm, class_type: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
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
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Level</label>
                  <select
                    value={classForm.level}
                    onChange={(e) => setClassForm({ ...classForm, level: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={classForm.price}
                    onChange={(e) => setClassForm({ ...classForm, price: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Capacity</label>
                  <input
                    type="number"
                    required
                    value={classForm.capacity}
                    onChange={(e) => setClassForm({ ...classForm, capacity: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Instructor</label>
                  <select
                    value={classForm.instructor}
                    onChange={(e) => setClassForm({ ...classForm, instructor: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  >
                    {instructorsList.map((inst) => (
                      <option key={inst.id} value={inst.id}>{inst.full_name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={classForm.date_time}
                  onChange={(e) => setClassForm({ ...classForm, date_time: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={classForm.description}
                  onChange={(e) => setClassForm({ ...classForm, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#3d5a48] text-white rounded-xl font-semibold hover:bg-[#2d4335] transition cursor-pointer"
              >
                Save Class
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Blog Create Modal */}
      {showBlogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl border border-[#e2ece5]">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-serif font-bold text-[#2d4335]">Write New Article</h3>
              <button onClick={() => setShowBlogModal(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBlog} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Article Title</label>
                <input
                  type="text"
                  required
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={blogForm.category}
                  onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Excerpt Summary</label>
                <input
                  type="text"
                  required
                  value={blogForm.excerpt}
                  onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Full Article Content</label>
                <textarea
                  rows={4}
                  required
                  value={blogForm.content}
                  onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#3d5a48] text-white rounded-xl font-semibold hover:bg-[#2d4335] transition cursor-pointer"
              >
                Publish Article
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
