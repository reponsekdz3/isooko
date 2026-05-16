import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { FiSearch, FiX, FiClock, FiEye } from 'react-icons/fi';
import ArticleCard from '../components/ArticleCard';
import { formatDistanceToNow } from 'date-fns';

const SearchPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { searchArticles, trendingArticles, categories } = useArticles();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const doSearch = useCallback(async (q) => {
    if (!q || q.trim().length < 2) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const r = await searchArticles(q.trim());
      setResults(r || []);
    } catch (err) {
      setError('Search failed. Please try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [searchArticles]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q') || '';
    setQuery(q);
    if (q) doSearch(q);
  }, [location.search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Header */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-30">
        <div className="max-w-4xl mx-auto px-4 py-5">
          <form onSubmit={handleSubmit} className="relative">
            <FiSearch size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search for news, topics, authors..."
              autoFocus
              className="w-full pl-12 pr-24 py-4 rounded-2xl border-2 border-gray-200 bg-gray-50 text-gray-900 focus:outline-none focus:border-primary-500 focus:bg-white transition-all text-base"
            />
            {query && (
              <button
                type="button"
                onClick={() => { setQuery(''); setResults([]); setSearched(false); navigate('/search'); }}
                className="absolute right-20 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
              >
                <FiX size={16} />
              </button>
            )}
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '...' : 'Search'}
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Loading */}
        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
                <div className="h-44 bg-gray-200" />
                <div className="p-4 space-y-3">
                  <div className="h-3 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="text-center py-12">
            <div className="text-5xl mb-4">⚠️</div>
            <p className="text-gray-600">{error}</p>
          </div>
        )}

        {/* Results */}
        {!loading && searched && !error && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {results.length > 0
                    ? `${results.length} result${results.length !== 1 ? 's' : ''} for "${query}"`
                    : `No results for "${query}"`}
                </h2>
                {results.length > 0 && (
                  <p className="text-sm text-gray-500 mt-0.5">Showing top matches</p>
                )}
              </div>
            </div>

            {results.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map(a => <ArticleCard key={a.id} article={a} />)}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No articles found</h3>
                <p className="text-gray-500 mb-6">Try different keywords or browse by category below.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {categories.slice(0, 6).map(c => (
                    <Link
                      key={c.id}
                      to={`/category/${c.slug}`}
                      className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 rounded-full text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                    >
                      <span>{c.icon}</span> {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Default state — show trending */}
        {!searched && !loading && (
          <>
            {/* Popular searches */}
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Popular topics</h3>
              <div className="flex flex-wrap gap-2">
                {['Africa', 'Technology', 'Climate', 'Business', 'Sports', 'Health', 'Politics', 'Science', 'AI'].map(term => (
                  <button
                    key={term}
                    onClick={() => navigate(`/search?q=${encodeURIComponent(term)}`)}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-700 hover:border-primary-400 hover:text-primary-600 transition-colors shadow-sm"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {/* Browse Categories */}
            {categories.length > 0 && (
              <div className="mb-8">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Browse by category</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                  {categories.map(cat => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      className="flex flex-col items-center p-3 bg-white rounded-xl border border-gray-100 hover:border-primary-300 hover:shadow-sm transition-all text-center"
                    >
                      <span className="text-xl mb-1">{cat.icon || '📰'}</span>
                      <span className="text-xs font-semibold text-gray-700">{cat.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Trending */}
            {trendingArticles.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Trending Now</h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {trendingArticles.slice(0, 6).map(a => <ArticleCard key={a.id} article={a} />)}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
