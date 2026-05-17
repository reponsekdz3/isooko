import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { viewAPI } from '../services/api.service';
import { FiShare2, FiBookmark, FiMessageSquare, FiThumbsUp, FiThumbsDown, FiUsers, FiClock } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import CommentSection from '../components/CommentSection';
import RelatedArticles from '../components/RelatedArticles';

const ArticleDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { fetchArticleBySlug, featuredArticles } = useArticles();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadArticle = async () => {
      try {
        setLoading(true);
        const articleData = await fetchArticleBySlug(slug);
        setArticle(articleData);
        if (articleData?.id) {
          viewAPI.trackView(articleData.id);
        }
      } catch (err) {
        setError(err.message || 'Failed to load article');
      } finally {
        setLoading(false);
      }
    };

    loadArticle();
  }, [slug, fetchArticleBySlug]);

  if (loading) {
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
          <h2 className="text-xl font-bold mb-4">Article not found</h2>
          <p className="mb-4">{error}</p>
          <button onClick={() => navigate(-1)} className="btn-primary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-gray-50">
        <div className="text-gray-500 text-center p-6">
          <h2 className="text-xl font-bold mb-4">Article not found</h2>
          <p>We couldn't find the article you're looking for.</p>
          <button onClick={() => navigate(-1)} className="btn-primary">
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
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Article Header */}
        <div className="mb-8">
          {/* Badges */}
          <div className="mb-4 flex flex-wrap gap-2">
            {article.is_breaking && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                BREAKING
              </span>
            )}
            {article.is_featured && (
              <span className="bg-primary-600 text-white text-xs font-bold px-2 py-1 rounded">
                FEATURED
              </span>
            )}
            {article.is_trending && (
              <span className="bg-accent-500 text-white text-xs font-bold px-2 py-1 rounded">
                TRENDING
              </span>
            )}
            {article.is_pinned && (
              <span className="bg-secondary-600 text-white text-xs font-bold px-2 py-1 rounded">
                EDITOR'S PICK
              </span>
            )}
          </div>
          
          {/* Category and Date */}
          <div className="mb-2 flex items-center gap-3 text-sm text-gray-500">
            {article.category_name && (
              <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
                {article.category_name}
              </span>
            )}
            <span>{formatDate(article.published_at)}</span>
          </div>
          
          {/* Title */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4 line-clamp-3">
            {article.title}
          </h1>
          
          {/* Subtitle */}
          {article.subtitle && (
            <p className="text-lg text-gray-600 mb-6 italic max-w-2xl">
              {article.subtitle}
            </p>
          )}
          
          {/* Featured Image */}
          {article.featured_image && (
            <div className="mb-6">
              <img
                src={article.featured_image}
                alt={article.title}
                className="w-full h-96 object-cover rounded-xl"
              />
            </div>
          )}
        </div>

        {/* Article Content */}
        <div className="prose prose-lg max-w-none">
          <div dangerouslySetInnerHTML={{ __html: article.content }} />
        </div>

        {/* Article Footer */}
        <div className="mt-10 pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center">
          {/* Author Info */}
          <div className="mb-4 md:mb-0 flex items-center space-x-4">
            <img
              src={article.author_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${article.author_name}`}
              alt={article.author_name}
              className="h-10 w-10 rounded-full border border-gray-200"
            />
            <div>
              <h3 className="font-semibold text-gray-900">{article.author_name}</h3>
              <p className="text-sm text-gray-500">{article.author_bio || 'Journalist at Isooko News'}</p>
            </div>
          </div>
          
          {/* Share and Actions */}
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-3">
              <FiShare2 onClick={() => navigator.share?.({
                title: article.title,
                text: article.excerpt || article.content?.substring(0, 100),
                url: window.location.href
              }).catch(() => {/* Share API not supported */})} className="hover:text-primary-600 transition-colors cursor-pointer" />
              <FiBookmark 
                className={`hover:text-primary-600 transition-colors cursor-pointer ${article.is_bookmarked ? 'text-primary-600' : ''}`}
                onClick={() => {/* TODO: Toggle bookmark */}}
              />
            </div>
            
            <div className="flex items-center space-x-4">
              <FiThumbsUp className={`hover:text-primary-600 transition-colors cursor-pointer ${article.is_liked ? 'text-primary-600' : ''}`} onClick={() => {/* TODO: Like article */}} />
              <span>{article.like_count?.toLocaleString() || '0'} Likes</span>
              <FiThumbsDown className="hover:text-gray-400 transition-colors cursor-pointer ml-4" onClick={() => {/* TODO: Dislike article */}} />
              <FiUsers className="hover:text-gray-400 transition-colors cursor-pointer ml-4" onClick={() => {/* TODO: View readers */}} />
              <FiClock className="hover:text-gray-400 transition-colors cursor-pointer ml-4" onClick={() => {/* TODO: View reading time */}} />
              <span>{article.view_count?.toLocaleString() || '0'} Views</span>
            </div>
          </div>
        </div>

        {/* Related Articles */}
        <RelatedArticles articleId={article.id} categoryId={article.category_id} />

        {/* Comments Section */}
        <CommentSection articleId={article.id} onCommentAdded={() => {}} />
      </div>
    </div>
  );
};

export default ArticleDetailPage;