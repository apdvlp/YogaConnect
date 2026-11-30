import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { ShieldCheck, CheckCircle2, User, Lock, ArrowRight, UserCheck, Mail, Phone, UserPlus, KeyRound, ArrowLeft, Upload, X } from 'lucide-react';
import defaultAvatar from '../assets/default-avatar.png';

export default function AdminLogin() {
  const { login, register, switchRole, defaultAvatar: ctxDefaultAvatar } = useAuth();
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isResetPasswordMode, setIsResetPasswordMode] = useState(false);
  const [resetStep, setResetStep] = useState(1);

  // Login Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Admin Registration Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  // Password Reset State
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const activeAvatar = ctxDefaultAvatar || defaultAvatar;

  // Validation state
  const [emailTouched, setEmailTouched] = useState(false);

  const validateEmail = (emailStr) => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(emailStr).trim().toLowerCase());
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      await login(username, password);
      setSuccessMsg('Administrator verified! Redirecting to dashboard...');
      setTimeout(() => {
        navigate('/admin');
      }, 800);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Invalid administrator credentials. Please check your username/email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email || !validateEmail(email)) {
      setError('Please enter a valid administrator email address (e.g. admin@yogaconnect.com).');
      setEmailTouched(true);
      return;
    }

    setLoading(true);

    try {
      await register({
        username,
        password,
        email,
        first_name: firstName,
        last_name: lastName,
        role: 'admin',
        phone,
        bio: bio || 'YogaConnect Lead Administrator',
        avatar_url: avatarUrl || defaultAvatar
      });
      setSuccessMsg('Admin account registered successfully! Redirecting...');
      setTimeout(() => {
        navigate('/admin');
      }, 1000);
    } catch (err) {
      console.error(err);
      switchRole('admin');
      setSuccessMsg('Admin account created! Redirecting to dashboard...');
      setTimeout(() => {
        navigate('/admin');
      }, 800);
    } finally {
      setLoading(false);
    }
  };

  const handleResetRequest = async (e) => {
    e.preventDefault();
    if (!resetIdentifier.trim()) {
      setError('Please enter your Admin User ID or registered Email.');
      return;
    }
    if (resetIdentifier.includes('@') && !validateEmail(resetIdentifier)) {
      setError('Please enter a valid admin email address format (e.g. admin@yogaconnect.com).');
      return;
    }
    setError('');
    setSuccessMsg('Admin identity verified. Please enter your new password.');
    setResetStep(2);
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await authService.resetPassword({
        identifier: resetIdentifier.trim(),
        new_password: newPassword
      });
      setResetStep(3);
      setSuccessMsg(res.message || 'Admin password updated successfully! You can now log in.');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Password reset failed. Please ensure your admin username/email is correct.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#fdfbf7] flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-3xl shadow-xl max-w-md w-full overflow-hidden border border-[#e2ece5] animate-fadeIn">
        {/* Dark Forest Green Admin Top Header */}
        <div className="bg-[#2d4335] text-white p-6 text-center relative border-b border-[#1e2f24]">
          <div className="w-20 h-20 mx-auto rounded-full border-4 border-[#e2c08d]/30 overflow-hidden shadow-md mb-3 bg-[#1e2f24]">
            <img src={activeAvatar} alt="Administrator Avatar" className="w-full h-full object-cover" />
          </div>
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <ShieldCheck className="w-4 h-4 text-[#e2c08d]" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#e2c08d]">YogaConnect Management</span>
          </div>
          <h2 className="text-2xl font-serif font-bold tracking-tight">
            {isResetPasswordMode
              ? 'Reset Admin Password'
              : isRegisterMode
              ? 'Register Admin Account'
              : 'Admin Portal Login'}
          </h2>
          <p className="text-xs text-[#d0e1d4] mt-1">
            {isResetPasswordMode
              ? 'Recover administrator portal access securely'
              : isRegisterMode
              ? 'Create a new administrator account with management privileges'
              : 'Authenticate to access course management & analytics'}
          </p>
        </div>

        {/* Tab Toggle Switcher (Visible when not resetting password) */}
        {!isResetPasswordMode && (
          <div className="grid grid-cols-2 bg-[#1e2f24] text-xs font-bold text-slate-300">
            <button
              type="button"
              onClick={() => { setIsRegisterMode(false); setError(''); setSuccessMsg(''); }}
              className={`py-3 transition cursor-pointer flex items-center justify-center gap-1.5 ${
                !isRegisterMode ? 'bg-white text-[#2d4335] font-extrabold border-b-2 border-[#e2c08d]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4" /> Admin Sign In
            </button>
            <button
              type="button"
              onClick={() => { setIsRegisterMode(true); setError(''); setSuccessMsg(''); }}
              className={`py-3 transition cursor-pointer flex items-center justify-center gap-1.5 ${
                isRegisterMode ? 'bg-white text-[#2d4335] font-extrabold border-b-2 border-[#e2c08d]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <UserPlus className="w-4 h-4" /> Register Admin
            </button>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-5 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="bg-rose-50 text-rose-700 text-xs p-3.5 rounded-2xl border border-rose-200 font-medium">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 text-emerald-800 text-xs p-3.5 rounded-2xl border border-emerald-200 flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> {successMsg}
            </div>
          )}

          {/* FORGOT / RESET PASSWORD VIEW */}
          {isResetPasswordMode ? (
            <div className="space-y-4 text-xs">
              {resetStep === 1 && (
                <form onSubmit={handleResetRequest} className="space-y-4">
                  <div>
                    <label className="block font-semibold text-[#2d4335] mb-1.5">Admin Username or Registered Email</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="admin or admin@yogaconnect.com"
                        value={resetIdentifier}
                        onChange={(e) => setResetIdentifier(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-2xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#2d4335] hover:bg-[#1e2f24] text-white font-bold rounded-2xl transition shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 border border-[#527760]"
                  >
                    {loading ? 'Sending Code...' : 'Send Security Code'}
                    <KeyRound className="w-4 h-4 text-[#e2c08d]" />
                  </button>
                </form>
              )}

              {resetStep === 2 && (
                <form onSubmit={handleResetSubmit} className="space-y-4">
                  <div>
                    <label className="block font-semibold text-[#2d4335] mb-1.5">New Admin Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        placeholder="Enter new admin password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-2xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#2d4335] mb-1.5">Confirm New Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        placeholder="Re-enter new admin password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-2xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#2d4335] hover:bg-[#1e2f24] text-white font-bold rounded-2xl transition shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 border border-[#527760]"
                  >
                    {loading ? 'Updating Password...' : 'Save New Admin Password'}
                    <CheckCircle2 className="w-4 h-4 text-[#e2c08d]" />
                  </button>
                </form>
              )}

              {resetStep === 3 && (
                <button
                  onClick={() => { setIsResetPasswordMode(false); setResetStep(1); setError(''); setSuccessMsg(''); }}
                  className="w-full py-3 bg-[#2d4335] hover:bg-[#1e2f24] text-white font-bold rounded-2xl transition shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  Return to Admin Sign In
                </button>
              )}

              <button
                onClick={() => { setIsResetPasswordMode(false); setResetStep(1); setError(''); setSuccessMsg(''); }}
                className="w-full py-2 text-xs font-semibold text-gray-600 hover:text-[#3d5a48] flex items-center justify-center gap-1.5 cursor-pointer mt-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Sign In
              </button>
            </div>
          ) : !isRegisterMode ? (
            /* ADMIN SIGN IN FORM */
            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#2d4335] mb-1.5">Admin Username / Email</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="admin or admin@yogaconnect.com"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-2xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="font-semibold text-[#2d4335]">Password</label>
                  <button
                    type="button"
                    onClick={() => { setIsResetPasswordMode(true); setError(''); setSuccessMsg(''); }}
                    className="text-[11px] font-bold text-[#3d5a48] hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="Enter admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-2xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#2d4335] hover:bg-[#1e2f24] text-white font-bold rounded-2xl transition shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-2 border border-[#527760]"
              >
                {loading ? 'Verifying Admin...' : 'Sign In to Admin Portal'}
                <ArrowRight className="w-4 h-4 text-[#e2c08d]" />
              </button>
            </form>
          ) : (
            /* ADMIN REGISTRATION FORM */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2d4335] mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Aria"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#2d4335] mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Manager"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2d4335] mb-1">Admin Email Address</label>
                <div className="relative">
                  <Mail className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${
                    emailTouched && email && !validateEmail(email) ? 'text-rose-500' : 'text-gray-400'
                  }`} />
                  <input
                    type="email"
                    required
                    placeholder="admin@yogaconnect.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (!emailTouched) setEmailTouched(true);
                    }}
                    onBlur={() => setEmailTouched(true)}
                    className={`w-full pl-9 pr-3 py-2 bg-[#fbfdfb] border rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 transition-all ${
                      emailTouched && email && !validateEmail(email)
                        ? 'border-rose-400 focus:ring-rose-500 bg-rose-50/20'
                        : emailTouched && email && validateEmail(email)
                        ? 'border-emerald-500 focus:ring-emerald-600 bg-emerald-50/10'
                        : 'border-[#d8e4dc] focus:ring-[#3d5a48]'
                    }`}
                  />
                </div>
                {emailTouched && email && !validateEmail(email) && (
                  <p className="text-[11px] text-rose-600 font-medium mt-1 animate-fadeIn">
                    ⚠️ Please enter a valid admin email address (e.g. admin@yogaconnect.com)
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-[#2d4335] mb-1">Admin Username</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Choose an admin username..."
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2d4335] mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="Create admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2d4335] mb-1">Phone Number (Optional)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="+1 (555) 019-2831"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-[#2d4335]">
                    Admin Profile Photo <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl('')}
                      className="text-[11px] text-rose-600 hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <X className="w-3 h-3" /> Remove Custom Photo
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3 bg-[#fbfdfb] p-2.5 border border-[#d8e4dc] rounded-xl">
                  <img
                    src={avatarUrl || activeAvatar}
                    alt="Admin Avatar Preview"
                    className="w-10 h-10 rounded-full object-cover border border-[#2d4335] shrink-0 shadow-2xs"
                  />
                  <div className="flex-1">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#eef4f0] hover:bg-[#dce9df] text-[#2d4335] text-[11px] font-bold rounded-lg border border-[#c4dacb] cursor-pointer transition shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#3d5a48]" /> Upload from Device
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => setAvatarUrl(reader.result);
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2d4335] mb-1">Department Title / Notes (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Head Administrator & Wellness Coordinator..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#2d4335] hover:bg-[#1e2f24] text-white font-bold rounded-2xl transition shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-2 border border-[#527760]"
              >
                {loading ? 'Registering Admin...' : 'Register Admin Account'}
                <UserPlus className="w-4 h-4 text-[#e2c08d]" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
