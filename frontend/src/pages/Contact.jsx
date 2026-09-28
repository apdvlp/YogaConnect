import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { contactService } from '../services/api';
import {
  Mail, Phone, MapPin, Send, CheckCircle2, HelpCircle, Clock,
  MessageSquare, ChevronDown, Search, Sparkles, ExternalLink, ShieldCheck, RefreshCw
} from 'lucide-react';

export default function Contact() {
  const { user } = useAuth();

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('General Inquiry');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  // Auto-fill logged in user info
  useEffect(() => {
    if (user) {
      if (user.first_name || user.last_name) {
        setName(`${user.first_name || ''} ${user.last_name || ''}`.trim());
      } else if (user.username) {
        setName(user.username);
      }
      if (user.email) setEmail(user.email);
      if (user.phone) setPhone(user.phone);
    }
  }, [user]);

  // Form Submission & UX State
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedData, setSubmittedData] = useState(null);
  const [emailTouched, setEmailTouched] = useState(false);

  // FAQ State
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const validateEmail = (emailStr) => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(emailStr).trim().toLowerCase());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!validateEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      setEmailTouched(true);
      return;
    }

    setLoading(true);

    try {
      const res = await contactService.sendMessage({
        name,
        email,
        phone,
        topic,
        subject,
        message
      });
      setSubmittedData(res.data || { id: Math.floor(1000 + Math.random() * 9000), name, subject, topic });
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || err.response?.data?.email?.[0] || 'Failed to submit inquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmittedData(null);
    setSubject('');
    setMessage('');
    setErrorMsg('');
  };

  const faqsList = [
    {
      q: "How do online live virtual yoga classes work?",
      a: "Upon reserving an online class, an instant direct HD stream link is activated in your My Bookings dashboard. You will also receive an automated email confirmation with calendar sync options 15 minutes before the session starts.",
      cat: "Virtual Classes"
    },
    {
      q: "What is the cancellation and booking policy?",
      a: "Classes can be cancelled or rescheduled directly from your student portal up to 2 hours prior to the session start time without any penalty.",
      cat: "Bookings"
    },
    {
      q: "Do I need prior yoga experience or specialized equipment?",
      a: "Not at all! We offer dedicated 'Beginner' and 'All Levels' classes designed specifically to guide new practitioners safely step-by-step. For online classes, all you need is a comfortable yoga mat and open floor space.",
      cat: "Guidance"
    },
    {
      q: "Can I book private 1-on-1 sessions with Master Instructors?",
      a: "Yes, private sessions can be requested directly through this contact form by choosing 'Private Session Request' as your inquiry topic. Our concierge team will match you with your preferred instructor.",
      cat: "Private Sessions"
    },
    {
      q: "What health and safety protocols are followed in studio?",
      a: "Our sanctuary features state-of-the-art HEPA air purification systems, sanitized eco-friendly mats, spacious mat spacing, and complimentary herbal hydration stations.",
      cat: "Studio"
    }
  ];

  const filteredFaqs = faqsList.filter(faq =>
    faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.a.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.cat.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#fdfbf7] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#eef4f0] border border-[#d2e4d8] text-[#2d4335] text-xs font-bold tracking-wide uppercase">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Sanctuary Concierge & Support
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#2d4335] tracking-tight">
            We're Here to Assist Your Mindfulness Journey
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 font-light leading-relaxed">
            Have questions about class schedules, private masterclasses, memberships, or studio visits? Our dedicated support team responds within 24 hours.
          </p>
        </div>

        {/* Contact Form & Information Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Contact Form Card */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#e2ece5] shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-[#e2ece5] pb-4">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#2d4335] flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#3d5a48]" /> Send Us an Inquiry
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">Fill out the details below and we will get back to you promptly.</p>
              </div>
              {user && (
                <span className="text-[11px] font-semibold bg-[#eef4f0] text-[#3d5a48] px-2.5 py-1 rounded-full border border-[#d2e4d8] hidden sm:inline-block">
                  Verified Student User
                </span>
              )}
            </div>

            {errorMsg && (
              <div className="bg-rose-50 text-rose-700 text-xs p-3.5 rounded-2xl border border-rose-200 font-medium animate-fadeIn">
                ⚠️ {errorMsg}
              </div>
            )}

            {submittedData ? (
              <div className="bg-emerald-50 text-emerald-900 text-xs p-8 rounded-2xl border border-emerald-200 text-center space-y-4 animate-fadeIn">
                <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-xs">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-700 bg-emerald-200/60 px-3 py-1 rounded-full">
                    Reference ID: #MSG-{submittedData.id || '10823'}
                  </span>
                  <h3 className="text-xl font-serif font-bold text-emerald-900 mt-2">Inquiry Delivered Successfully!</h3>
                  <p className="text-xs text-emerald-800 font-light mt-1 max-w-md mx-auto leading-relaxed">
                    Thank you, <strong>{name}</strong>. Your message regarding <em>"{subject}"</em> has been received by our Sanctuary Support team.
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-emerald-200 text-left text-xs space-y-1.5 max-w-md mx-auto text-gray-700">
                  <p className="flex justify-between font-semibold border-b pb-1">
                    <span>Topic:</span> <span className="text-[#3d5a48]">{topic}</span>
                  </p>
                  <p className="flex justify-between font-semibold border-b pb-1">
                    <span>Email Confirmation:</span> <span className="text-gray-600">{email}</span>
                  </p>
                  <p className="flex justify-between font-semibold pt-0.5">
                    <span>Estimated Response:</span> <span className="text-emerald-700 font-bold">Within 24 Hours</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-2.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white font-bold rounded-xl text-xs transition shadow-xs cursor-pointer inline-flex items-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#e2c08d]" /> Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {/* Topic Selector */}
                <div>
                  <label className="block font-semibold text-[#2d4335] mb-1.5">Select Inquiry Topic</label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48] transition cursor-pointer"
                  >
                    <option value="General Inquiry">🧘 General Inquiry & Studio Information</option>
                    <option value="Class Schedule & Bookings">📅 Class Schedule & Booking Questions</option>
                    <option value="Memberships & Pricing">💳 Memberships & Class Pass Pricing</option>
                    <option value="Private Session Request">🌿 Private 1-on-1 Masterclass Request</option>
                    <option value="Technical Support">🛠️ Virtual Live Stream Technical Support</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-[#2d4335] mb-1">Your Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Maya Lin"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#2d4335] mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. maya@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (!emailTouched) setEmailTouched(true);
                      }}
                      onBlur={() => setEmailTouched(true)}
                      className={`w-full px-3.5 py-2.5 bg-[#fbfdfb] border rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 transition ${
                        emailTouched && email && !validateEmail(email)
                          ? 'border-rose-400 focus:ring-rose-500 bg-rose-50/20'
                          : emailTouched && email && validateEmail(email)
                          ? 'border-emerald-500 focus:ring-emerald-600 bg-emerald-50/10'
                          : 'border-[#d8e4dc] focus:ring-[#3d5a48]'
                      }`}
                    />
                    {emailTouched && email && !validateEmail(email) && (
                      <p className="text-[11px] text-rose-600 mt-1">⚠️ Please enter a valid email format.</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-[#2d4335] mb-1">Phone Number (Optional)</label>
                    <input
                      type="text"
                      placeholder="+1 (555) 019-2831"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#2d4335] mb-1">Subject Line *</label>
                    <input
                      type="text"
                      required
                      placeholder="Brief title of your inquiry..."
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-semibold text-[#2d4335]">Detailed Message *</label>
                    <span className="text-[10px] text-gray-400 font-mono">{message.length} chars</span>
                  </div>
                  <textarea
                    rows={4}
                    required
                    placeholder="How can our sanctuary team assist you today? Please share any relevant class dates or preferences..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3d5a48]"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50 mt-2"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-[#e2c08d]" /> Delivering Inquiry...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#e2c08d]" /> Send Inquiry to Sanctuary Support
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* RIGHT: Sanctuary Details & Studio Info */}
          <div className="lg:col-span-5 space-y-6">
            {/* Contact Details Card */}
            <div className="bg-[#2d4335] text-white rounded-3xl p-6 shadow-md border border-[#1e2f24] space-y-5">
              <div className="flex items-center justify-between border-b border-[#3d5a48] pb-3">
                <h3 className="font-serif font-bold text-base tracking-wide text-[#e2c08d] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" /> Sanctuary Headquarters
                </h3>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded-full font-bold text-[10px] border border-emerald-500/30">
                  Open Today
                </span>
              </div>

              <div className="space-y-4 text-xs font-light">
                <a
                  href="https://maps.google.com/?q=108+Shanti+Way+Tranquil+Haven+CA"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-3 hover:text-[#e2c08d] transition group"
                >
                  <div className="p-2 rounded-xl bg-[#3d5a48] text-[#e2c08d] shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-white group-hover:text-[#e2c08d]">Studio Address</p>
                    <p className="text-gray-300 mt-0.5">108 Shanti Way, Tranquil Haven, CA 90210</p>
                    <span className="text-[10px] text-[#e2c08d] underline inline-flex items-center gap-1 mt-1 font-semibold">
                      Open Google Maps Navigation <ExternalLink className="w-2.5 h-2.5" />
                    </span>
                  </div>
                </a>

                <a href="tel:18009642266" className="flex items-start gap-3 hover:text-[#e2c08d] transition group">
                  <div className="p-2 rounded-xl bg-[#3d5a48] text-[#e2c08d] shrink-0 mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-white group-hover:text-[#e2c08d]">Telephone & Whatsapp</p>
                    <p className="text-gray-300 mt-0.5">+1 (800) YOGA-CONNECT / (800) 964-2266</p>
                  </div>
                </a>

                <a href="mailto:support@yogaconnect.com" className="flex items-start gap-3 hover:text-[#e2c08d] transition group">
                  <div className="p-2 rounded-xl bg-[#3d5a48] text-[#e2c08d] shrink-0 mt-0.5">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-white group-hover:text-[#e2c08d]">Email Concierge</p>
                    <p className="text-gray-300 mt-0.5">support@yogaconnect.com</p>
                  </div>
                </a>

                <div className="flex items-start gap-3 pt-2 border-t border-[#3d5a48]">
                  <div className="p-2 rounded-xl bg-[#3d5a48] text-[#e2c08d] shrink-0 mt-0.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="w-full">
                    <p className="font-bold text-white mb-1">Sanctuary Hours (PST)</p>
                    <div className="grid grid-cols-2 text-[11px] text-gray-300 gap-1 font-mono">
                      <span>Mon - Fri:</span> <span className="font-semibold text-white">6:00 AM - 9:00 PM</span>
                      <span>Sat - Sun:</span> <span className="font-semibold text-white">7:00 AM - 7:00 PM</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Embedded Google Map Card */}
            <div className="bg-white rounded-3xl p-3 border border-[#e2ece5] shadow-xs overflow-hidden">
              <iframe
                title="YogaConnect Sanctuary Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d105753.86419736829!2d-118.49071536293425!3d34.0194543!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c2a4d31d4d39f7%3A0xd68910403ec4e7a8!2sSanta%20Monica%2C%20CA!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus"
                className="w-full h-44 rounded-2xl border-0"
                loading="lazy"
                allowFullScreen=""
              ></iframe>
            </div>
          </div>
        </div>

        {/* FAQs Accordion Section */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2ece5] shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2ece5] pb-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-[#2d4335] flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#3d5a48]" /> Frequently Asked Questions
              </h2>
              <p className="text-xs text-gray-500 font-light mt-0.5">Quick answers to common student inquiries.</p>
            </div>

            {/* FAQ Search Bar */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search FAQs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-[#fbfdfb] border border-[#d8e4dc] rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
              />
            </div>
          </div>

          <div className="space-y-3">
            {filteredFaqs.length === 0 ? (
              <p className="text-xs text-center text-gray-400 py-6 font-light">
                No matching FAQs found for "{searchQuery}". Send us a message above!
              </p>
            ) : (
              filteredFaqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="border border-[#e2ece5] rounded-2xl overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => setOpenFaqIndex(openFaqIndex === idx ? -1 : idx)}
                    className="w-full px-5 py-3.5 text-left bg-[#fbfdfb] hover:bg-[#f4f7f5] transition flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-[10px] font-bold bg-[#eef4f0] text-[#3d5a48] px-2 py-0.5 rounded-full border border-[#d2e4d8] uppercase">
                        {faq.cat}
                      </span>
                      <span className="text-xs font-bold text-[#2d4335]">{faq.q}</span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 transition-transform duration-200 shrink-0 ${
                        openFaqIndex === idx ? 'rotate-180 text-[#3d5a48]' : ''
                      }`}
                    />
                  </button>
                  {openFaqIndex === idx && (
                    <div className="px-5 py-3.5 bg-white border-t border-[#e2ece5] text-xs text-gray-600 font-light leading-relaxed animate-fadeIn">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
