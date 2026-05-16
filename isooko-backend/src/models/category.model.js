const pool = require('../config/db.config');

exports.getCategories = async () => {
  const { rows } = await pool.query(
    'SELECT * FROM categories WHERE is_active = TRUE ORDER BY sort_order ASC, created_at DESC'
  );
  return rows;
};

exports.getCategoryBySlug = async (slug) => {
  const { rows } = await pool.query(
    'SELECT * FROM categories WHERE slug = $1 AND is_active = TRUE', [slug]
  );
  return rows[0];
};

exports.createCategory = async (data) => {
  const { name, slug, description, icon, color, parent_id, sort_order } = data;
  const { rows } = await pool.query(
    'INSERT INTO categories (name, slug, description, icon, color, parent_id, sort_order) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
    [name, slug, description, icon, color, parent_id, sort_order]
  );
  return rows[0].id;
};

exports.updateCategory = async (id, data) => {
  const { name, slug, description, icon, color, parent_id, sort_order, is_active } = data;
  const { rowCount } = await pool.query(
    'UPDATE categories SET name = $1, slug = $2, description = $3, icon = $4, color = $5, parent_id = $6, sort_order = $7, is_active = $8 WHERE id = $9',
    [name, slug, description, icon, color, parent_id, sort_order, is_active, id]
  );
  return rowCount > 0;
};

exports.deleteCategory = async (id) => {
  const { rowCount } = await pool.query(
    'UPDATE categories SET is_active = FALSE WHERE id = $1', [id]
  );
  return rowCount > 0;
};

exports.getTags = async () => {
  const { rows } = await pool.query('SELECT * FROM tags ORDER BY name ASC');
  return rows;
};

exports.getOrCreateTag = async (name) => {
  const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
  const { rows } = await pool.query('SELECT * FROM tags WHERE slug = $1', [slug]);
  if (rows.length > 0) return rows[0];

  const result = await pool.query('INSERT INTO tags (name, slug) VALUES ($1, $2) RETURNING id', [name, slug]);
  return { id: result.rows[0].id, name, slug };
};

exports.updateTrendingScore = async (articleId) => {
  const { rows: articleRows } = await pool.query(
    `SELECT a.id, a.view_count, a.comment_count, a.created_at,
     COALESCE(al.likes_today, 0) as likes_today,
     COALESCE(ac.comments_today, 0) as comments_today,
     COALESCE(av.views_today, 0) as views_today
     FROM articles a
     LEFT JOIN (SELECT article_id, COUNT(*) as likes_today FROM article_likes WHERE DATE(created_at) = CURRENT_DATE GROUP BY article_id) al ON a.id = al.article_id
     LEFT JOIN (SELECT article_id, COUNT(*) as comments_today FROM comments WHERE DATE(created_at) = CURRENT_DATE GROUP BY article_id) ac ON a.id = ac.article_id
     LEFT JOIN (SELECT article_id, COUNT(*) as views_today FROM article_views WHERE DATE(viewed_at) = CURRENT_DATE GROUP BY article_id) av ON a.id = av.article_id
     WHERE a.id = $1`, [articleId]
  );

  if (!articleRows || articleRows.length === 0) return;

  const a = articleRows[0];
  const ageInHours = (Date.now() - new Date(a.created_at).getTime()) / 3600000;
  const gravity = 1.8;
  const score = (a.view_count * 0.3 + a.likes_today * 2 + a.comments_today * 1.5 + a.views_today * 0.5) / Math.pow(ageInHours + 2, gravity);

  const trend = score > 0 ? 'up' : 'stable';

  const { rows: existing } = await pool.query('SELECT id FROM trending_scores WHERE article_id = $1', [articleId]);
  if (existing.length > 0) {
    await pool.query('UPDATE trending_scores SET score = $1, trend_direction = $2, last_calculated = NOW() WHERE article_id = $3', [score, trend, articleId]);
  } else {
    await pool.query('INSERT INTO trending_scores (article_id, score, trend_direction) VALUES ($1, $2, $3)', [articleId, score, trend]);
  }
};

exports.getTrendingArticles = async (limit = 10) => {
  const { rows } = await pool.query(`
    SELECT a.*, ts.score, ts.trend_direction,
      u.username as author_name, u.avatar_url as author_avatar,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM trending_scores ts
    JOIN articles a ON ts.article_id = a.id
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.status = 'published'
    ORDER BY ts.score DESC
    LIMIT $1
  `, [limit]);
  return rows;
};
