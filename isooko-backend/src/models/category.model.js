const pool = require('../config/db.config');

// Category management
exports.getCategories = async () => {
  const [rows] = await pool.query(
    'SELECT * FROM categories WHERE is_active = TRUE ORDER BY sort_order ASC, created_at DESC'
  );
  return rows;
};

exports.getCategoryBySlug = async (slug) => {
  const [rows] = await pool.query(
    'SELECT * FROM categories WHERE slug = ? AND is_active = TRUE', [slug]
  );
  return rows[0];
};

exports.createCategory = async (data) => {
  const { name, slug, description, icon, color, parent_id, sort_order } = data;
  const [result] = await pool.query(
    'INSERT INTO categories (name, slug, description, icon, color, parent_id, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name, slug, description, icon, color, parent_id, sort_order]
  );
  return result.insertId;
};

exports.updateCategory = async (id, data) => {
  const { name, slug, description, icon, color, parent_id, sort_order, is_active } = data;
  const [result] = await pool.query(
    'UPDATE categories SET name = ?, slug = ?, description = ?, icon = ?, color = ?, parent_id = ?, sort_order = ?, is_active = ? WHERE id = ?',
    [name, slug, description, icon, color, parent_id, sort_order, is_active, id]
  );
  return result.affectedRows > 0;
};

exports.deleteCategory = async (id) => {
  const [result] = await pool.query(
    'UPDATE categories SET is_active = FALSE WHERE id = ?', [id]
  );
  return result.affectedRows > 0;
};

// Tag management
exports.getTags = async () => {
  const [rows] = await pool.query('SELECT * FROM tags ORDER BY name ASC');
  return rows;
};

exports.getOrCreateTag = async (name) => {
  const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
  let [rows] = await pool.query('SELECT * FROM tags WHERE slug = ?', [slug]);
  if (rows.length > 0) return rows[0];

  const [result] = await pool.query('INSERT INTO tags (name, slug) VALUES (?, ?)', [name, slug]);
  return { id: result.insertId, name, slug };
};

// Trending scores
exports.updateTrendingScore = async (articleId) => {
  const [article] = await pool.query(
    `SELECT a.id, a.view_count, a.like_count, a.comment_count, a.created_at,
     COALESCE(al.likes_today, 0) as likes_today,
     COALESCE(ac.comments_today, 0) as comments_today,
     COALESCE(av.views_today, 0) as views_today
     FROM articles a
     LEFT JOIN (SELECT article_id, COUNT(*) as likes_today FROM article_likes WHERE DATE(created_at) = CURDATE() GROUP BY article_id) al ON a.id = al.article_id
     LEFT JOIN (SELECT article_id, COUNT(*) as comments_today FROM comments WHERE DATE(created_at) = CURDATE() GROUP BY article_id) ac ON a.id = ac.article_id
     LEFT JOIN (SELECT article_id, COUNT(*) as views_today FROM article_views WHERE DATE(viewed_at) = CURDATE() GROUP BY article_id) av ON a.id = av.article_id
     WHERE a.id = ?`, [articleId]
  );

  if (!article) return;

  const a = article;
  const ageInHours = (Date.now() - new Date(a.created_at).getTime()) / 3600000;
  const gravity = 1.8;
  const score = (a.views_count * 0.3 + a.likes_today * 2 + a.comments_today * 1.5 + a.views_today * 0.5) / Math.pow(ageInHours + 2, gravity);

  const trend = score > 0 ? 'up' : 'stable';

  const existing = await pool.query('SELECT id FROM trending_scores WHERE article_id = ?', [articleId]);
  if (existing[0].length > 0) {
    await pool.query('UPDATE trending_scores SET score = ?, trend_direction = ?, last_calculated = NOW() WHERE article_id = ?', [score, trend, articleId]);
  } else {
    await pool.query('INSERT INTO trending_scores (article_id, score, trend_direction) VALUES (?, ?, ?)', [articleId, score, trend]);
  }
};

exports.getTrendingArticles = async (limit = 10) => {
  const [rows] = await pool.query(`
    SELECT a.*, ts.score, ts.trend_direction,
      u.username as author_name, u.avatar_url as author_avatar,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM trending_scores ts
    JOIN articles a ON ts.article_id = a.id
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.status = 'published'
    ORDER BY ts.score DESC
    LIMIT ?
  `, [limit]);
  return rows;
};