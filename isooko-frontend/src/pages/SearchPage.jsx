import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { newsAPI, categoryAPI } from '../services/api.service';
import ArticleCard from '../components/ArticleCard';
import { FiSearch, FiX, FiLoader } from 'react-icons/fi';

const CATEGORY_ICONS = {
  politics:'🏛️', world:'🌍', business:'📊', technology:'💻',
  sports:'⚽', entertainment:'🎬', health:'🏥', science:'🔬',
  education:'🎓', environment:'🌿', culture:'🎭', travel:'✈️',
};

const POPULAR_TOPICS = ['Africa', 'AI', 'Climate', 'Elections', 'Economy', 'Football', 'Health', 'Space', 'Technology', 'Kenya', 'Rwanda', 'Science'];

export default function SearchPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);

  const params   = new URLSearchParams(location.search);
  const initQ    = params.get('q') || '';

  const [query,    setQuery]    = useState(initQ);
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [searched, setSearched] = useState(false);
  const [categories,setCategories]=useState([]);
  const timerRef = useRef(null);

  useEffect(() => {
    categoryAPI.getCategories()
      .then(r => setCategories(r.data?.data || r.data || []))
      .catch(() => {});
    if (initQ) doSearch(initQ);
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get('q') || '';
    setQuery(q);
    if (q) doSearch(q);
  }, [location.search]);

  const doSearch = useCallback(async (q) => {
    if (!q.trim()) { setResults([]); setSearched(false); return; }
    setLoading(true);
    setSearched(true);
    try {
      const r = await newsAPI.searchArticles(q);
      setResults(r.data?.data || r.data || []);
    } catch { setResults([]); }
    finally { setLoading(false); }
  }, []);

  const handleInput = (val) => {
    setQuery(val);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      navigate(`/search?q=${encodeURIComponent(val.trim())}`, { replace: true });
    }, 500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setSearched(false);
    navigate('/search', { replace: true });
    inputRef.current?.focus();
  };

  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* Hero search bar */}
      <div className="bg-navy-900">
        <div className="max-w-screen-xl mx-auto px-4 py-10 md:py-14">
          <h1 className="text-white font-display font-bold text-2xl md:text-3xl mb-6 text-center">
            Search Isooko News
          </h1>
          <form onSubmit={handleSubmit} className="relative max-w-2xl mx-auto">
            <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => handleInput(e.target.value)}
              placeholder="Search for news, topics, categories..."
              className="w-full pl-14 pr-14 py-4 rounded-xl bg-navy-800 border border-navy-700 text-white placeholder-neutral-500 text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            {query && (
              <button type="button" onClick={clearSearch} className="absolute right-5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors">
                <FiX size={18} />
              </button>
            )}
          </form>

          {/* Popular topics */}
          {!searched && (
            <div className="max-w-2xl mx-auto mt-6">
              <p className="text-neutral-400 text-sm mb-3 text-center">Popular topics</p>
              <div className="flex flex-wrap justify-center gap-2">
                {POPULAR_TOPICS.map(t => (
                  <button
                    key={t}
                    onClick={() => navigate(`/search?q=${encodeURIComponent(t)}`)}
                    className="px-4 py-1.5 rounded-full bg-navy-800 text-neutral-300 text-sm font-medium hover:bg-primary-600 hover:text-white transition-colors border border-navy-700"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Results */}
          <div className="lg:col-span-3">
            {loading && (
              <div className="flex items-center gap-3 py-8 text-neutral-500">
                <FiLoader className="animate-spin" size={20} />
                <span>Searching for "<strong className="text-navy-900">{query}</strong>"…</span>
              </div>
            )}

            {!loading && searched && (
              <div className="mb-5">
                <h2 className="font-display font-bold text-navy-900 text-xl">
                  {results.length > 0
                    ? <>{results.length} result{results.length !== 1 ? 's' : ''} for "<span className="text-primary-600">{query}</span>"</>
                    : <>No results for "<span className="text-primary-600">{query}</span>"</>}
                </h2>
              </div>
            )}

            {!loading && results.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {results.map(a => (
                  <ArticleCard key={a.id} article={a} variant="default" showExcerpt={false} />
                ))}
              </div>
            )}

            {!loading && searched && results.length === 0 && (
              <div className="text-center py-16">
                <FiSearch size={48} className="mx-auto text-neutral-200 mb-4" />
                <h3 className="font-display font-bold text-navy-900 text-xl mb-2">No articles found</h3>
                <p className="text-neutral-500 text-sm mb-6">Try different keywords or browse our categories below</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {POPULAR_TOPICS.map(t => (
                    <button
                      key={t}
                      onClick={() => navigate(`/search?q=${encodeURIComponent(t)}`)}
                      className="px-4 py-1.5 rounded-full border border-primary-200 text-primary-600 text-sm font-medium hover:bg-primary-50 transition-colors"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!searched && !loading && (
              <div className="text-center py-16 text-neutral-400">
                <FiSearch size={48} className="mx-auto text-neutral-200 mb-4" />
                <p className="font-semibold text-navy-900 text-lg mb-1">What are you looking for?</p>
                <p className="text-sm">Search for articles, topics, or categories to get started.</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-6">
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-1 h-5 bg-primary-600 rounded-full" />
                <h3 className="font-display font-bold text-navy-900 text-sm uppercase tracking-wide">Browse Categories</h3>
              </div>
              <div className="space-y-1">
                {Object.entries(CATEGORY_ICONS).map(([slug, icon]) => (
                  <Link
                    key={slug}
                    to={`/category/${slug}`}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-primary-50 hover:text-primary-700 text-neutral-700 transition-colors group"
                  >
                    <span>{icon}</span>
                    <span className="text-sm font-medium capitalize">{slug}</span>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
