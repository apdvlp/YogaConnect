import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { CheckCircle2, Upload, X } from 'lucide-react';
import defaultAvatar from '../assets/default-avatar.png';

export default function Profile() {
  const { user, setUser, defaultAvatar: ctxDefaultAvatar } = useAuth();
  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');

  const activeAvatar = avatarUrl || ctxDefaultAvatar || defaultAvatar;

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const validateEmail = (str) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(String(str).trim().toLowerCase());
    if (email && !validateEmail(email)) {
      setMessage('⚠️ Please enter a valid email address (e.g. name@example.com).');
      return;
    }

    setSaving(true);
    try {
      const updated = await authService.updateProfile({
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        bio,
        avatar_url: avatarUrl
      });
      setUser(updated);
      setMessage('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      setMessage('Failed to save profile updates.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-white rounded-3xl p-8 border border-[#e2ece5] shadow-xs space-y-6">
        <div className="flex items-center gap-4 border-b border-[#e2ece5] pb-6">
          <img
            src={activeAvatar}
            alt={firstName}
            className="w-20 h-20 rounded-full object-cover border-2 border-[#3d5a48]"
          />
          <div>
            <h1 className="text-2xl font-serif font-bold text-[#2d4335]">
              {firstName} {lastName}
            </h1>
            <span className="text-xs font-semibold bg-[#eef4f0] text-[#3d5a48] px-2.5 py-0.5 rounded uppercase tracking-wider">
              Role: {user?.role || 'Student'}
            </span>
          </div>
        </div>

        {message && (
          <div className="bg-emerald-50 text-emerald-800 text-xs p-3 rounded-xl border border-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">First Name</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Last Name</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-gray-700">
                Avatar Image <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="text-[11px] text-rose-600 hover:underline cursor-pointer flex items-center gap-0.5"
                >
                  <X className="w-3 h-3" /> Reset to Default Silhouette
                </button>
              )}
            </div>
            <div className="flex items-center gap-3 bg-gray-50 p-2.5 border border-gray-300 rounded-xl">
              <img
                src={activeAvatar}
                alt="Profile Avatar"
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
            <label className="block text-xs font-medium text-gray-700 mb-1">Bio / Personal Quote</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white rounded-xl text-xs font-semibold transition shadow-xs cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
