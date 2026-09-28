import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Sparkles, CheckCircle2, Upload } from 'lucide-react';

export default function AuthModal({ isOpen, onClose }) {
  const { login, register, defaultAvatar } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  // Form Fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      if (isRegisterMode) {
        const validateEmail = (str) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(String(str).trim().toLowerCase());
        if (!email || !validateEmail(email)) {
          setError('Please enter a valid email address (e.g. name@example.com).');
          setLoading(false);
          return;
        }
        // Register new Student account
        await register({
          username,
          password,
          email,
          first_name: firstName,
          last_name: lastName,
          role: 'student',
          phone,
          bio,
          avatar_url: avatarUrl || defaultAvatar
        });
        setSuccessMsg('Account created successfully! You are now logged in as a student.');
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        // Login existing account
        await login(username, password);
        setSuccessMsg('Login successful!');
        setTimeout(() => {
          onClose();
        }, 800);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.response?.data?.username?.[0] || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-[#d8e4dc]">
        {/* Header */}
        <div className="bg-[#3d5a48] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#e2c08d]" />
            <h3 className="text-lg font-serif font-semibold">
              {isRegisterMode ? 'Create Student Account' : 'Student & Member Sign In'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="bg-rose-50 text-rose-700 text-xs p-3 rounded-xl border border-rose-200">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 text-emerald-800 text-xs p-3 rounded-xl border border-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            {isRegisterMode && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-gray-700 mb-1">First Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Jane"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl focus:ring-1 focus:ring-[#3d5a48]"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-700 mb-1">Last Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Doe"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl focus:ring-1 focus:ring-[#3d5a48]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="jane@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl focus:ring-1 focus:ring-[#3d5a48]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block font-medium text-gray-700 mb-1">Username</label>
              <input
                type="text"
                required
                placeholder="Choose a username..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl focus:ring-1 focus:ring-[#3d5a48]"
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                required
                placeholder="Enter password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl focus:ring-1 focus:ring-[#3d5a48]"
              />
            </div>

            {isRegisterMode && (
              <>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-medium text-gray-700">
                      Profile Photo <span className="text-gray-400 font-normal">(Optional)</span>
                    </label>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('')}
                        className="text-[11px] text-rose-600 hover:underline cursor-pointer flex items-center gap-0.5"
                      >
                        <X className="w-3 h-3" /> Clear Photo
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 bg-gray-50 p-2 border rounded-xl">
                    <img
                      src={avatarUrl || defaultAvatar}
                      alt="Avatar Preview"
                      className="w-9 h-9 rounded-full object-cover border border-[#3d5a48] shrink-0"
                    />
                    <div className="flex-1">
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#eef4f0] hover:bg-[#dce9df] text-[#2d4335] text-[11px] font-bold rounded-lg border border-[#c4dacb] cursor-pointer transition shrink-0">
                        <Upload className="w-3 h-3 text-[#3d5a48]" /> Device File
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
                  <label className="block font-medium text-gray-700 mb-1">Phone Number (Optional)</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 019-2831"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl focus:ring-1 focus:ring-[#3d5a48]"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-1">Yoga Goals / Bio (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="Tell us about your yoga journey..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl focus:ring-1 focus:ring-[#3d5a48]"
                  ></textarea>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white font-semibold rounded-xl transition shadow-md cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading
                ? 'Processing...'
                : isRegisterMode
                ? 'Create Student Account'
                : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Sign In Options */}
          {!isRegisterMode && (
            <div className="bg-[#f4f7f5] p-3 rounded-2xl border border-[#e2ece5] space-y-2">
              <p className="text-[11px] font-semibold text-[#3d5a48] text-center">Quick Demo Login Shortcuts</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    setUsername('student1');
                    setPassword('student123');
                    try {
                      await login('student1', 'student123');
                    } catch (e) {
                      // Fallback for mock demo
                      login('student1', 'student123');
                    }
                    setSuccessMsg('Logged in as Student');
                    setTimeout(onClose, 600);
                  }}
                  className="py-1.5 px-3 bg-white hover:bg-emerald-50 border border-[#d8e4dc] rounded-xl text-xs font-semibold text-[#2d4335] shadow-2xs transition cursor-pointer text-center"
                >
                  👤 Login as Student
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setUsername('admin');
                    setPassword('admin123');
                    try {
                      await login('admin', 'admin123');
                    } catch (e) {
                      // Fallback for mock demo
                      login('admin', 'admin123');
                    }
                    setSuccessMsg('Logged in as Administrator');
                    setTimeout(onClose, 600);
                  }}
                  className="py-1.5 px-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white rounded-xl text-xs font-semibold shadow-2xs transition cursor-pointer text-center"
                >
                  ⚡ Login as Admin
                </button>
              </div>
            </div>
          )}

          {/* Toggle Register / Login */}
          <div className="border-t border-gray-100 pt-3 text-center text-xs text-gray-600">
            {isRegisterMode ? (
              <p>
                Already have an account?{' '}
                <button
                  onClick={() => { setIsRegisterMode(false); setError(''); }}
                  className="font-bold text-[#3d5a48] hover:underline cursor-pointer"
                >
                  Sign In Here
                </button>
              </p>
            ) : (
              <p>
                Don't have a student account yet?{' '}
                <button
                  onClick={() => { setIsRegisterMode(true); setError(''); }}
                  className="font-bold text-[#3d5a48] hover:underline cursor-pointer"
                >
                  Create Account Here
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
