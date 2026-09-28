import React from 'react';
import { Shield, Users, Sun } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#4a6b5d] bg-[#eef4f0] px-3.5 py-1.5 rounded-full">
          Our Vision & Mission
        </span>
        <h1 className="text-4xl font-serif font-bold text-[#2d4335]">
          Cultivating Serenity, Harmony & Mindful Community
        </h1>
        <p className="text-sm text-gray-600 font-light leading-relaxed">
          YogaConnect was created with a simple yet powerful purpose: to make authentic yoga practices, expert instruction, and holistic wellness accessible to everyone, anywhere.
        </p>
      </div>

      {/* 3 Core Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="bg-white rounded-3xl p-8 border border-[#e2ece5] text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center mx-auto">
            <Sun className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-bold text-[#2d4335]">Holistic Health</h3>
          <p className="text-xs text-gray-500 font-light leading-relaxed">
            We honor yoga as more than just physical postures—incorporating pranayama breathwork, sound healing, and meditation for total wellbeing.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-[#e2ece5] text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-bold text-[#2d4335]">Inclusive Sanctuary</h3>
          <p className="text-xs text-gray-500 font-light leading-relaxed">
            Whether you are taking your first step onto the mat or deepening an advanced practice, our warm community welcomes all body types and levels.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-[#e2ece5] text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#eef4f0] text-[#3d5a48] flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-bold text-[#2d4335]">Expert Integrity</h3>
          <p className="text-xs text-gray-500 font-light leading-relaxed">
            Every instructor profile is verified, bringing years of certified training, safety guidelines, and individual care to every session.
          </p>
        </div>
      </div>
    </div>
  );
}
