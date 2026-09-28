import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { blogService } from '../services/api';
import { ArrowLeft, Calendar, MessageSquare, Send } from 'lucide-react';

export default function BlogDetail({ blogId: propBlogId, setActivePage }) {
  const { id } = useParams();
  const blogId = propBlogId || id;
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchPostAndComments = useCallback(async () => {
    setLoading(true);
    try {
      const pData = await blogService.getById(blogId);
      setPost(pData);
      setComments(pData.comments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [blogId]);

  useEffect(() => {
    if (blogId) {
      fetchPostAndComments();
    }
  }, [blogId, fetchPostAndComments]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const added = await blogService.addComment(blogId, newComment);
      setComments([...comments, added]);
      setNewComment('');
    } catch (err) {
      console.error(err);
      alert('Failed to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-xs text-gray-500">Loading blog post...</div>;
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-sm font-semibold text-gray-700">Blog article not found.</p>
        <Link to="/blog" className="mt-4 inline-block px-4 py-2 bg-[#3d5a48] text-white text-xs rounded-xl">
          Back to Articles
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#3d5a48] hover:text-[#2d4335] transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Journal Articles
      </Link>


      {/* Article Container */}
      <article className="bg-white rounded-3xl overflow-hidden border border-[#e2ece5] shadow-xs p-6 sm:p-10 space-y-6">
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#4a6b5d] bg-[#eef4f0] px-3 py-1 rounded-full">
            {post.category}
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#2d4335] leading-tight">
            {post.title}
          </h1>

          <div className="flex items-center gap-4 text-xs text-gray-500 border-b border-gray-100 pb-4">
            <span className="flex items-center gap-1"><Calendar className="w-4 h-4 text-[#3d5a48]" /> Published on {new Date(post.created_at).toLocaleDateString()}</span>
            <span className="flex items-center gap-1"><MessageSquare className="w-4 h-4 text-[#3d5a48]" /> {comments.length} Comments</span>
          </div>
        </div>

        <div className="rounded-2xl overflow-hidden h-80">
          <img
            src={post.image_url || 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800'}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="text-sm text-gray-700 leading-relaxed font-light space-y-4 whitespace-pre-line">
          {post.content}
        </div>
      </article>

      {/* Comments Section */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2ece5] shadow-xs space-y-6">
        <h3 className="text-xl font-serif font-bold text-[#2d4335] flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#3d5a48]" /> Reader Discussion ({comments.length})
        </h3>

        {/* Comment Input */}
        <form onSubmit={handleAddComment} className="space-y-3">
          <textarea
            rows={3}
            placeholder="Share your thoughts or questions on this article..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="w-full p-3 bg-[#fbfdfc] border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#3d5a48]"
            required
          ></textarea>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" /> {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>

        {/* Existing Comments List */}
        <div className="space-y-4 border-t border-gray-100 pt-4">
          {comments.length === 0 ? (
            <p className="text-xs text-gray-400 italic text-center py-4">No comments yet. Be the first to share your reflection!</p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="bg-[#f8faf9] rounded-2xl p-4 border border-[#e2ece5] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2d4335]">
                    {c.user_detail?.first_name || c.user_detail?.username || 'Community Member'}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {new Date(c.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-gray-600 font-light leading-relaxed">{c.comment_text}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
