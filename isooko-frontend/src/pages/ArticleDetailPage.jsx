import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { useAuth } from '../context/AuthContext';
import { bookmarkAPI, viewAPI, commentAPI } from '../services/api.service';
import {
  FiShare2, FiBookmark, FiEye, FiClock, FiArrowLeft,
  FiTwitter, FiFacebook, FiLink, FiCheck, FiSend, FiMessageSquare
} from 'react-icons/fi';
import { RiBookmarkFill } from 'react-icons/ri';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';
import ArticleCard from '../components/ArticleCard';

const fmtDate    = (d) => { try { return format(new Date(d), 'MMMM d, yyyy'); } catch { return ''; } };
const fmtRelDate = (d) => { try { return formatDistanceToNow(new Date(d), { addSuffix: true }); } catch { return ''; } };
const fmtViews   = (n) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n || 0);
const readingTime = (c = '') => Math.max(1, Math.ceil(c.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length / 200));

export default function ArticleDetailPage() {
  const { slug }   = useParams();
  const navigate   = useNavigate();
  const { user }   = useAuth();
  const { fetchArticleBySlug, fetchArticlesByCategory } = useArticles();

  const [article,  setArticle]  = useState(null);
  const [related,  setRelated]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [shareOpen,  setShareOpen]  = useState(false);
  const [copied,     setCopied]     = useState(false);
  const [progress,   setProgress]   = useState(0);
  const [comments,   setComments]   = useState([]);
  const [commentText,setCommentText]= useState('');
  const [submitting, setSubmitting] = useState(false);
  const articleRef = useRef(null);

  /* Reading progress */
  useEffect(() => {
    const fn = () => {
      if (!articleRef.current) return;
      const el   = articleRef.current;
      const top  = el.getBoundingClientRect().top;
      const h    = el.offsetHeight;
      const wh   = window.innerHeight;
      const pct  = Math.min(100, Math.max(0, ((wh - top) / (h + wh)) * 100));
      setProgress(pct);
    };
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  /* Load article */
  useEffect(() => {
    setLoading(true);
    window.scrollTo(0, 0);

    const load = async () => {
      try {
        const a = await fetchArticleBySlug(slug);
        setArticle(a);
        if (a?.id) {
          viewAPI.trackView(a.id).catch(() => {});
          commentAPI.getCommentsByArticle(a.id)
            .then(r => setComments(r.data?.data || r.data || []))
            .catch(() => {});
          if (user) {
            bookmarkAPI.getBookmarkStatus(a.id)
              .then(r => setBookmarked(r.data?.data?.isBookmarked || r.data?.isBookmarked || false))
              .catch(() => {});
          }
        }
      } catch { toast.error('Article not found'); navigate('/'); }
      finally { setLoading(false); }
    };
    load();
  }, [slug, user]);

  /* Related articles */
  useEffect(() => {
    if (article?.category_slug) {
      fetchArticlesByCategory(article.category_slug, 1, 5)
        .then(arr => setRelated((arr || []).filter(a => a.id !== article.id).slice(0, 4)))
        .catch(() => {});
    }
  }, [article]);

  const handleBookmark = async () => {
    if (!user) { toast.error('Sign in to save articles'); return; }
    try {
      await bookmarkAPI.toggleBookmark(article.id);
      setBookmarked(b => !b);
      toast.success(bookmarked ? 'Removed from bookmarks' : 'Article saved!');
    } catch { toast.error('Could not update bookmark'); }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      toast.success('Link copied!');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user)        { toast.error('Sign in to comment'); return; }
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const r = await commentAPI.createComment({ article_id: article.id, content: commentText.trim() });
      setComments(prev => [r.data?.data || r.data, ...prev]);
      setCommentText('');
      toast.success('Comment posted!');
    } catch { toast.error('Could not post comment'); }
    finally { setSubmitting(false); }
  };

  if (loading) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 py-8">
        <div className="fixed top-0 left-0 right-0 h-0.5 bg-navy-800 z-[100]">
          <div className="h-full bg-primary-600 w-0" />
        </div>
        <div className="max-w-3xl mx-auto animate-pulse space-y-4">
          <div className="h-3 bg-neutral-200 rounded w-1/4" />
          <div className="h-10 bg-neutral-200 rounded w-full" />
          <div className="h-10 bg-neutral-200 rounded w-4/5" />
          <div className="h-5 bg-neutral-200 rounded w-1/2" />
          <div className="h-80 bg-neutral-200 rounded-xl" />
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-4 bg-neutral-200 rounded" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!article) return null;

  const mins = readingTime(article.content || '');
  const url  = window.location.href;
  const encodedTitle = encodeURIComponent(article.title);
  const encodedUrl   = encodeURIComponent(url);

  return (
    <>
      {/* Reading progress bar */}
      <div className="fixed top-0 left-0 right-0 h-0.5 bg-transparent z-[1000] pointer-events-none">
        <div
          className="h-full bg-primary-600 transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="bg-neutral-50 min-h-screen">
        <div className="max-w-screen-xl mx-auto px-4 py-6">

          {/* Back button + breadcrumb */}
          <div className="flex items-center gap-2 mb-6 text-sm text-neutral-500">
            <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 hover:text-primary-600 transition-colors">
              <FiArrowLeft size={16} /> Back
            </button>
            <span>/</span>
            <Link to={`/category/${article.category_slug}`} className="hover:text-primary-600 transition-colors">
              {article.category_name}
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* ── Article main content ── */}
            <article className="lg:col-span-3" ref={articleRef}>

              {/* Category + badges */}
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <Link to={`/category/${article.category_slug}`} className="cat-badge">
                  {article.category_name}
                </Link>
                {article.is_breaking && <span className="live-pill"><span className="live-dot" />Breaking</span>}
                {article.is_featured && <span className="trending-pill">Featured</span>}
              </div>

              {/* Title */}
              <h1 className="font-display font-bold text-navy-900 text-2xl sm:text-3xl md:text-4xl leading-tight mb-4 text-balance">
                {article.title}
              </h1>

              {article.subtitle && (
                <p className="text-neutral-600 text-lg leading-relaxed mb-5 font-light border-l-4 border-primary-600 pl-4">
                  {article.subtitle}
                </p>
              )}

              {/* Meta bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-neutral-200 mb-6">
                <div className="flex items-center gap-3">
                  <img
                    src={article.author_avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${article.author_name || 'A'}`}
                    alt={article.author_name}
                    className="w-10 h-10 rounded-full border-2 border-primary-100"
                  />
                  <div>
                    <p className="font-semibold text-navy-900 text-sm">{article.author_name || 'Isooko Staff'}</p>
                    <p className="text-neutral-500 text-xs">{fmtDate(article.published_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-neutral-500 text-xs">
                  <span className="flex items-center gap-1.5"><FiClock size={13} />{mins} min read</span>
                  <span className="flex items-center gap-1.5"><FiEye size={13} />{fmtViews(article.view_count)} views</span>
                  <span className="flex items-center gap-1.5"><FiMessageSquare size={13} />{comments.length}</span>
                </div>
              </div>

              {/* Hero image */}
              {article.featured_image && (
                <div className="mb-8 rounded-xl overflow-hidden">
                  <img
                    src={article.featured_image}
                    alt={article.title}
                    className="w-full object-cover max-h-[480px]"
                  />
                  {article.image_caption && (
                    <p className="text-xs text-neutral-400 mt-2 italic px-1">{article.image_caption}</p>
                  )}
                </div>
              )}

              {/* Article body */}
              <div
                className="article-prose"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />

              {/* Action bar */}
              <div className="flex items-center justify-between py-6 border-y border-neutral-200 mt-8">
                <div className="flex items-center gap-3">
                  {/* Bookmark */}
                  <button
                    onClick={handleBookmark}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                      bookmarked
                        ? 'bg-primary-50 text-primary-600 border-primary-200'
                        : 'bg-white text-neutral-600 border-neutral-200 hover:border-primary-200 hover:text-primary-600'
                    }`}
                  >
                    {bookmarked ? <RiBookmarkFill size={16} /> : <FiBookmark size={16} />}
                    {bookmarked ? 'Saved' : 'Save'}
                  </button>
                </div>

                {/* Share */}
                <div className="relative">
                  <button
                    onClick={() => setShareOpen(o => !o)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-white text-neutral-600 border border-neutral-200 hover:border-primary-200 hover:text-primary-600 transition-colors"
                  >
                    <FiShare2 size={16} /> Share
                  </button>
                  {shareOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-dropdown border border-neutral-100 py-1 z-50 animate-slide-down">
                      <a
                        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
                        target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50"
                      >
                        <FiTwitter size={15} className="text-sky-500" /> Share on X
                      </a>
                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                        target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50"
                      >
                        <FiFacebook size={15} className="text-primary-600" /> Share on Facebook
                      </a>
                      <button
                        onClick={handleCopyLink}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50"
                      >
                        {copied ? <FiCheck size={15} className="text-teal-500" /> : <FiLink size={15} />}
                        {copied ? 'Copied!' : 'Copy Link'}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Author card */}
              <div className="card p-6 mt-8">
                <div className="flex items-start gap-4">
                  <img
                    src={article.author_avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${article.author_name || 'A'}`}
                    alt={article.author_name}
                    className="w-14 h-14 rounded-full border-2 border-primary-100 flex-shrink-0"
                  />
                  <div>
                    <p className="font-display font-bold text-navy-900">{article.author_name || 'Isooko Staff'}</p>
                    <p className="text-primary-600 text-xs font-semibold uppercase tracking-wide mb-2">{article.author_role || 'Journalist'}</p>
                    <p className="text-neutral-500 text-sm leading-relaxed">{article.author_bio || 'Contributing journalist at Isooko News Hub, covering stories that matter across Africa and the world.'}</p>
                  </div>
                </div>
              </div>

              {/* Comments */}
              <div className="mt-10">
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-1 h-6 bg-primary-600 rounded-full" />
                  <h3 className="font-display font-bold text-navy-900 text-lg">Comments ({comments.length})</h3>
                </div>

                {/* Comment form */}
                {user ? (
                  <form onSubmit={handleComment} className="card p-4 mb-6">
                    <div className="flex gap-3">
                      <img
                        src={user.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.full_name}`}
                        alt={user.full_name}
                        className="w-9 h-9 rounded-full flex-shrink-0 mt-1"
                      />
                      <div className="flex-1">
                        <textarea
                          value={commentText}
                          onChange={e => setCommentText(e.target.value)}
                          placeholder="Share your thoughts..."
                          rows={3}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                        <div className="flex justify-end mt-2">
                          <button
                            type="submit"
                            disabled={!commentText.trim() || submitting}
                            className="btn-primary btn-sm"
                          >
                            <FiSend size={13} /> {submitting ? 'Posting…' : 'Post Comment'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="card p-6 mb-6 text-center bg-navy-50">
                    <p className="text-neutral-600 text-sm mb-3">Sign in to join the conversation</p>
                    <Link to="/login" className="btn-primary btn-sm">Sign In</Link>
                  </div>
                )}

                {/* Comment list */}
                <div className="space-y-4">
                  {comments.map(c => (
                    <div key={c.id} className="card p-4">
                      <div className="flex items-start gap-3">
                        <img
                          src={c.author_avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${c.author_name || 'U'}`}
                          alt={c.author_name}
                          className="w-8 h-8 rounded-full flex-shrink-0"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-navy-900 text-sm">{c.author_name || 'Anonymous'}</span>
                            <span className="text-neutral-400 text-xs">{fmtRelDate(c.created_at)}</span>
                          </div>
                          <p className="text-neutral-700 text-sm leading-relaxed">{c.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {!comments.length && (
                    <div className="text-center py-8 text-neutral-400">
                      <FiMessageSquare size={32} className="mx-auto mb-2 opacity-40" />
                      <p className="text-sm">No comments yet. Be the first to share your thoughts!</p>
                    </div>
                  )}
                </div>
              </div>
            </article>

            {/* ── Sidebar ── */}
            <aside className="lg:col-span-1 space-y-6">
              {/* Related articles */}
              {related.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="w-1 h-5 bg-primary-600 rounded-full" />
                    <h3 className="font-display font-bold text-navy-900 text-base uppercase tracking-wide">Related</h3>
                  </div>
                  <div className="space-y-1">
                    {related.map(a => (
                      <ArticleCard key={a.id} article={a} variant="compact" />
                    ))}
                  </div>
                </div>
              )}

              {/* Newsletter */}
              <div className="card p-5 bg-navy-900 text-white">
                <h4 className="font-display font-bold text-base mb-1">Daily Briefing</h4>
                <p className="text-neutral-400 text-sm mb-4">Top stories in your inbox every morning.</p>
                <input
                  type="email"
                  placeholder="Your email"
                  className="w-full px-3 py-2 rounded-lg bg-navy-800 border border-navy-700 text-white placeholder-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 mb-3"
                />
                <button className="w-full btn-primary text-sm py-2">Subscribe</button>
              </div>
            </aside>
          </div>

          {/* More from this category */}
          {related.length > 0 && (
            <section className="mt-12">
              <div className="flex items-center gap-3 mb-6">
                <span className="w-1 h-6 bg-primary-600 rounded-full" />
                <h2 className="font-display font-bold text-navy-900 text-lg uppercase tracking-wide">
                  More from {article.category_name}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {related.map(a => (
                  <ArticleCard key={a.id} article={a} variant="default" showExcerpt={false} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
