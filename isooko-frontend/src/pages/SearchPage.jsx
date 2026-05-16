import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { FiSearch, FiSliders } from 'react-icons/fi';
import ArticleCard from '../components/ArticleCard';

const SearchPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { searchArticles, featuredArticles } = useArticles();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get query from URL params on initial load
  React.useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const urlQuery = urlParams.get('q');
    if (urlQuery) {
      setQuery(urlQuery);
      performSearch();
    }
  }, [location.search]);

  const performSearch = async () => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    if (query.length < 2) {
      setError('Search query must be at least 2 characters');
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const searchResults = await searchArticles(query);
      setResults(searchResults);
    } catch (err) {
      setError(err.message || 'Search failed');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performSearch();
    // Update URL without reloading page
    const url = new URL(window.location);
    url.searchParams.set('q', query);
    window.history.pushState({}, '', url);
  };

  if (loading && results.length === 0) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-white">
      {/* Search Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <form onSubmit={handleSubmit} className="flex items-center gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for news, topics, or authors..."
              className="flex-1 px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors placeholder:text-gray-400"
              onKeyPress={(e) => e.key === 'Enter' && handleSubmit(e)}
            />
            <button
              type="submit"
              className="btn-primary px-6 py-3"
              disabled={loading}
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {!query && featuredArticles.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Trending Now
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredArticles.slice(0, 6).map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        )}

        {results.length > 0 && (
          <>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Search Results for "{query}"
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({results.length} results)
              </span>
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {results.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </>
        )}

        {((results.length === 0 && !loading && query) || (results.length === 0 && !loading && !query && featuredArticles.length === 0)) && (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              No results found
            </h2>
            <p className="text-gray-600 mb-6">
              Try a different search term or browse our latest news.
            </p>
            <button onClick={() => navigate('/')} className="btn-primary px-6 py-3">
              Return to Homepage
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;