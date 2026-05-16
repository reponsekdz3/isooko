const pool = require('../config/db.config');

exports.findByUser = async (userId) => {
  const { rows } = await pool.query(`
    SELECT b.*, a.title, a.slug, a.thumbnail, a.published_at,
      c.name as category_name, c.slug as category_slug
    FROM bookmarks b
    JOIN articles a ON b.article_id = a.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE b.user_id = $1
    ORDER BY b.created_at DESC
  `, [userId]);
  return rows;
};

exports.findByUserAndArticle = async (userId, articleId) => {
  const { rows } = await pool.query('SELECT * FROM bookmarks WHERE user_id = $1 AND article_id = $2', [userId, articleId]);
  return rows[0];
};

exports.create = async (userId, articleId) => {
  const { rows } = await pool.query('INSERT INTO bookmarks (user_id, article_id) VALUES ($1, $2) RETURNING id', [userId, articleId]);
  return rows[0].id;
};

exports.remove = async (userId, articleId) => {
  const { rowCount } = await pool.query('DELETE FROM bookmarks WHERE user_id = $1 AND article_id = $2', [userId, articleId]);
  return rowCount > 0;
};

exports.countByArticle = async (articleId) => {
  const { rows } = await pool.query('SELECT COUNT(*) as count FROM bookmarks WHERE article_id = $1', [articleId]);
  return rows[0].count;
};
