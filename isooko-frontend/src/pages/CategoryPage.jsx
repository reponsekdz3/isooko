import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { FiGrid, FiList, FiChevronRight } from 'react-icons/fi';
import ArticleCard from '../components/ArticleCard';

const CategoryPage = () => {
  const { slug } = useParams();
  const { fetchArticlesByCategory, categories } = useArticles();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [viewMode, setViewMode] = useState('grid');

  const category = categories.find(c => c.slug === slug);

  const load = useCallback(async (p = 1, append = false) => {
    try {
      if (!append) setLoading(true);
      else setLoadingMore(true);
      const data = await fetchArticlesByCategory(slug, p, 12);
      setArticles(prev => append ? [...prev, ...data] : data);
      setHasMore(data.length >= 12);
    } catch (err) {
      setError(err?.message || 'Failed to load articles');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [slug, fetchArticlesByCategory]);

  useEffect(() => {
    setArticles([]);
    setPage(1);
    setHasMore(true);
    load(1, false);
  }, [slug]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    load(next, true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="h-36 bg-gray-200 animate-pulse" />
        <div className="max-w-7xl mx-auto px-4 py-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
              <div className="h-44 bg-gray-200" />
              <div className="p-4 space-y-3">
                <div className="h-3 bg-gray-200 rounded w-1/3" />
                <div className="h-4 bg-gray-200 rounded" />
                <div className="h-4 bg-gray-200 rounded w-4/5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <div className="text-5xl mb-4">📂</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Category Not Found</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <Link to="/" className="btn-primary">Return Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Category Hero */}
      <div
        className="relative overflow-hidden"
        style={{ background: category ? `linear-gradient(135deg, ${category.color}22, ${category.color}08)` : 'linear-gradient(135deg, #eff6ff, #f0fdf4)' }}
      >
        <div className="max-w-7xl mx-auto px-4 py-12">
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
            <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
            <FiChevronRight size={14} />
            <span className="text-gray-900 font-medium">{category?.name || slug}</span>
          </nav>
          <div className="flex items-center gap-5">
            {category?.icon && (
              <div
                className="w-20 h-20 flex items-center justify-center rounded-2xl text-4xl shadow-sm"
                style={{ backgroundColor: `${category.color}25`, border: `2px solid ${category.color}30` }}
              >
                {category.icon}
              </div>
            )}
            <div>
              <h1 className="text-4xl font-black text-gray-900">{category?.name || slug}</h1>
              {category?.description && (
                <p className="text-gray-600 mt-1.5 max-w-xl">{category.description}</p>
              )}
              <p className="text-sm text-gray-400 mt-2">{articles.length} article{articles.length !== 1 ? 's' : ''} found</p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls & Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-6">
          <div className="text-sm text-gray-500">
            Showing <strong>{articles.length}</strong> articles
          </div>
          <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-200 p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <FiGrid size={16} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <FiList size={16} />
            </button>
          </div>
        </div>

        {articles.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <div className="text-6xl mb-4">📰</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Articles Yet</h2>
            <p className="text-gray-500 mb-6">No articles in this category yet. Check back soon.</p>
            <Link to="/" className="btn-primary">Browse All News</Link>
          </div>
        ) : (
          <>
            <div className={
              viewMode === 'grid'
                ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'flex flex-col gap-4'
            }>
              {articles.map(a => (
                viewMode === 'list'
                  ? <ArticleCard key={a.id} article={a} horizontal />
                  : <ArticleCard key={a.id} article={a} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-10 text-center">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="px-8 py-3 bg-white border-2 border-primary-600 text-primary-700 rounded-xl font-semibold hover:bg-primary-600 hover:text-white transition-all disabled:opacity-60"
                >
                  {loadingMore ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary-400 border-t-primary-700 rounded-full animate-spin" />
                      Loading...
                    </span>
                  ) : 'Load More Articles'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
