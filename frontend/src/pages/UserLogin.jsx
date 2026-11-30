import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { Sparkles, CheckCircle2, User, Lock, ArrowRight, Mail, Phone, UserPlus, KeyRound, ArrowLeft, Upload, X } from 'lucide-react';
import defaultAvatar from '../assets/default-avatar.png';

export default function UserLogin({ initialMode = 'login' }) {
  const { login, register, defaultAvatar: ctxDefaultAvatar } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isRegisterMode, setIsRegisterMode] = useState(
    initialMode === 'register' || location.pathname === '/register'
  );
  const [isResetPasswordMode, setIsResetPasswordMode] = useState(false);
  const [resetStep, setResetStep] = useState(1); // 1: Email/Username, 2: New Password, 3: Success

  // Login Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Registration Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  // Reset Password State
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
      setSuccessMsg('Login successful! Redirecting...');
      setTimeout(() => {
        navigate('/');
      }, 800);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.response?.data?.username?.[0] || 'Invalid User ID or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    if (!validateEmail(email)) {
      setError('Please provide a valid email address.');
      setLoading(false);
      return;
    }

    try {
      const regData = {
        username: (username || '').trim() || (email.split('@')[0] + Math.floor(Math.random() * 1000)),
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        bio,
        role: 'student',
        password,
        avatar_url: avatarUrl || defaultAvatar
      };
      await register(regData);
      setSuccessMsg('Account created successfully! Redirecting...');
      setTimeout(() => {
        navigate('/');
      }, 1000);
    } catch (err) {
      console.error(err);
      let errMsg = 'Registration failed. Please try again.';
      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          errMsg = err.response.data;
        } else if (err.response.data.error) {
          errMsg = err.response.data.error;
        } else {
          // Extract specific DRF validation messages (e.g. username taken, password too short)
          const errors = Object.entries(err.response.data)
            .map(([field, msgs]) => {
              const msgText = Array.isArray(msgs) ? msgs.join(', ') : msgs;
              return `${field === 'username' ? 'Username' : field === 'password' ? 'Password' : field}: ${msgText}`;
            })
            .join(' | ');
          if (errors) errMsg = errors;
        }
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetRequest = async (e) => {
    e.preventDefault();
    if (!resetIdentifier.trim()) {
      setError('Please enter your User ID or registered Email.');
      return;
    }
    if (resetIdentifier.includes('@') && !validateEmail(resetIdentifier)) {
      setError('Please enter a valid email address format (e.g. student@example.com).');
      return;
    }
    setError('');
    setSuccessMsg('Account verified. Please create your new password.');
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
      setSuccessMsg(res.message || 'Password updated successfully! You can now log in with your new password.');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Password reset failed. Please ensure your username/email is correct.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-3xl shadow-xl max-w-md w-full overflow-hidden border border-[#e2ece5] animate-fadeIn">
        {/* Sage Green Brand Top Header */}
        <div className="bg-[#3d5a48] text-white p-6 text-center relative">
          <div className="w-20 h-20 mx-auto rounded-full border-4 border-white/20 overflow-hidden shadow-md mb-3 bg-[#2d4335]">
            <img src={activeAvatar} alt="Default User Avatar" className="w-full h-full object-cover" />
          </div>
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <Sparkles className="w-4 h-4 text-[#e2c08d]" />
            <span className="text-xs font-semibold uppercase tracking-widest text-[#e2c08d]">YogaConnect Portal</span>
          </div>
          <h2 className="text-2xl font-serif font-bold tracking-tight">
            {isResetPasswordMode
              ? 'Reset Account Password'
              : isRegisterMode
              ? 'Create Student Account'
              : 'Student & Member Login'}
          </h2>
          <p className="text-xs text-[#d0e1d4] mt-1">
            {isResetPasswordMode
              ? 'Recover access to your account securely'
              : isRegisterMode
              ? 'Register to start your yoga & mindfulness journey'
              : 'Sign in with your User ID to access your bookings'}
          </p>
        </div>

        {/* Tab Toggle Switcher (Visible when not resetting password) */}
        {!isResetPasswordMode && (
          <div className="grid grid-cols-2 bg-[#f4f7f5] border-b border-[#e2ece5] text-xs font-bold">
            <button
              type="button"
              onClick={() => { setIsRegisterMode(false); setError(''); setSuccessMsg(''); }}
              className={`py-3 transition cursor-pointer flex items-center justify-center gap-1.5 ${
                !isRegisterMode ? 'bg-white text-[#3d5a48] border-b-2 border-[#3d5a48]' : 'text-gray-500 hover:text-[#3d5a48]'
              }`}
            >
              <User className="w-4 h-4" /> Sign In
            </button>
            <button
              type="button"
              onClick={() => { setIsRegisterMode(true); setError(''); setSuccessMsg(''); }}
              className={`py-3 transition cursor-pointer flex items-center justify-center gap-1.5 ${
                isRegisterMode ? 'bg-white text-[#3d5a48] border-b-2 border-[#3d5a48]' : 'text-gray-500 hover:text-[#3d5a48]'
              }`}
            >
              <UserPlus className="w-4 h-4" /> Create Account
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
                    <label className="block font-semibold text-[#2d4335] mb-1.5">User ID or Registered Email</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. student1 or student@yogaconnect.com"
                        value={resetIdentifier}
                        onChange={(e) => setResetIdentifier(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-2xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white font-bold rounded-2xl transition shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? 'Sending Code...' : 'Send Password Reset Code'}
                    <KeyRound className="w-4 h-4 text-[#e2c08d]" />
                  </button>
                </form>
              )}

              {resetStep === 2 && (
                <form onSubmit={handleResetSubmit} className="space-y-4">
                  <div>
                    <label className="block font-semibold text-[#2d4335] mb-1.5">New Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        placeholder="Enter new password (min 6 chars)"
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
                        placeholder="Re-enter new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-2xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white font-bold rounded-2xl transition shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? 'Updating Password...' : 'Save New Password'}
                    <CheckCircle2 className="w-4 h-4 text-[#e2c08d]" />
                  </button>
                </form>
              )}

              {resetStep === 3 && (
                <button
                  onClick={() => { setIsResetPasswordMode(false); setResetStep(1); setError(''); setSuccessMsg(''); }}
                  className="w-full py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white font-bold rounded-2xl transition shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  Return to Sign In Page
                </button>
              )}

              <button
                onClick={() => { setIsResetPasswordMode(false); setResetStep(1); setError(''); setSuccessMsg(''); }}
                className="w-full py-2 text-xs font-semibold text-gray-600 hover:text-[#3d5a48] flex items-center justify-center gap-1.5 cursor-pointer mt-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
              </button>
            </div>
          ) : !isRegisterMode ? (
            /* SIGN IN FORM */
            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#2d4335] mb-1.5">User ID / Username</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your User ID (e.g. student1)"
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
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-2xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white font-bold rounded-2xl transition shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              >
                {loading ? 'Authenticating...' : 'Sign In as Student'}
                <ArrowRight className="w-4 h-4 text-[#e2c08d]" />
              </button>
            </form>
          ) : (
            /* CREATE ACCOUNT / REGISTER FORM */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2d4335] mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Emma"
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
                    placeholder="Watson"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2d4335] mb-1">Email Address</label>
                <div className="relative">
                  <Mail className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${
                    emailTouched && email && !validateEmail(email) ? 'text-rose-500' : 'text-gray-400'
                  }`} />
                  <input
                    type="email"
                    required
                    placeholder="emma@example.com"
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
                    ⚠️ Please enter a valid email address (e.g. name@example.com)
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-[#2d4335] mb-1">Desired User ID / Username</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Choose a username..."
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
                    placeholder="Create a strong password"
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
                    Profile Photo <span className="text-gray-400 font-normal">(Optional)</span>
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
                    alt="Profile Preview"
                    className="w-10 h-10 rounded-full object-cover border border-[#3d5a48] shrink-0 shadow-2xs"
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
                <label className="block font-semibold text-[#2d4335] mb-1">Yoga Goals / Bio (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Share your mindfulness journey goals..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white font-bold rounded-2xl transition shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              >
                {loading ? 'Creating Account...' : 'Register Student Account'}
                <UserPlus className="w-4 h-4 text-[#e2c08d]" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
