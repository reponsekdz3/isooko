import React, { useState, useEffect } from 'react';
import { useArticles } from '../context/ArticleContext';
import ArticleCard from './ArticleCard';

const RelatedArticles = ({ articleId, categoryId }) => {
  const { fetchArticles } = useArticles();
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRelated = async () => {
      try {
        setLoading(true);
        // Fetch articles from the same category, excluding the current article
        const articles = await fetchArticles({ category: categoryId.toString(), limit: 6 });
        // Filter out the current article and take up to 3
        const filtered = articles.filter(article => article.id !== articleId).slice(0, 3);
        setRelated(filtered);
      } catch (err) {
        console.error('Failed to load related articles:', err);
      } finally {
        setLoading(false);
      }
    };

    if (articleId && categoryId) {
      loadRelated();
    }
  }, [articleId, categoryId, fetchArticles]);

  if (loading) {
    return (
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          You might also like
        </h2>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <h2 className="text-xl font-bold text-gray-900 mb-4">
        You might also like
      </h2>
      {related.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          No related articles found.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
          {related.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
};

export default RelatedArticles;