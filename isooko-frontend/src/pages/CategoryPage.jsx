import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { FiShare2, FiBookmark } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import ArticleCard from '../components/ArticleCard';

const CategoryPage = () => {
  const { slug } = useParams();
  const { fetchArticlesByCategory, categories } = useArticles();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [category, setCategory] = useState(null);

  useEffect(() => {
    const loadCategoryData = async () => {
      try {
        setLoading(true);
        // Find category info
        const catInfo = categories.find(c => c.slug === slug);
        setCategory(catInfo);
        
        // Load articles
        const articlesData = await fetchArticlesByCategory(slug, page);
        setArticles(articlesData);
        setHasMore(articlesData.length >= 12); // Assuming 12 per page
      } catch (err) {
        setError(err.message || 'Failed to load category');
      } finally {
        setLoading(false);
      }
    };

    loadCategoryData();
  }, [slug, fetchArticlesByCategory, categories, page]);

  const loadMore = async () => {
    if (!hasMore || loading) return;
    try {
      setPage(prev => prev + 1);
      const moreArticles = await fetchArticlesByCategory(slug, page + 1);
      setArticles(prev => [...prev, ...moreArticles]);
      setHasMore(moreArticles.length >= 12);
    } catch (err) {
      console.error('Failed to load more articles:', err);
    }
  };

  if (loading && articles.length === 0) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-red-50">
        <div className="text-red-600 text-center p-6">
          <h2 className="text-xl font-bold mb-4">Category not found</h2>
          <p className="mb-4">{error}</p>
          <button onClick={() => window.history.back()} className="btn-primary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const formatDate = (date) => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  };

  return (
    <div className="min-h-[80vh] bg-white">
      {/* Category Header */}
      {category && (
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 flex items-center justify-center rounded-full" style={{ backgroundColor: `${category.color}20` }}>
                <span className="text-3xl" style={{ color: category.color }}>{category.icon || '📰'}</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{category.name}</h1>
                <p className="text-gray-600 mt-2">
                  {category.description || 'Latest news and updates from around the world'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {articles.length === 0 && !loading && (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No articles found</h2>
            <p className="text-gray-600 mb-6">
              There are currently no articles in this category. Check back later for updates.
            </p>
            <a href="/" className="btn-primary">
              Return to Homepage
            </a>
          </div>
        )}

        {!loading && articles.length > 0 && (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
            
            {hasMore && (
              <div className="mt-8 text-center">
                <button 
                  onClick={loadMore}
                  className="btn-primary px-8 py-3"
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Load More Articles'}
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