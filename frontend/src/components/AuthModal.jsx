import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Sparkles, User, Mail, Lock, Phone, FileText, CheckCircle2 } from 'lucide-react';

export default function AuthModal({ isOpen, onClose }) {
  const { login, register } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  // Form Fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');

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
        // Register new Student account
        await register({
          username,
          password,
          email,
          first_name: firstName,
          last_name: lastName,
          role: 'student',
          phone,
          bio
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
