import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { FiTrendingUp, FiShare2, FiBookmark } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';

const HomePage = () => {
  const { featuredArticles, trendingArticles, latestArticles, popularArticles, categories, loading, error } = useArticles();
  const [breakingNews, setBreakingNews] = useState([]);

  useEffect(() => {
    // Simulate breaking news from trending or featured
    setBreakingNews(featuredArticles.slice(0, 3));
  }, [featuredArticles]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <div className="text-red-600 text-center p-6">
          <h2 className="text-xl font-bold mb-4">Something went wrong</h2>
          <p className="mb-4">{error}</p>
          <button onClick={() => window.location.reload()} className="btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breaking News Ticker */}
      {breakingNews.length > 0 && (
        <div className="bg-red-600 text-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center py-3">
              <div className="flex-shrink-0 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 010-2h11.586l-3.293-3.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1 space-x-4">
                {breakingNews.map((article, index) => (
                  <Link
                    key={article.id}
                    to={`/article/${article.slug}`}
                    className="flex items-center space-x-2 px-2 py-1 hover:bg-red-500/20 rounded-lg transition-colors"
                  >
                    <span className="flex-shrink-0">🚨 BREAKING</span>
                    <span className="text-sm font-medium truncate max-w-[200px]">{article.title}</span>
                    {index < breakingNews.length - 1 && <span className="w-0.5 h-4 bg-red-500 mx-2" />}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        {featuredArticles.length > 0 && (
          <div className="mb-12">
            <h2 className="section-title">
              <span className="text-primary-600">Featured</span>
              <span>Stories</span>
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredArticles.map((article) => (
                <FeaturedArticle key={article.id} article={article} />
              ))}
            </div>
          </div>
        )}

        {/* Trending Section */}
        {trendingArticles.length > 0 && (
          <div className="mb-12">
            <div className="flex justify-between items-center mb-6">
              <h2 className="section-title">
                <span className="text-primary-600">Trending</span>
                <span>Now</span>
              </h2>
              <Link to="/trending" className="text-sm text-primary-600 hover:text-primary-800 font-medium">
                See all <FiTrendingUp className="ml-2 h-4 w-4" />
              </Link>
            </div>
            <div className="space-y-4">
              {trendingArticles.map((article) => (
                <TrendingArticle key={article.id} article={article} />
              ))}
            </div>
          </div>
        )}

        {/* Latest News */}
        {latestArticles.length > 0 && (
          <div className="mb-12">
            <h2 className="section-title">
              <span className="text-primary-600">Latest</span>
              <span>News</span>
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latestArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        )}

        {/* Popular News */}
        {popularArticles.length > 0 && (
          <div className="mb-12">
            <h2 className="section-title">
              <span className="text-primary-600">Most</span>
              <span>Popular</span>
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {popularArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        )}

        {/* Categories Section */}
        {categories.length > 0 && (
          <div className="mb-12">
            <h2 className="section-title">
              <span className="text-primary-600">Explore by</span>
              <span>Category</span>
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const FeaturedArticle = ({ article }) => {
  const formatDate = (date) => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  };

  return (
    <Link to={`/article/${article.slug}`} className="group">
      <div className="relative">
        {/* Image */}
        <div className="aspect-w-16 aspect-h-9">
          <img
            src={article.featured_image || article.thumbnail || `https://picsum.photos/seed/${article.slug}/800/450`}
            alt={article.title}
            className="object-cover w-full h-full rounded-t-xl group-hover:scale-105 transition-transform duration-500"
          />
          {/* Overlay */}
          {article.is_breaking && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              BREAKING
            </div>
          )}
          {article.is_featured && (
            <div className="absolute top-3 left-10 bg-primary-600 text-white text-xs font-bold px-2 py-1 rounded">
              FEATURED
            </div>
          )}
          {article.is_trending && (
            <div className="absolute top-3 left-17 bg-accent-500 text-white text-xs font-bold px-2 py-1 rounded">
              TRENDING
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-6">
          <div className="mb-2 flex items-center gap-2">
            {article.category_name && (
              <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
                {article.category_name}
              </span>
            )}
            <span className="text-sm text-gray-500">{formatDate(article.published_at)}</span>
          </div>
          <h3 className="text-xl font-bold text-gray-900 hover:text-primary-600 transition-colors line-clamp-2">
            {article.title}
          </h3>
          {article.excerpt && (
            <p className="mt-3 text-gray-600 line-clamp-3">
              {article.excerpt}
            </p>
          )}
          <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center gap-3">
              <span>{article.view_count?.toLocaleString() || '0'} views</span>
              <span>{article.comment_count?.toLocaleString() || '0'} comments</span>
            </div>
            <div className="flex items-center gap-2">
              <FiShare2 className="h-4 w-4 hover:text-primary-600 transition-colors" />
              <FiBookmark className="h-4 w-4 hover:text-primary-600 transition-colors" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

const TrendingArticle = ({ article }) => {
  const formatDate = (date) => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  };

  return (
    <Link to={`/article/${article.slug}`} className="group">
      <div className="flex items-center space-x-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300">
        {/* Image */}
        <div className="flex-shrink-0 w-24 h-24 relative">
          <img
            src={article.thumbnail || article.featured_image || `https://picsum.photos/seed/${article.slug}/300/300`}
            alt={article.title}
            className="object-cover w-full h-full rounded-lg group-hover:scale-105 transition-transform duration-500"
          />
          {article.is_trending && (
            <div className="absolute -top-1 -left-1 bg-accent-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              TRENDING
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="mb-2 flex items-center gap-2">
            {article.category_name && (
              <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
                {article.category_name}
              </span>
            )}
            <span className="text-xs text-gray-500">{formatDate(article.published_at)}</span>
          </div>
          <h4 className="font-semibold text-gray-900 hover:text-primary-600 transition-colors line-clamp-2">
            {article.title}
          </h4>
          <p className="mt-2 text-gray-600 text-sm line-clamp-2">
            {article.excerpt || article.content?.substring(0, 100) + '...'}
          </p>
        </div>
        
        {/* Stats */}
        <div className="flex-shrink-0 text-center space-y-2">
          <div className="text-primary-600 font-semibold">{article.view_count?.toLocaleString() || '0'}</div>
          <div className="text-xs text-gray-500">Views</div>
        </div>
      </div>
    </Link>
  );
};

const ArticleCard = ({ article }) => {
  const formatDate = (date) => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  };

  return (
    <Link to={`/article/${article.slug}`} className="group">
      <div className="relative">
        {/* Image */}
        <div className="aspect-w-16 aspect-h-9">
          <img
            src={article.thumbnail || article.featured_image || `https://picsum.ps/seed/${article.slug}/800/450`}
            alt={article.title}
            className="object-cover w-full h-full rounded-t-xl group-hover:scale-105 transition-transform duration-500"
          />
          {/* Badges */}
          {article.is_breaking && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              BREAKING
            </div>
          )}
          {article.is_featured && (
            <div className="absolute top-3 left-10 bg-primary-600 text-white text-xs font-bold px-2 py-1 rounded">
              FEATURED
            </div>
          )}
          {article.is_trending && (
            <div className="absolute top-3 left-17 bg-accent-500 text-white text-xs font-bold px-2 py-1 rounded">
              TRENDING
            </div>
          )}
          {article.is_pinned && (
            <div className="absolute top-3 left-24 bg-secondary-600 text-white text-xs font-bold px-2 py-1 rounded">
              EDITOR'S PICK
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-6">
          <div className="mb-2 flex items-center gap-2">
            {article.category_name && (
              <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
                {article.category_name}
              </span>
            )}
            <span className="text-sm text-gray-500">{formatDate(article.published_at)}</span>
          </div>
          <h3 className="text-lg font-bold text-gray-900 hover:text-primary-600 transition-colors line-clamp-2">
            {article.title}
          </h3>
          {article.excerpt && (
            <p className="mt-3 text-gray-600 line-clamp-3">
              {article.excerpt}
            </p>
          )}
          <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center gap-3">
              <span>{article.view_count?.toLocaleString() || '0'} views</span>
              <span>{article.comment_count?.toLocaleString() || '0'} comments</span>
            </div>
            <div className="flex items-center gap-2">
              <FiShare2 className="h-4 w-4 hover:text-primary-600 transition-colors" />
              <FiBookmark className="h-4 w-4 hover:text-primary-600 transition-colors" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

const CategoryCard = ({ category }) => {
  return (
    <Link to={`/category/${category.slug}`} className="group">
      <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 flex flex-col items-center text-center">
        <div className="w-16 h-16 mb-4 flex items-center justify-center rounded-full" style={{ backgroundColor: `${category.color}20` }}>
          <span className="text-2xl" style={{ color: category.color }}>{category.icon || '📰'}</span>
        </div>
        <h3 className="font-semibold text-gray-900 mb-2">{category.name}</h3>
        <p className="text-xs text-gray-500 line-clamp-2">
          {category.description || 'Latest news and updates'}
        </p>
        <div className="mt-4 text-sm text-primary-600 font-medium">
          Explore →
        </div>
      </div>
    </Link>
  );
};

export default HomePage;