import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { FiTrendingUp, FiClock, FiEye, FiMessageSquare, FiChevronRight, FiArrowRight, FiMail, FiZap } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const formatDate = (date) => {
  try { return formatDistanceToNow(new Date(date), { addSuffix: true }); } catch { return 'Recently'; }
};

const readingTime = (content = '') => {
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
};

const HomePage = () => {
  const { featuredArticles, trendingArticles, latestArticles, popularArticles, categories, loading, error } = useArticles();
  const [ticker, setTicker] = useState(0);
  const [email, setEmail] = useState('');
  const tickerRef = useRef(null);

  const breakingArticles = [...featuredArticles, ...trendingArticles].filter(a => a.is_breaking || a.is_trending).slice(0, 4);

  useEffect(() => {
    if (breakingArticles.length < 2) return;
    const iv = setInterval(() => setTicker(t => (t + 1) % breakingArticles.length), 4000);
    return () => clearInterval(iv);
  }, [breakingArticles.length]);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!email.includes('@')) { toast.error('Please enter a valid email'); return; }
    toast.success('You\'re subscribed! Welcome to Isooko News.');
    setEmail('');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-4/5" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">📡</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Connection Issue</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button onClick={() => window.location.reload()} className="btn-primary">Retry</button>
        </div>
      </div>
    );
  }

  const heroArticle = featuredArticles[0] || latestArticles[0];
  const secondaryFeatured = featuredArticles.slice(1, 3);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breaking News Ticker */}
      {breakingArticles.length > 0 && (
        <div className="bg-gradient-to-r from-red-600 to-red-700 text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center py-2.5 gap-4">
              <div className="flex-shrink-0 flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
                <FiZap size={13} className="text-yellow-300" />
                <span className="text-xs font-bold uppercase tracking-wider">Breaking</span>
              </div>
              <div className="flex-1 overflow-hidden">
                <Link
                  to={`/article/${breakingArticles[ticker]?.slug}`}
                  className="text-sm font-medium hover:underline truncate block"
                  ref={tickerRef}
                >
                  {breakingArticles[ticker]?.title}
                </Link>
              </div>
              <div className="flex-shrink-0 flex items-center gap-1">
                {breakingArticles.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setTicker(i)}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${i === ticker ? 'bg-white' : 'bg-white/40'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Hero Section */}
        {heroArticle && (
          <section className="mb-12">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Main Hero */}
              <div className="lg:col-span-2">
                <HeroCard article={heroArticle} large />
              </div>
              {/* Secondary Featured */}
              <div className="flex flex-col gap-6">
                {secondaryFeatured.length > 0 ? secondaryFeatured.map(a => (
                  <HeroCard key={a.id} article={a} />
                )) : trendingArticles.slice(0, 2).map(a => (
                  <HeroCard key={a.id} article={a} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Categories Quick Nav */}
        {categories.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
              <Link to="/" className="flex-shrink-0 px-5 py-2 bg-primary-600 text-white text-sm font-semibold rounded-full">
                All
              </Link>
              {categories.map(cat => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="flex-shrink-0 flex items-center gap-2 px-5 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-full hover:border-primary-400 hover:text-primary-600 transition-colors whitespace-nowrap shadow-sm"
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Trending + Latest Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {/* Latest News */}
          <div className="lg:col-span-2">
            {latestArticles.length > 0 && (
              <section>
                <SectionHeader title="Latest News" icon={<FiClock />} href="/search?q=latest" />
                <div className="grid sm:grid-cols-2 gap-6">
                  {latestArticles.slice(0, 6).map(a => (
                    <ArticleCard key={a.id} article={a} />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Trending Sidebar */}
          <div>
            {trendingArticles.length > 0 && (
              <section>
                <SectionHeader title="Trending" icon={<FiTrendingUp />} />
                <div className="space-y-4">
                  {trendingArticles.slice(0, 5).map((a, i) => (
                    <TrendingItem key={a.id} article={a} rank={i + 1} />
                  ))}
                </div>
              </section>
            )}

            {/* Newsletter Widget */}
            <div className="mt-8 bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
              <div className="text-2xl mb-3">📬</div>
              <h3 className="text-lg font-bold mb-1">Stay Informed</h3>
              <p className="text-primary-200 text-sm mb-4">Get the day's top stories delivered to your inbox every morning.</p>
              <form onSubmit={handleNewsletter} className="space-y-3">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="w-full px-4 py-2.5 rounded-lg bg-white/20 border border-white/30 text-white placeholder-primary-200 text-sm focus:outline-none focus:border-white/60 focus:bg-white/25"
                  required
                />
                <button type="submit" className="w-full py-2.5 bg-white text-primary-700 rounded-lg text-sm font-bold hover:bg-primary-50 transition-colors">
                  Subscribe Free
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Most Popular */}
        {popularArticles.length > 0 && (
          <section className="mb-12">
            <SectionHeader title="Most Read" icon={<FiEye />} href="/search?q=popular" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularArticles.slice(0, 4).map(a => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          </section>
        )}

        {/* Categories Grid */}
        {categories.length > 0 && (
          <section className="mb-12">
            <SectionHeader title="Explore by Topic" href="/" />
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {categories.map(cat => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="group flex flex-col items-center p-4 bg-white rounded-2xl border border-gray-100 hover:border-primary-300 hover:shadow-md transition-all duration-200 text-center"
                >
                  <div
                    className="w-12 h-12 mb-3 flex items-center justify-center rounded-xl text-2xl transition-transform group-hover:scale-110"
                    style={{ backgroundColor: `${cat.color}18` }}
                  >
                    {cat.icon || '📰'}
                  </div>
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-primary-600 transition-colors leading-tight">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {!heroArticle && latestArticles.length === 0 && (
          <div className="text-center py-24">
            <div className="text-7xl mb-6">📰</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">No articles yet</h2>
            <p className="text-gray-500 mb-8 text-lg">Check back soon — our editorial team is hard at work.</p>
            <Link to="/register" className="btn-primary">
              Join as a Writer
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

const SectionHeader = ({ title, icon, href }) => (
  <div className="flex items-center justify-between mb-6">
    <div className="flex items-center gap-2">
      <div className="w-1 h-6 bg-primary-600 rounded-full" />
      {icon && <span className="text-primary-600">{icon}</span>}
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
    </div>
    {href && (
      <Link to={href} className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-800 font-medium transition-colors">
        See all <FiChevronRight size={16} />
      </Link>
    )}
  </div>
);

const HeroCard = ({ article, large = false }) => (
  <Link to={`/article/${article.slug}`} className="group block h-full">
    <div className={`relative overflow-hidden rounded-2xl h-full ${large ? 'min-h-[400px]' : 'min-h-[180px]'}`}>
      <img
        src={article.featured_image || article.thumbnail || `https://picsum.photos/seed/${article.slug}/800/500`}
        alt={article.title}
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
      />
      <div className={`absolute inset-0 ${large ? 'bg-gradient-to-t from-black/85 via-black/30 to-transparent' : 'bg-gradient-to-t from-black/80 via-black/20 to-transparent'}`} />

      {/* Badges */}
      <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
        {article.is_breaking && <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-md">BREAKING</span>}
        {article.is_featured && !article.is_breaking && <span className="bg-primary-600 text-white text-xs font-bold px-2 py-1 rounded-md">FEATURED</span>}
        {article.is_trending && <span className="bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded-md">TRENDING</span>}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-5">
        {article.category_name && (
          <span className="inline-block text-xs font-semibold text-white bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full mb-2">
            {article.category_name}
          </span>
        )}
        <h2 className={`font-bold text-white leading-tight group-hover:text-primary-200 transition-colors line-clamp-3 ${large ? 'text-2xl md:text-3xl' : 'text-base'}`}>
          {article.title}
        </h2>
        {large && article.excerpt && (
          <p className="mt-2 text-gray-300 text-sm line-clamp-2 hidden sm:block">{article.excerpt}</p>
        )}
        <div className="mt-3 flex items-center gap-3 text-gray-300 text-xs">
          <span>{formatDate(article.published_at)}</span>
          <span className="flex items-center gap-1"><FiEye size={11} /> {(article.view_count || 0).toLocaleString()}</span>
          {article.content && <span className="flex items-center gap-1"><FiClock size={11} /> {readingTime(article.content)} min</span>}
        </div>
      </div>
    </div>
  </Link>
);

const ArticleCard = ({ article }) => (
  <Link to={`/article/${article.slug}`} className="group block">
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 h-full flex flex-col">
      <div className="relative overflow-hidden h-44">
        <img
          src={article.thumbnail || article.featured_image || `https://picsum.photos/seed/${article.slug}/400/280`}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          {article.is_breaking && <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded">BREAKING</span>}
          {article.is_trending && <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded">TRENDING</span>}
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-2">
          {article.category_name && (
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: `${article.category_color || '#3b82f6'}15`, color: article.category_color || '#3b82f6' }}
            >
              {article.category_name}
            </span>
          )}
          <span className="text-xs text-gray-400">{formatDate(article.published_at)}</span>
        </div>
        <h3 className="font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors flex-1 mb-3">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="text-gray-500 text-sm line-clamp-2 mb-3">{article.excerpt}</p>
        )}
        <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-100 pt-3 mt-auto">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><FiEye size={11} /> {(article.view_count || 0).toLocaleString()}</span>
            <span className="flex items-center gap-1"><FiMessageSquare size={11} /> {(article.comment_count || 0)}</span>
          </div>
          {article.content && <span className="flex items-center gap-1"><FiClock size={11} /> {readingTime(article.content)} min read</span>}
        </div>
      </div>
    </div>
  </Link>
);

const TrendingItem = ({ article, rank }) => (
  <Link to={`/article/${article.slug}`} className="group flex items-start gap-3 p-3 rounded-xl hover:bg-white hover:shadow-sm transition-all duration-200">
    <span className={`flex-shrink-0 text-2xl font-black leading-none mt-1 ${rank === 1 ? 'text-primary-600' : 'text-gray-200'}`}>
      {String(rank).padStart(2, '0')}
    </span>
    <div className="flex-1 min-w-0">
      {article.category_name && (
        <span className="text-xs text-primary-600 font-semibold uppercase tracking-wide">{article.category_name}</span>
      )}
      <h4 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors mt-0.5">
        {article.title}
      </h4>
      <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-400">
        <span className="flex items-center gap-1"><FiEye size={11} /> {(article.view_count || 0).toLocaleString()}</span>
        <span>{formatDate(article.published_at)}</span>
      </div>
    </div>
    <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden">
      <img
        src={article.thumbnail || article.featured_image || `https://picsum.photos/seed/${article.slug}/100/100`}
        alt={article.title}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
      />
    </div>
  </Link>
);

export default HomePage;
