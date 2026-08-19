import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, HelpCircle } from 'lucide-react';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const faqs = [
    {
      q: "How do online virtual yoga classes work?",
      a: "Upon booking an online class, you will receive an instant link to join the HD live stream directly from your reservation dashboard."
    },
    {
      q: "What is your cancellation & refund policy?",
      a: "You can cancel any class reservation up to 2 hours prior to the session start time for a 100% instant refund back to your payment card."
    },
    {
      q: "Do I need prior yoga experience?",
      a: "Not at all! We offer dedicated 'Beginner' and 'All Levels' classes designed specifically to guide new practitioners safely step-by-step."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="text-3xl font-serif font-bold text-[#2d4335]">We're Here to Assist You</h1>
        <p className="text-xs text-gray-500 font-light">Have questions about class schedules, private sessions, or memberships? Reach out anytime.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Form */}
        <div className="md:col-span-7 bg-white rounded-3xl p-8 border border-[#e2ece5] shadow-xs space-y-6">
          <h2 className="text-xl font-serif font-bold text-[#2d4335]">Send Us a Message</h2>

          {submitted ? (
            <div className="bg-emerald-50 text-emerald-800 text-xs p-6 rounded-2xl border border-emerald-200 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-base font-bold">Message Delivered!</h3>
              <p className="text-gray-600">Thank you for writing to us. Our sanctuary support team will reply within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Send className="w-4 h-4" /> Send Inquiry
              </button>
            </form>
          )}
        </div>

        {/* Contact Info & FAQs */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-[#f8faf9] rounded-3xl p-6 border border-[#e2ece5] space-y-4 text-xs text-gray-600">
            <h3 className="text-sm font-serif font-bold text-[#2d4335] uppercase tracking-wider">Sanctuary Details</h3>
            <p className="flex items-center gap-2.5"><MapPin className="w-4 h-4 text-[#3d5a48]" /> 108 Shanti Way, Tranquil Haven, CA</p>
            <p className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-[#3d5a48]" /> +1 (800) YOGA-CONNECT</p>
            <p className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-[#3d5a48]" /> support@yogaconnect.com</p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#e2ece5] space-y-4">
            <h3 className="text-sm font-serif font-bold text-[#2d4335] flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#3d5a48]" /> Frequently Asked Questions
            </h3>
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div key={idx} className="border-b border-gray-100 pb-2">
                  <h4 className="text-xs font-bold text-[#2d4335]">{faq.q}</h4>
                  <p className="text-[11px] text-gray-500 font-light mt-0.5 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
