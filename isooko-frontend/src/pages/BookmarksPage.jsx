import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookmarkAPI } from '../services/api.service';
import ArticleCard from '../components/ArticleCard';
import { FiBookmark, FiLoader } from 'react-icons/fi';
import { RiBookmarkFill } from 'react-icons/ri';
import toast from 'react-hot-toast';

const SkeletonCard = () => (
  <div className="card overflow-hidden animate-pulse">
    <div className="h-44 bg-neutral-200" />
    <div className="p-4 space-y-2">
      <div className="h-2.5 bg-neutral-200 rounded w-1/4" />
      <div className="h-4 bg-neutral-200 rounded w-full" />
      <div className="h-4 bg-neutral-200 rounded w-4/5" />
    </div>
  </div>
);

export default function BookmarksPage() {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    bookmarkAPI.getBookmarks()
      .then(r => setBookmarks(r.data?.data || r.data || []))
      .catch(() => toast.error('Could not load bookmarks'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleRemove = async (articleId) => {
    try {
      await bookmarkAPI.toggleBookmark(articleId);
      setBookmarks(prev => prev.filter(b => (b.article_id || b.id) !== articleId));
      toast.success('Bookmark removed');
    } catch { toast.error('Could not remove bookmark'); }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center max-w-md px-6">
          <div className="w-20 h-20 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-6">
            <FiBookmark size={32} className="text-primary-600" />
          </div>
          <h2 className="font-display font-bold text-navy-900 text-2xl mb-2">Your Bookmarks</h2>
          <p className="text-neutral-500 mb-6">Sign in to save articles and access them from anywhere.</p>
          <Link to="/login" className="btn-primary btn-lg">Sign In</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* Header */}
      <div className="bg-navy-900">
        <div className="max-w-screen-xl mx-auto px-4 py-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-navy-800 border border-navy-700 flex items-center justify-center">
              <RiBookmarkFill size={28} className="text-cyan-400" />
            </div>
            <div>
              <h1 className="text-white font-display font-bold text-3xl">Saved Articles</h1>
              <p className="text-neutral-400 text-sm mt-0.5">{bookmarks.length} article{bookmarks.length !== 1 ? 's' : ''} saved</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-5">
              <FiBookmark size={32} className="text-primary-300" />
            </div>
            <h3 className="font-display font-bold text-navy-900 text-xl mb-2">No bookmarks yet</h3>
            <p className="text-neutral-500 text-sm mb-6">
              Click the bookmark icon on any article to save it here for later.
            </p>
            <Link to="/" className="btn-primary">Browse Articles</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {bookmarks.map(bm => {
              const article = bm.article || bm;
              return (
                <div key={bm.id || article.id} className="relative group">
                  <ArticleCard article={article} variant="default" showExcerpt={false} />
                  <button
                    onClick={() => handleRemove(article.id)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 border border-neutral-200 flex items-center justify-center text-neutral-500 hover:text-primary-600 hover:border-primary-200 opacity-0 group-hover:opacity-100 transition-all shadow-sm z-10"
                    title="Remove bookmark"
                  >
                    <FiBookmark size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
