const pool = require('../config/db.config');

exports.create = async (userId, articleId, ipAddress) => {
  const [result] = await pool.query(
    'INSERT INTO article_views (article_id, user_id, ip_address) VALUES (?, ?, ?)',
    [articleId, userId || null, ipAddress || null]
  );
  return result.insertId;
};

exports.hasViewed = async (userId, articleId, sessionId) => {
  let query, params;
  if (userId) {
    query = 'SELECT id FROM article_views WHERE article_id = ? AND user_id = ? AND DATE(viewed_at) = CURDATE()';
    params = [articleId, userId];
  } else {
    query = 'SELECT id FROM article_views WHERE article_id = ? AND session_id = ? AND DATE(viewed_at) = CURDATE()';
    params = [articleId, sessionId];
  }
  const [rows] = await pool.query(query, params);
  return rows.length > 0;
};

exports.getArticleViews = async (articleId) => {
  const [rows] = await pool.query('SELECT COUNT(*) as count FROM article_views WHERE article_id = ?', [articleId]);
  return rows[0].count;
};

exports.getPopularByTimeframe = async (timeframe = 'day', limit = 10) => {
  let timeFilter;
  switch (timeframe) {
    case 'day': timeFilter = 'CURDATE()'; break;
    case 'week': timeFilter = 'DATE_SUB(CURDATE(), INTERVAL 7 DAY)'; break;
    case 'month': timeFilter = 'DATE_SUB(CURDATE(), INTERVAL 30 DAY)'; break;
    default: timeFilter = 'CURDATE()';
  }

  const [rows] = await pool.query(`
    SELECT a.*, COUNT(av.id) as view_count_today,
      u.username as author_name, c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM article_views av
    JOIN articles a ON av.article_id = a.id
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE av.viewed_at >= ${timeFilter} AND a.status = 'published'
    GROUP BY av.article_id
    ORDER BY view_count_today DESC
    LIMIT ?
  `, [limit]);
  return rows;
};