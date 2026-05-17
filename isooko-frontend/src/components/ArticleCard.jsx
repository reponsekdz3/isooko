import React from 'react';
import { Link } from 'react-router-dom';
import { FiShare2, FiBookmark } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';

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
            src={article.thumbnail || article.featured_image || `https://picsum.photos/seed/${article.slug}/800/450`}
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
              <span
                className="text-xs px-2 py-1 rounded-full"
                style={{ backgroundColor: `${article.category_color || '#3b82f6'}20`, color: article.category_color || '#3b82f6' }}
              >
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
              <FiShare2 className="h-4 w-4 hover:text-primary-600 transition-colors cursor-pointer" />
              <FiBookmark className="h-4 w-4 hover:text-primary-600 transition-colors cursor-pointer" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ArticleCard;