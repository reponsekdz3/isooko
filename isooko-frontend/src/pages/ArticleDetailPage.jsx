import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { useAuth } from '../context/AuthContext';
import { bookmarkAPI, viewAPI } from '../services/api.service';
import {
  FiShare2, FiBookmark, FiEye, FiClock, FiThumbsUp,
  FiArrowLeft, FiTwitter, FiFacebook, FiLink, FiCheck
} from 'react-icons/fi';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';
import CommentSection from '../components/CommentSection';
import RelatedArticles from '../components/RelatedArticles';

const readingTime = (content = '') => {
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
};

const ArticleDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { fetchArticleBySlug } = useArticles();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    const loadArticle = async () => {
      try {
        setLoading(true);
        const data = await fetchArticleBySlug(slug);
        setArticle(data);
        if (data?.id) {
          viewAPI.trackView(data.id).catch(() => {});
        }
      } catch (err) {
        setError(err.message || 'Failed to load article');
      } finally {
        setLoading(false);
      }
    };
    loadArticle();
  }, [slug]);

  // Reading progress bar
  useEffect(() => {
    const onScroll = () => {
      const el = contentRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight;
      const scrolled = Math.max(0, -rect.top);
      setReadProgress(Math.min(100, (scrolled / (total - window.innerHeight)) * 100));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [article]);

  const handleBookmark = async () => {
    if (!user) { toast.error('Sign in to bookmark articles'); return; }
    setBookmarkLoading(true);
    try {
      await bookmarkAPI.toggleBookmark(article.id);
      setIsBookmarked(prev => !prev);
      toast.success(isBookmarked ? 'Bookmark removed' : 'Article bookmarked!');
    } catch {
      toast.error('Could not update bookmark');
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleShare = (platform) => {
    const url = window.location.href;
    const title = article?.title || '';
    if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, '_blank');
    } else if (platform === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
    } else if (platform === 'native' && navigator.share) {
      navigator.share({ title, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).then(() => {
        setLinkCopied(true);
        toast.success('Link copied to clipboard!');
        setTimeout(() => setLinkCopied(false), 2000);
      }).catch(() => toast.error('Could not copy link'));
    }
    setShareMenuOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4" />
            <div className="h-10 bg-gray-200 rounded w-full" />
            <div className="h-10 bg-gray-200 rounded w-3/4" />
            <div className="h-6 bg-gray-200 rounded w-1/2" />
            <div className="h-80 bg-gray-200 rounded-2xl w-full" />
            {[...Array(5)].map((_, i) => <div key={i} className="h-4 bg-gray-200 rounded w-full" />)}
          </div>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Article Not Found</h2>
          <p className="text-gray-500 mb-6">{error || "We couldn't find the article you're looking for."}</p>
          <button onClick={() => navigate(-1)} className="btn-primary">Go Back</button>
        </div>
      </div>
    );
  }

  const pubDate = article.published_at ? format(new Date(article.published_at), 'MMMM d, yyyy') : '';
  const timeAgo = article.published_at ? formatDistanceToNow(new Date(article.published_at), { addSuffix: true }) : '';
  const minRead = readingTime(article.content);

  return (
    <div className="min-h-screen bg-white" ref={contentRef}>
      {/* Reading Progress Bar */}
      <div
        className="fixed top-0 left-0 h-1 bg-primary-600 z-50 transition-all duration-100"
        style={{ width: `${readProgress}%` }}
      />

      {/* Back button */}
      <div className="sticky top-16 z-40 bg-white/90 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 py-2 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 transition-colors py-1.5 px-2 rounded-lg hover:bg-gray-50"
          >
            <FiArrowLeft size={16} /> Back
          </button>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShareMenuOpen(!shareMenuOpen)}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 py-1.5 px-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <FiShare2 size={15} /> Share
              </button>
              {shareMenuOpen && (
                <div className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50">
                  <button onClick={() => handleShare('twitter')} className="flex items-center gap-2.5 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <FiTwitter size={14} /> Twitter / X
                  </button>
                  <button onClick={() => handleShare('facebook')} className="flex items-center gap-2.5 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <FiFacebook size={14} /> Facebook
                  </button>
                  <button onClick={() => handleShare('copy')} className="flex items-center gap-2.5 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    {linkCopied ? <FiCheck size={14} className="text-green-500" /> : <FiLink size={14} />}
                    {linkCopied ? 'Copied!' : 'Copy Link'}
                  </button>
                </div>
              )}
            </div>
            <button
              onClick={handleBookmark}
              disabled={bookmarkLoading}
              className={`flex items-center gap-1.5 text-sm py-1.5 px-3 rounded-lg transition-colors ${
                isBookmarked ? 'text-primary-600 bg-primary-50' : 'text-gray-500 hover:text-primary-600 hover:bg-gray-50'
              }`}
            >
              <FiBookmark size={15} className={isBookmarked ? 'fill-primary-600' : ''} />
              {isBookmarked ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 py-8">
        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          {article.is_breaking && <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full">BREAKING</span>}
          {article.is_featured && <span className="bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full">FEATURED</span>}
          {article.is_trending && <span className="bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full">TRENDING</span>}
          {article.is_pinned && <span className="bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full">EDITOR'S PICK</span>}
        </div>

        {/* Category */}
        {article.category_name && (
          <Link
            to={`/category/${article.category_slug || article.category_id}`}
            className="text-sm font-semibold text-primary-600 hover:text-primary-700 uppercase tracking-wider"
          >
            {article.category_name}
          </Link>
        )}

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl font-black text-gray-900 mt-3 mb-4 leading-tight">
          {article.title}
        </h1>

        {/* Subtitle */}
        {article.subtitle && (
          <p className="text-xl text-gray-500 mb-6 leading-relaxed font-light">{article.subtitle}</p>
        )}

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-4 mb-8 pb-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <img
              src={article.author_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${article.author_name}`}
              alt={article.author_name}
              className="h-10 w-10 rounded-full border-2 border-gray-100 object-cover"
            />
            <div>
              <p className="text-sm font-semibold text-gray-900">{article.author_name || 'Staff Writer'}</p>
              <p className="text-xs text-gray-400">{article.author_bio || 'Journalist at Isooko News'}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-400 flex-wrap">
            <span title={pubDate}>{timeAgo}</span>
            <span className="flex items-center gap-1"><FiClock size={13} /> {minRead} min read</span>
            <span className="flex items-center gap-1"><FiEye size={13} /> {(article.view_count || 0).toLocaleString()} views</span>
          </div>
        </div>

        {/* Featured Image */}
        {(article.featured_image || article.thumbnail) && (
          <div className="mb-8 rounded-2xl overflow-hidden">
            <img
              src={article.featured_image || article.thumbnail}
              alt={article.title}
              className="w-full object-cover max-h-[500px]"
            />
            {article.image_caption && (
              <p className="text-xs text-gray-400 text-center mt-2 italic">{article.image_caption}</p>
            )}
          </div>
        )}

        {/* Article Content */}
        <div
          className="prose prose-lg max-w-none prose-headings:font-black prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-primary-600 prose-img:rounded-xl"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {article.tags.map((tag, i) => (
              <span key={i} className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full hover:bg-primary-50 hover:text-primary-700 cursor-pointer transition-colors">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Author Card */}
        <div className="mt-10 p-6 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="flex items-start gap-4">
            <img
              src={article.author_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${article.author_name}`}
              alt={article.author_name}
              className="h-16 w-16 rounded-full border-2 border-gray-200 object-cover flex-shrink-0"
            />
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 text-lg">{article.author_name || 'Staff Writer'}</h3>
              <p className="text-gray-500 text-sm mt-1">{article.author_bio || 'Journalist at Isooko News Hub'}</p>
              <div className="flex items-center gap-3 mt-3 text-sm text-gray-400">
                <span className="flex items-center gap-1"><FiEye size={13} /> {(article.view_count || 0).toLocaleString()} views on this article</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Row */}
        <div className="mt-8 flex items-center justify-between py-5 border-t border-b border-gray-200">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBookmark}
              disabled={bookmarkLoading}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-colors ${
                isBookmarked
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-700'
              }`}
            >
              <FiBookmark size={16} className={isBookmarked ? 'fill-white' : ''} />
              {isBookmarked ? 'Bookmarked' : 'Save Article'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => handleShare('twitter')} className="p-2.5 rounded-xl bg-sky-50 text-sky-500 hover:bg-sky-100 transition-colors">
              <FiTwitter size={16} />
            </button>
            <button onClick={() => handleShare('facebook')} className="p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors">
              <FiFacebook size={16} />
            </button>
            <button onClick={() => handleShare('copy')} className="p-2.5 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
              {linkCopied ? <FiCheck size={16} className="text-green-500" /> : <FiLink size={16} />}
            </button>
          </div>
        </div>

        {/* Related Articles */}
        {article.category_id && (
          <div className="mt-10">
            <RelatedArticles articleId={article.id} categoryId={article.category_id} />
          </div>
        )}

        {/* Comments */}
        <div className="mt-10">
          <CommentSection articleId={article.id} />
        </div>
      </article>
    </div>
  );
};

export default ArticleDetailPage;
