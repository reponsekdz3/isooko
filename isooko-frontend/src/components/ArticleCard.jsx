import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBookmark, FiEye, FiClock, FiShare2 } from 'react-icons/fi';
import { RiBookmarkFill } from 'react-icons/ri';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { bookmarkAPI } from '../services/api.service';
import { useAuth } from '../context/AuthContext';

const readingTime = (content = '') => {
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

const fmtDate = (d) => {
  try { return formatDistanceToNow(new Date(d), { addSuffix: true }); }
  catch { return 'Recently'; }
};

const fmtViews = (n) => {
  if (!n) return '0';
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
};

/* ─────────────────────────────────────────────────────────────
   variant="hero"   — large top card with image overlay
   variant="secondary" — medium card for hero sidebar
   variant="compact" — horizontal list card
   variant="default" — standard grid card
──────────────────────────────────────────────────────────────── */
const ArticleCard = ({ article, variant = 'default', showExcerpt = true }) => {
  const { user } = useAuth();
  const [bookmarked, setBookmarked] = useState(false);

  if (!article) return null;

  const mins = readingTime(article.content || '');
  const cat  = article.category_name || article.category?.name || '';
  const catSlug = article.category_slug || article.category?.slug || 'world';

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Sign in to bookmark articles'); return; }
    try {
      await bookmarkAPI.toggleBookmark(article.id);
      setBookmarked(b => !b);
      toast.success(bookmarked ? 'Removed from bookmarks' : 'Saved to bookmarks');
    } catch { toast.error('Could not update bookmark'); }
  };

  const handleShare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/article/${article.slug}`;
    if (navigator.share) {
      navigator.share({ title: article.title, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).then(() => toast.success('Link copied!'));
    }
  };

  /* ── Hero variant ── */
  if (variant === 'hero') {
    return (
      <Link to={`/article/${article.slug}`} className="group relative block h-full overflow-hidden rounded-xl">
        <img
          src={article.featured_image || article.thumbnail}
          alt={article.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            {article.is_breaking && (
              <span className="live-pill text-[10px]"><span className="live-dot" />Live</span>
            )}
            {article.is_trending && (
              <span className="trending-pill text-[10px]">Trending</span>
            )}
            <span className="cat-badge text-[10px]">{cat}</span>
          </div>
          <h2 className="text-white font-display font-bold text-xl md:text-2xl lg:text-3xl leading-snug mb-3 group-hover:text-primary-300 transition-colors line-clamp-3">
            {article.title}
          </h2>
          {article.excerpt && (
            <p className="text-neutral-300 text-sm leading-relaxed line-clamp-2 mb-4 hidden md:block">{article.excerpt}</p>
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-neutral-400 text-xs">
              <span className="text-neutral-300 font-medium">{article.author_name || 'Isooko'}</span>
              <span>·</span>
              <span className="flex items-center gap-1"><FiClock size={11} />{mins} min</span>
              <span className="flex items-center gap-1"><FiEye size={11} />{fmtViews(article.view_count)}</span>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={handleBookmark} className="p-1.5 text-neutral-300 hover:text-white transition-colors">
                {bookmarked ? <RiBookmarkFill size={15} className="text-cyan-400" /> : <FiBookmark size={15} />}
              </button>
              <button onClick={handleShare} className="p-1.5 text-neutral-300 hover:text-white transition-colors">
                <FiShare2 size={15} />
              </button>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  /* ── Secondary variant (sidebar hero card) ── */
  if (variant === 'secondary') {
    return (
      <Link to={`/article/${article.slug}`} className="group relative block h-full overflow-hidden rounded-xl">
        <img
          src={article.thumbnail || article.featured_image}
          alt={article.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <span className="cat-badge text-[10px] mb-2 inline-block">{cat}</span>
          <h3 className="text-white font-display font-bold text-sm md:text-base leading-snug group-hover:text-primary-300 transition-colors line-clamp-3">
            {article.title}
          </h3>
          <div className="flex items-center gap-2 text-neutral-400 text-xs mt-2">
            <FiClock size={10} />{mins} min
            <span>·</span>
            <span>{fmtDate(article.published_at)}</span>
          </div>
        </div>
      </Link>
    );
  }

  /* ── Compact horizontal variant ── */
  if (variant === 'compact') {
    return (
      <Link to={`/article/${article.slug}`} className="group flex gap-3 py-3 border-b border-neutral-100 last:border-0 hover:bg-neutral-50 -mx-3 px-3 rounded-lg transition-colors">
        {(article.thumbnail || article.featured_image) && (
          <div className="flex-shrink-0 w-20 h-16 overflow-hidden rounded-lg">
            <img
              src={article.thumbnail || article.featured_image}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <span className="text-primary-600 text-[10px] font-bold uppercase tracking-wide">{cat}</span>
          <h4 className="text-navy-900 text-sm font-semibold leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors mt-0.5">
            {article.title}
          </h4>
          <div className="flex items-center gap-2 text-neutral-400 text-xs mt-1">
            <FiClock size={10} />{mins} min
            <span>·</span>
            <span>{fmtDate(article.published_at)}</span>
          </div>
        </div>
      </Link>
    );
  }

  /* ── Default grid card ── */
  return (
    <article className="group card overflow-hidden flex flex-col">
      <Link to={`/article/${article.slug}`} className="relative block overflow-hidden aspect-video">
        <img
          src={article.thumbnail || article.featured_image}
          alt={article.title}
          className="w-full h-full object-cover transition-transform duration-400 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
          {article.is_breaking && (
            <span className="live-pill text-[10px]"><span className="live-dot" />Live</span>
          )}
          {article.is_featured && !article.is_breaking && (
            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-navy-800 text-white border border-navy-600">Featured</span>
          )}
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-2">
          <Link to={`/category/${catSlug}`} className="cat-badge text-[10px] hover:bg-primary-700 transition-colors">
            {cat}
          </Link>
          <div className="flex items-center gap-1">
            <button onClick={handleBookmark} className="p-1 text-neutral-400 hover:text-primary-600 transition-colors" title="Bookmark">
              {bookmarked ? <RiBookmarkFill size={14} className="text-primary-600" /> : <FiBookmark size={14} />}
            </button>
            <button onClick={handleShare} className="p-1 text-neutral-400 hover:text-primary-600 transition-colors" title="Share">
              <FiShare2 size={14} />
            </button>
          </div>
        </div>

        <Link to={`/article/${article.slug}`}>
          <h3 className="font-display font-bold text-navy-900 text-base leading-snug line-clamp-3 mb-2 group-hover:text-primary-600 transition-colors">
            {article.title}
          </h3>
        </Link>

        {showExcerpt && article.excerpt && (
          <p className="text-neutral-500 text-sm leading-relaxed line-clamp-2 mb-3">{article.excerpt}</p>
        )}

        <div className="mt-auto pt-3 border-t border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src={`https://api.dicebear.com/7.x/initials/svg?seed=${article.author_name || 'A'}`}
              alt={article.author_name}
              className="w-6 h-6 rounded-full"
            />
            <span className="text-xs font-medium text-neutral-600 truncate max-w-[90px]">{article.author_name || 'Isooko'}</span>
          </div>
          <div className="flex items-center gap-3 text-neutral-400 text-xs">
            <span className="flex items-center gap-1"><FiClock size={11} />{mins}m</span>
            <span className="flex items-center gap-1"><FiEye size={11} />{fmtViews(article.view_count)}</span>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ArticleCard;
