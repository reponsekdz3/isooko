import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { newsAPI, categoryAPI } from '../services/api.service';
import ArticleCard from '../components/ArticleCard';
import { FiTrendingUp, FiChevronRight, FiArrowRight, FiZap } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';

const fmtDate = (d) => {
  try { return formatDistanceToNow(new Date(d), { addSuffix: true }); } catch { return ''; }
};
const fmtViews = (n) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n || 0);

/* ── Section header BBC-style ── */
const SectionHeader = ({ title, href, icon: Icon }) => (
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center gap-3">
      <span className="w-1 h-6 bg-primary-600 rounded-full block flex-shrink-0" />
      {Icon && <Icon className="text-primary-600" size={18} />}
      <h2 className="font-display font-bold text-navy-900 text-lg uppercase tracking-wide">{title}</h2>
    </div>
    {href && (
      <Link to={href} className="flex items-center gap-1 text-primary-600 text-sm font-semibold hover:gap-2 transition-all">
        More <FiArrowRight size={14} />
      </Link>
    )}
  </div>
);

/* ── Skeleton card ── */
const SkeletonCard = ({ tall }) => (
  <div className="card overflow-hidden animate-pulse">
    <div className={`bg-neutral-200 ${tall ? 'h-64' : 'h-44'}`} />
    <div className="p-4 space-y-2">
      <div className="h-2.5 bg-neutral-200 rounded w-1/4" />
      <div className="h-4 bg-neutral-200 rounded w-full" />
      <div className="h-4 bg-neutral-200 rounded w-4/5" />
      <div className="h-3 bg-neutral-200 rounded w-1/3 mt-3" />
    </div>
  </div>
);

/* ── Trending item ── */
const TrendingItem = ({ article, rank }) => (
  <Link to={`/article/${article.slug}`} className="group flex gap-3 py-3 border-b border-neutral-100 last:border-0 hover:bg-neutral-50 -mx-2 px-2 rounded-lg transition-colors">
    <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center text-primary-700 font-display font-bold text-sm">
      {rank}
    </span>
    <div className="flex-1 min-w-0">
      <span className="text-primary-600 text-[10px] font-bold uppercase tracking-wide block">{article.category_name}</span>
      <p className="text-navy-900 text-sm font-semibold leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors mt-0.5">
        {article.title}
      </p>
      <p className="text-neutral-400 text-xs mt-1">{fmtViews(article.view_count)} views · {fmtDate(article.published_at)}</p>
    </div>
  </Link>
);

/* ── Category mini section ── */
const CategorySection = ({ slug, name }) => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    newsAPI.getByCategory(slug, { limit: 4 })
      .then(r => setArticles((r.data?.data?.articles || r.data?.articles || r.data?.data || []).slice(0, 4)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <div>
      <SectionHeader title={name} href={`/category/${slug}`} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    </div>
  );
  if (!articles.length) return null;

  const [lead, ...rest] = articles;
  return (
    <div>
      <SectionHeader title={name} href={`/category/${slug}`} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Lead article */}
        <div className="md:col-span-1">
          <ArticleCard article={lead} variant="default" />
        </div>
        {/* Compact list */}
        <div className="md:col-span-2 card p-4">
          {rest.map(a => (
            <ArticleCard key={a.id} article={a} variant="compact" />
          ))}
        </div>
      </div>
    </div>
  );
};

