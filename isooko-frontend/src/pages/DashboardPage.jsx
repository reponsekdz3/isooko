import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useArticles } from '../context/ArticleContext';
import { FiUsers, FiSettings, FiLogOut, FiLock, FiMenu } from 'react-icons/fi';

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const { fetchArticles } = useArticles();
  const [userArticles, setUserArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        // In a real app, we'd have endpoints for user stats and articles
        // For now, we'll fetch all articles and filter by author in frontend
        const allArticles = await fetchArticles({ limit: 50 });
        const userArticles = allArticles.filter(article => article.author_name === `${user.first_name} ${user.last_name}` || article.author_name === user.username);
        setUserArticles(userArticles);
        
        // Calculate stats
        setStats({
          totalArticles: userArticles.length,
          publishedArticles: userArticles.filter(a => a.status === 'published').length,
          draftArticles: userArticles.filter(a => a.status === 'draft').length,
          totalViews: userArticles.reduce((sum, a) => sum + (a.view_count || 0), 0),
        });
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [user, fetchArticles]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Dashboard Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600 mt-1">Welcome back, {user.first_name || user.username}!</p>
            </div>
            <div className="flex items-center space-x-4">
              <img
                src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                alt={user.username}
                className="h-10 w-10 rounded-full border border-gray-200"
              />
              <button onClick={logout} className="text-gray-500 hover:text-red-600 transition-colors">
                <FiLogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Articles</h3>
            <p className="text-3xl font-bold text-primary-600">{stats.totalArticles || 0}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Published</h3>
            <p className="text-3xl font-bold text-success-600">{stats.publishedArticles || 0}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Drafts</h3>
            <p className="text-3xl font-bold text-warning-600">{stats.draftArticles || 0}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Views</h3>
            <p className="text-3xl font-bold text-info-600">{stats.totalViews?.toLocaleString() || '0'}</p>
          </div>
        </div>

        {/* Recent Articles */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FiUsers className="h-5 w-5 text-primary-600" />
            Your Recent Articles
          </h2>
          
          {userArticles.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">You haven't written any articles yet.</p>
              <a href="/write" className="mt-4 inline-block btn-primary px-6 py-3">
                Write Your First Article
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {userArticles.slice(0, 5).map((article) => (
                <ArticlePreview key={article.id} article={article} />
              ))}
            </div>
          )}
          
          {userArticles.length > 5 && (
            <div className="mt-4 text-center">
              <a href="/write" className="text-primary-600 hover:text-primary-800 font-medium">
                View all {userArticles.length} articles →
              </a>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              <FiSettings className="h-4 w-4 mr-2 text-primary-600" />
              Account Settings
            </h3>
            <p className="text-gray-600 mb-4">
              Update your profile, preferences, and notification settings.
            </p>
            <a href="/profile" className="btn-outline px-4 py-2">
              Edit Profile
            </a>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              <FiLock className="h-4 w-4 mr-2 text-primary-600" />
              Change Password
            </h3>
            <p className="text-gray-600 mb-4">
              Secure your account with a strong, unique password.
            </p>
            <a href="/settings/security" className="btn-outline px-4 py-2">
              Change Password
            </a>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              <FiMenu className="h-4 w-4 mr-2 text-primary-600" />
              Editorial Tools
            </h3>
            <p className="text-gray-600 mb-4">
              Access advanced tools for managing your content and publications.
            </p>
            <a href="/editor" className="btn-outline px-4 py-2">
              Editorial Dashboard
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

const ArticlePreview = ({ article }) => {
  return (
    <div className="flex items-center space-x-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300">
      {/* Article Image */}
      <div className="flex-shrink-0 w-16 h-16">
        <img
          src={article.thumbnail || `https://picsum.ps/seed/${article.id}/80/80`}
          alt={article.title}
          className="object-cover w-full h-full rounded-lg"
        />
      </div>
      
      {/* Article Info */}
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-gray-900 line-clamp-2">
          {article.title}
        </h4>
        <div className="mt-2 flex items-center gap-3 text-sm text-gray-500">
          <span>{article.status === 'published' ? 'Published' : 'Draft'}</span>
          <span>•</span>
          <span>{article.view_count?.toLocaleString() || '0'} views</span>
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex-shrink-0 flex space-x-2">
        <a href={`/article/${article.slug}`} className="text-primary-600 hover:text-primary-800">
          <FiUsers className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
};

export default DashboardPage;