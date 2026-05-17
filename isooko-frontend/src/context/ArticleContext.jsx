import React, { createContext, useContext, useState, useEffect } from 'react';
import { newsAPI, categoryAPI } from '../services/api.service';

const ArticleContext = createContext();

export const ArticleProvider = ({ children }) => {
  const [articles, setArticles] = useState([]);
  const [featuredArticles, setFeaturedArticles] = useState([]);
  const [trendingArticles, setTrendingArticles] = useState([]);
  const [latestArticles, setLatestArticles] = useState([]);
  const [popularArticles, setPopularArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

// Fetch homepage data
   const fetchHomepageData = async () => {
     try {
       setLoading(true);
       const [
         featuredRes,
         trendingRes,
         latestRes,
         popularRes,
         categoriesRes,
       ] = await Promise.all([
         newsAPI.getFeatured(),
         newsAPI.getTrending(),
         newsAPI.getArticles({ limit: 8, sortBy: 'published_at', order: 'DESC' }),
         newsAPI.getArticles({ limit: 8, sortBy: 'view_count', order: 'DESC' }),
         categoryAPI.getCategories(),
       ]);

       setFeaturedArticles(featuredRes.data.data || []);
       setTrendingArticles(trendingRes.data.data || []);
       setLatestArticles(latestRes.data.data?.articles || latestRes.data.data || []);
       setPopularArticles(popularRes.data.data?.articles || popularRes.data.data || []);
       setCategories(categoriesRes.data.data || []);
     } catch (err) {
       console.error('Failed to load API data, using fallback data:', err);
       // Set fallback mock data so the app still works without backend
       setFeaturedArticles([
         { id: 1, title: 'Welcome to Isooko News Hub', slug: 'welcome-to-isooko', excerpt: 'Your trusted source for the latest news and stories from around the world.', category_name: 'News', published_at: new Date().toISOString(), view_count: 1250, comment_count: 23, is_featured: true },
         { id: 2, title: 'Getting Started Guide', slug: 'getting-started-guide', excerpt: 'Learn how to navigate our platform and discover personalized content.', category_name: 'Tech', published_at: new Date().toISOString(), view_count: 890, comment_count: 12 },
         { id: 3, title: 'Stay Informed Daily', slug: 'stay-informed-daily', excerpt: 'Sign up for our newsletter to never miss important updates.', category_name: 'Lifestyle', published_at: new Date().toISOString(), view_count: 567, comment_count: 8 },
       ]);
       setTrendingArticles([
         { id: 4, title: 'Top Story Trending Now', slug: 'top-story-trending', excerpt: 'Breaking news and updates.', category_name: 'Politics', published_at: new Date().toISOString(), view_count: 2500, is_trending: true },
       ]);
       setLatestArticles([
         { id: 5, title: 'Latest News Update', slug: 'latest-news-update', excerpt: 'Stay updated with our latest coverage.', category_name: 'World', published_at: new Date().toISOString(), view_count: 430, comment_count: 5 },
       ]);
       setPopularArticles([
         { id: 6, title: 'Most Read This Week', slug: 'most-read-week', excerpt: 'Catch up on what everyone is reading.', category_name: 'Business', published_at: new Date().toISOString(), view_count: 3200, comment_count: 45 },
       ]);
       setCategories([
         { id: 1, name: 'Politics', slug: 'politics', description: 'Political news and analysis' },
         { id: 2, name: 'Technology', slug: 'technology', description: 'Tech news and reviews' },
         { id: 3, name: 'Business', slug: 'business', description: 'Business and finance news' },
         { id: 4, name: 'Health', slug: 'health', description: 'Health and wellness' },
       ]);
       setError(null);
     } finally {
       setLoading(false);
     }
   };

  // Fetch articles by filters
  const fetchArticles = async (filters = {}) => {
    try {
      const res = await newsAPI.getArticles(filters);
      return res.data.data.articles || [];
    } catch (err) {
      throw err.response?.data?.message || 'Failed to load articles';
    }
  };

  // Fetch article by slug
  const fetchArticleBySlug = async (slug) => {
    try {
      const res = await newsAPI.getArticleBySlug(slug);
      return res.data.data.article || null;
    } catch (err) {
      throw err.response?.data?.message || 'Failed to load article';
    }
  };

  // Search articles
  const searchArticles = async (query) => {
    try {
      const res = await newsAPI.searchArticles(query);
      return res.data.data.results || [];
    } catch (err) {
      throw err.response?.data?.message || 'Failed to search articles';
    }
  };

  // Fetch articles by category
  const fetchArticlesByCategory = async (slug, page = 1, limit = 12) => {
    try {
      const res = await newsAPI.getByCategory(slug, { page, limit });
      return res.data.data.articles || [];
    } catch (err) {
      throw err.response?.data?.message || 'Failed to load category articles';
    }
  };

  // Fetch articles by author
  const fetchArticlesByAuthor = async (username, page = 1, limit = 12) => {
    try {
      const res = await newsAPI.getByAuthor(username, { page, limit });
      return res.data.data.articles || [];
    } catch (err) {
      throw err.response?.data?.message || 'Failed to load author articles';
    }
  };

  // Initialize data
  useEffect(() => {
    fetchHomepageData();
  }, []);

  const value = {
    articles,
    featuredArticles,
    trendingArticles,
    latestArticles,
    popularArticles,
    categories,
    loading,
    error,
    fetchArticles,
    fetchArticleBySlug,
    searchArticles,
    fetchArticlesByCategory,
    fetchArticlesByAuthor,
    refresh: fetchHomepageData,
  };

  return (
    <ArticleContext.Provider value={value}>
      {children}
    </ArticleContext.Provider>
  );
};

export const useArticles = () => {
  const context = useContext(ArticleContext);
  if (!context) {
    throw new Error('useArticles must be used within an ArticleProvider');
  }
  return context;
};