export default function HomePage() {
  const { featuredArticles, trendingArticles, latestArticles, categories, loading } = useArticles();
  const [topStories, setTopStories] = useState([]);
  const [latestFromAPI, setLatestFromAPI] = useState([]);
  const [categoryRows, setCategoryRows] = useState([]);

  const toArr = (v) => (Array.isArray(v) ? v : []);

  useEffect(() => {
    newsAPI.getHomepage()
      .then(r => {
        const d = r.data?.data || r.data || {};
        setTopStories(toArr(d.featured || d.articles));
      })
      .catch(() => {});

    newsAPI.getArticles({ limit: 16, sortBy: 'published_at', order: 'DESC' })
      .then(r => {
        const arr = r.data?.data?.articles || r.data?.data || r.data?.articles || [];
        setLatestFromAPI(toArr(arr));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (categories?.length) {
      const picks = ['politics', 'sports', 'business', 'environment', 'culture', 'travel'];
      setCategoryRows(toArr(categories).filter(c => picks.includes(c.slug)));
    }
  }, [categories]);

  const featArr  = toArr(featuredArticles);
  const trendArr = toArr(trendingArticles);
  const latArr   = toArr(latestArticles);
  const latAPI   = toArr(latestFromAPI);

  const hero     = featArr[0] || trendArr[0];
  const heroSide = (featArr.length > 1 ? featArr : trendArr).slice(1, 4);
  const trending = trendArr.slice(0, 8);
  const latest   = (latAPI.length ? latAPI : latArr).slice(0, 8);
  const more     = (latAPI.length ? latAPI : latArr).slice(8, 16);

  if (loading && !hero) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-10">
          <div className="lg:col-span-2 h-[420px] skeleton rounded-xl" />
          <div className="grid grid-rows-2 gap-4">
            <div className="h-48 skeleton rounded-xl" />
            <div className="h-48 skeleton rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50">
      <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-12">

        {/* ── HERO SECTION ── */}
        {hero && (
          <section>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Main hero */}
              <div className="lg:col-span-2 h-[340px] sm:h-[420px] lg:h-[500px]">
                <ArticleCard article={hero} variant="hero" />
              </div>

              {/* Side stack */}
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                {heroSide.slice(0, 2).map(a => (
                  <div key={a.id} className="h-[180px] lg:h-[240px]">
                    <ArticleCard article={a} variant="secondary" />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── TOP STORIES + TRENDING SIDEBAR ── */}
        <section>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Top stories grid */}
            <div className="lg:col-span-3">
              <SectionHeader title="Top Stories" href="/search?q=latest" />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
                {(latest.length ? latest : featuredArticles?.slice(0, 6) || []).slice(0, 6).map(a => (
                  <ArticleCard key={a.id} article={a} variant="default" showExcerpt={false} />
                ))}
              </div>
            </div>

            {/* Trending sidebar */}
            <div className="lg:col-span-1">
              <SectionHeader title="Trending" icon={FiTrendingUp} />
              <div className="card p-4">
                {trending.slice(0, 8).map((a, i) => (
                  <TrendingItem key={a.id} article={a} rank={i + 1} />
                ))}
                {!trending.length && (
                  <p className="text-neutral-400 text-sm text-center py-4">Loading trending stories…</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ── CATEGORY SECTIONS ── */}
        {categoryRows.slice(0, 3).map(cat => (
          <section key={cat.slug}>
            <CategorySection slug={cat.slug} name={cat.name} />
          </section>
        ))}

        {/* ── LATEST NEWS ── */}
        {more.length > 0 && (
          <section>
            <SectionHeader title="Latest News" />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {more.slice(0, 8).map(a => (
                <ArticleCard key={a.id} article={a} variant="default" showExcerpt={false} />
              ))}
            </div>
          </section>
        )}

        {/* ── MORE CATEGORY SECTIONS ── */}
        {categoryRows.slice(3).map(cat => (
          <section key={cat.slug}>
            <CategorySection slug={cat.slug} name={cat.name} />
          </section>
        ))}

        {/* ── WORLD / SCIENCE FEATURE ── */}
        <section>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CategorySection slug="world" name="World" />
          </div>
        </section>

        {/* ── EXPLORE ALL CATEGORIES ── */}
        <section>
          <SectionHeader title="Explore by Topic" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {[
              { label: 'Politics',      slug: 'politics',     icon: '🏛️' },
              { label: 'World',         slug: 'world',        icon: '🌍' },
              { label: 'Business',      slug: 'business',     icon: '📊' },
              { label: 'Technology',    slug: 'technology',   icon: '💻' },
              { label: 'Sports',        slug: 'sports',       icon: '⚽' },
              { label: 'Entertainment', slug: 'entertainment',icon: '🎬' },
              { label: 'Health',        slug: 'health',       icon: '🏥' },
              { label: 'Science',       slug: 'science',      icon: '🔬' },
              { label: 'Education',     slug: 'education',    icon: '🎓' },
              { label: 'Environment',   slug: 'environment',  icon: '🌿' },
              { label: 'Culture',       slug: 'culture',      icon: '🎭' },
              { label: 'Travel',        slug: 'travel',       icon: '✈️' },
            ].map(c => (
              <Link
                key={c.slug}
                to={`/category/${c.slug}`}
                className="card p-4 flex flex-col items-center gap-2 hover:shadow-card-hover hover:border-primary-200 transition-all group text-center"
              >
                <span className="text-2xl">{c.icon}</span>
                <span className="text-navy-800 font-semibold text-sm group-hover:text-primary-600 transition-colors">{c.label}</span>
              </Link>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
