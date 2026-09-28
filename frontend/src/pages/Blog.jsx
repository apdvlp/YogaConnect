import React, { useState, useEffect, useCallback } from 'react';
import { blogService } from '../services/api';
import { Search, Calendar, MessageSquare, ArrowRight } from 'lucide-react';

export default function Blog({ setSelectedBlogId, setActivePage }) {
  const [blogs, setBlogs] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  const categories = ['All', 'Breathwork', 'Philosophy', 'Wellness', 'Lifestyle'];

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await blogService.getAll({
        search,
        category: selectedCategory,
      });
      setBlogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="bg-[#3d5a48] text-white rounded-3xl p-8 sm:p-12 shadow-lg relative overflow-hidden text-center max-w-4xl mx-auto">
        <div className="relative z-10 space-y-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#e2c08d]">YogaConnect Journal</span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold">Mindful Living & Yoga Insights</h1>
          <p className="text-xs sm:text-sm text-[#d0e1d4] font-light leading-relaxed">
            Explore articles on ancient pranayama techniques, anatomical posture alignment, holistic wellness, and spiritual balance.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#e2ece5] flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#fbfdfc] border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#3d5a48] text-white shadow-xs'
                  : 'bg-[#f4f7f5] text-gray-700 hover:bg-[#e8efea]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Blog Cards Grid */}
      {loading ? (
        <div className="text-center py-16 text-xs text-gray-500">Loading articles...</div>
      ) : blogs.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-gray-300">
          <p className="text-sm font-semibold text-gray-700">No articles match your query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {blogs.map((article) => (
            <div
              key={article.id}
              onClick={() => { setSelectedBlogId(article.id); setActivePage('blogDetail'); }}
              className="bg-white rounded-2xl overflow-hidden border border-[#e2ece5] shadow-xs hover:shadow-lg transition cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="h-48 overflow-hidden relative">
                  <img
                    src={article.image_url || 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=500'}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-white/95 text-[#3d5a48] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded shadow-xs">
                    {article.category}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center gap-3 text-[11px] text-gray-400">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-[#3d5a48]" /> {new Date(article.created_at).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3 text-[#3d5a48]" /> {article.comment_count} Comments</span>
                  </div>

                  <h2 className="text-base font-serif font-bold text-[#2d4335] group-hover:text-[#4a6b5d] transition line-clamp-2">
                    {article.title}
                  </h2>

                  <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-[#f0f4f1] mt-4 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#3d5a48] group-hover:underline flex items-center gap-1">
                  Read Article <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
