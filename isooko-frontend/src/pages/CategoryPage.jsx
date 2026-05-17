import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { newsAPI, categoryAPI } from '../services/api.service';
import ArticleCard from '../components/ArticleCard';
import { FiGrid, FiList, FiChevronRight, FiLoader } from 'react-icons/fi';

const CATEGORY_ICONS = {
  politics:'🏛️', world:'🌍', business:'📊', technology:'💻',
  sports:'⚽', entertainment:'🎬', health:'🏥', science:'🔬',
  education:'🎓', environment:'🌿', culture:'🎭', travel:'✈️',
};

const PAGE_SIZE = 12;

const SkeletonCard = () => (
  <div className="card overflow-hidden animate-pulse">
    <div className="h-44 bg-neutral-200" />
    <div className="p-4 space-y-2">
      <div className="h-2.5 bg-neutral-200 rounded w-1/4" />
      <div className="h-4 bg-neutral-200 rounded w-full" />
      <div className="h-4 bg-neutral-200 rounded w-4/5" />
      <div className="h-3 bg-neutral-200 rounded w-1/3 mt-3" />
    </div>
  </div>
);

export default function CategoryPage() {
  const { slug } = useParams();
  const [category,  setCategory]  = useState(null);
  const [articles,  setArticles]  = useState([]);
  const [trending,  setTrending]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [loadingMore,setLoadingMore]=useState(false);
  const [page,      setPage]      = useState(1);
  const [hasMore,   setHasMore]   = useState(true);
  const [view,      setView]      = useState('grid');

  /* Load category metadata */
  useEffect(() => {
    setArticles([]);
    setPage(1);
    setHasMore(true);
    setLoading(true);
    window.scrollTo(0, 0);

    categoryAPI.getCategoryBySlug(slug)
      .then(r => setCategory(r.data?.data || r.data))
      .catch(() => setCategory({ name: slug.charAt(0).toUpperCase() + slug.slice(1), slug }));

    newsAPI.getByCategory(slug, { limit: PAGE_SIZE, page: 1 })
      .then(r => {
        const d = r.data?.data?.articles || r.data?.articles || r.data?.data || [];
        setArticles(Array.isArray(d) ? d : []);
        setHasMore(Array.isArray(d) && d.length === PAGE_SIZE);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    categoryAPI.getTrendingByCategory(slug)
      .then(r => setTrending(r.data?.data || r.data || []))
      .catch(() => {});
  }, [slug]);

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const next = page + 1;
    try {
      const r = await newsAPI.getByCategory(slug, { limit: PAGE_SIZE, page: next });
      const d = r.data?.data?.articles || r.data?.articles || r.data?.data || [];
      if (Array.isArray(d) && d.length > 0) {
        setArticles(prev => [...prev, ...d]);
        setPage(next);
        setHasMore(d.length === PAGE_SIZE);
      } else {
        setHasMore(false);
      }
    } catch {} finally { setLoadingMore(false); }
  };

  const icon  = CATEGORY_ICONS[slug] || '📰';
  const name  = category?.name || (slug.charAt(0).toUpperCase() + slug.slice(1));
  const desc  = category?.description || `Latest news and updates from ${name}`;

  const [hero, ...rest] = articles;

  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* ── Category header ── */}
      <div className="bg-navy-900">
        <div className="max-w-screen-xl mx-auto px-4 py-8 md:py-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-neutral-400 mb-5">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <FiChevronRight size={14} />
            <span className="text-white font-medium">{name}</span>
          </nav>

          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-navy-800 border border-navy-700 flex items-center justify-center text-3xl flex-shrink-0">
              {icon}
            </div>
            <div>
              <h1 className="text-white font-display font-bold text-3xl md:text-4xl">{name}</h1>
              <p className="text-neutral-400 text-sm mt-1">{desc}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6 mt-6 pt-5 border-t border-navy-800">
            <div className="text-center">
              <p className="text-white font-bold text-xl">{articles.length}+</p>
              <p className="text-neutral-500 text-xs">Articles</p>
            </div>
            <div className="w-px h-8 bg-navy-700" />
            <div className="text-center">
              <p className="text-white font-bold text-xl">{trending.length || 0}</p>
              <p className="text-neutral-500 text-xs">Trending</p>
            </div>
            <div className="w-px h-8 bg-navy-700" />
            <div className="text-center">
              <p className="text-white font-bold text-xl">Live</p>
              <p className="text-neutral-500 text-xs">Updates</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* ── Main column ── */}
          <div className="lg:col-span-3">
            {/* Controls */}
            <div className="flex items-center justify-between mb-5">
              <p className="text-neutral-500 text-sm">{articles.length} articles</p>
              <div className="flex items-center gap-1 bg-white border border-neutral-200 rounded-lg p-1">
                <button
                  onClick={() => setView('grid')}
                  className={`p-1.5 rounded transition-colors ${view === 'grid' ? 'bg-primary-600 text-white' : 'text-neutral-500 hover:text-neutral-700'}`}
                  title="Grid view"
                >
                  <FiGrid size={16} />
                </button>
                <button
                  onClick={() => setView('list')}
                  className={`p-1.5 rounded transition-colors ${view === 'list' ? 'bg-primary-600 text-white' : 'text-neutral-500 hover:text-neutral-700'}`}
                  title="List view"
                >
                  <FiList size={16} />
                </button>
              </div>
            </div>

            {/* Hero article */}
            {!loading && hero && (
              <div className="mb-6 h-[280px] sm:h-[360px]">
                <ArticleCard article={hero} variant="hero" />
              </div>
            )}

            {/* Grid/List */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : (
              <>
                {view === 'grid' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {rest.map(a => (
                      <ArticleCard key={a.id} article={a} variant="default" showExcerpt={false} />
                    ))}
                  </div>
                ) : (
                  <div className="card p-4 divide-y divide-neutral-100">
                    {rest.map(a => (
                      <ArticleCard key={a.id} article={a} variant="compact" />
                    ))}
                  </div>
                )}

                {!articles.length && (
                  <div className="text-center py-16 text-neutral-400">
                    <p className="text-4xl mb-3">{icon}</p>
                    <p className="font-semibold text-navy-900 mb-1">No articles yet</p>
                    <p className="text-sm">Check back soon for the latest {name} coverage.</p>
                  </div>
                )}

                {hasMore && (
                  <div className="mt-8 flex justify-center">
                    <button
                      onClick={loadMore}
                      disabled={loadingMore}
                      className="btn-outline btn-lg"
                    >
                      {loadingMore ? (
                        <><FiLoader size={16} className="animate-spin" /> Loading…</>
                      ) : (
                        'Load More Articles'
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* ── Sidebar ── */}
          <aside className="lg:col-span-1 space-y-6">
            {/* Trending in this category */}
            {trending.length > 0 && (
              <div className="card p-4">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1 h-5 bg-primary-600 rounded-full" />
                  <h3 className="font-display font-bold text-navy-900 text-sm uppercase tracking-wide">Trending in {name}</h3>
                </div>
                {trending.slice(0, 6).map((a, i) => (
                  <Link key={a.id} to={`/article/${a.slug}`} className="group flex gap-3 py-3 border-b border-neutral-100 last:border-0 hover:bg-neutral-50 -mx-2 px-2 rounded-lg transition-colors">
                    <span className="w-7 h-7 rounded-lg bg-primary-50 flex items-center justify-center text-primary-700 font-bold text-xs flex-shrink-0">{i + 1}</span>
                    <p className="text-navy-900 text-sm font-medium line-clamp-2 group-hover:text-primary-600 transition-colors">
                      {a.title}
                    </p>
                  </Link>
                ))}
              </div>
            )}

            {/* Other categories */}
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-1 h-5 bg-primary-600 rounded-full" />
                <h3 className="font-display font-bold text-navy-900 text-sm uppercase tracking-wide">More Topics</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(CATEGORY_ICONS).filter(([s]) => s !== slug).map(([s, ic]) => (
                  <Link
                    key={s}
                    to={`/category/${s}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-100 text-neutral-700 text-xs font-medium hover:bg-primary-50 hover:text-primary-600 transition-colors"
                  >
                    <span>{ic}</span> {s.charAt(0).toUpperCase() + s.slice(1)}
                  </Link>
                ))}
              </div>
            </div>

            {/* Newsletter */}
            <div className="card p-5 bg-navy-900 text-white">
              <h4 className="font-display font-bold mb-1">Stay Updated</h4>
              <p className="text-neutral-400 text-sm mb-4">Get {name} news in your inbox.</p>
              <input
                type="email"
                placeholder="Your email"
                className="w-full px-3 py-2 rounded-lg bg-navy-800 border border-navy-700 text-white placeholder-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 mb-3"
              />
              <button className="w-full btn-primary text-sm py-2">Subscribe</button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
