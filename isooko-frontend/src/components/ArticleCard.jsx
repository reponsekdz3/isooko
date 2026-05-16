import React from 'react';
import { Link } from 'react-router-dom';
import { FiShare2, FiBookmark, FiEye, FiMessageSquare, FiClock } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { bookmarkAPI } from '../services/api.service';
import { useAuth } from '../context/AuthContext';

const readingTime = (content = '') => {
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
};

const ArticleCard = ({ article, horizontal = false }) => {
  const { user } = useAuth();

  const formatDate = (date) => {
    try { return formatDistanceToNow(new Date(date), { addSuffix: true }); } catch { return 'Recently'; }
  };

  const handleBookmark = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Sign in to bookmark articles'); return; }
    try {
      await bookmarkAPI.toggleBookmark(article.id);
      toast.success('Bookmark updated');
    } catch { toast.error('Could not update bookmark'); }
  };

  const handleShare = (e) => {
    e.preventDefault();
    const url = `${window.location.origin}/article/${article.slug}`;
    if (navigator.share) {
      navigator.share({ title: article.title, text: article.excerpt, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).then(() => toast.success('Link copied!')).catch(() => {});
    }
  };

  if (horizontal) {
    return (
      <Link to={`/article/${article.slug}`} className="group flex gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
        <div className="flex-shrink-0 w-24 h-20 rounded-lg overflow-hidden">
          <img
            src={article.thumbnail || article.featured_image || `https://picsum.photos/seed/${article.slug}/200/160`}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div className="flex-1 min-w-0">
          {article.category_name && (
            <span className="text-xs font-semibold text-primary-600">{article.category_name}</span>
          )}
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors mt-0.5">
            {article.title}
          </h3>
          <span className="text-xs text-gray-400 mt-1 block">{formatDate(article.published_at)}</span>
        </div>
      </Link>
    );
  }

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      <Link to={`/article/${article.slug}`} className="relative overflow-hidden block h-48">
        <img
          src={article.thumbnail || article.featured_image || `https://picsum.photos/seed/${article.slug}/400/280`}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          {article.is_breaking && (
            <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-md">BREAKING</span>
          )}
          {article.is_featured && !article.is_breaking && (
            <span className="bg-primary-600 text-white text-xs font-bold px-2 py-0.5 rounded-md">FEATURED</span>
          )}
          {article.is_trending && (
            <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-md">TRENDING</span>
          )}
          {article.is_pinned && (
            <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-0.5 rounded-md">EDITOR'S PICK</span>
          )}
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-2">
          {article.category_name && (
            <span
              className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: `${article.category_color || '#3b82f6'}15`, color: article.category_color || '#3b82f6' }}
            >
              {article.category_name}
            </span>
          )}
          <span className="text-xs text-gray-400">{formatDate(article.published_at)}</span>
        </div>

        <Link to={`/article/${article.slug}`} className="flex-1">
          <h3 className="font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors text-[15px] mb-2">
            {article.title}
          </h3>
          {article.excerpt && (
            <p className="text-gray-500 text-sm line-clamp-2">{article.excerpt}</p>
          )}
        </Link>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <FiEye size={12} /> {(article.view_count || 0).toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <FiMessageSquare size={12} /> {article.comment_count || 0}
            </span>
            {article.content && (
              <span className="flex items-center gap-1">
                <FiClock size={12} /> {readingTime(article.content)} min
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
              title="Share"
            >
              <FiShare2 size={14} />
            </button>
            <button
              onClick={handleBookmark}
              className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
              title="Bookmark"
            >
              <FiBookmark size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleCard;
