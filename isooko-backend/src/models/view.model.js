const pool = require('../config/db.config');

exports.create = async (userId, articleId, ipAddress) => {
  const { rows } = await pool.query(
    'INSERT INTO article_views (article_id, user_id, ip_address) VALUES ($1, $2, $3) RETURNING id',
    [articleId, userId || null, ipAddress || null]
  );
  return rows[0].id;
};

exports.hasViewed = async (userId, articleId, sessionId) => {
  let query, params;
  if (userId) {
    query = 'SELECT id FROM article_views WHERE article_id = $1 AND user_id = $2 AND DATE(viewed_at) = CURRENT_DATE';
    params = [articleId, userId];
  } else {
    query = 'SELECT id FROM article_views WHERE article_id = $1 AND session_id = $2 AND DATE(viewed_at) = CURRENT_DATE';
    params = [articleId, sessionId];
  }
  const { rows } = await pool.query(query, params);
  return rows.length > 0;
};

exports.getArticleViews = async (articleId) => {
  const { rows } = await pool.query('SELECT COUNT(*) as count FROM article_views WHERE article_id = $1', [articleId]);
  return rows[0].count;
};

exports.getPopularByTimeframe = async (timeframe = 'day', limit = 10) => {
  let timeFilter;
  switch (timeframe) {
    case 'day': timeFilter = `CURRENT_DATE`; break;
    case 'week': timeFilter = `CURRENT_DATE - INTERVAL '7 days'`; break;
    case 'month': timeFilter = `CURRENT_DATE - INTERVAL '30 days'`; break;
    default: timeFilter = `CURRENT_DATE`;
  }

  const { rows } = await pool.query(`
    SELECT a.*, COUNT(av.id) as view_count_today,
      u.username as author_name, c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM article_views av
    JOIN articles a ON av.article_id = a.id
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE av.viewed_at >= ${timeFilter} AND a.status = 'published'
    GROUP BY av.article_id, a.id, u.username, c.name, c.slug, c.color
    ORDER BY view_count_today DESC
    LIMIT $1
  `, [limit]);
  return rows;
};
