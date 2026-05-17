const pool = require('../config/db.config');

// Article queries
exports.findAll = async (filters = {}) => {
  const { status = 'published', category, author, tag, limit = 20, offset = 0, sortBy = 'published_at', order = 'DESC' } = filters;

  let query = `
    SELECT a.*,
      u.username as author_name, u.avatar_url as author_avatar,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE 1=1
  `;
  const params = [];

  if (status) { query += ' AND a.status = ?'; params.push(status); }
  if (category) { query += ' AND c.slug = ?'; params.push(category); }
  if (author) { query += ' AND u.username = ?'; params.push(author); }
  if (tag) {
    query += ' AND a.id IN (SELECT at.article_id FROM article_tags at JOIN tags t ON at.tag_id = t.id WHERE t.slug = ?)';
    params.push(tag);
  }

  query += ` ORDER BY a.${sortBy} ${order} LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));

  const [rows] = await pool.query(query, params);
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await pool.query(`
    SELECT a.*,
      u.username as author_name, u.avatar_url as author_avatar, u.bio as author_bio,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.id = ?
  `, [id]);
  return rows[0];
};

exports.findBySlug = async (slug) => {
  const [rows] = await pool.query(`
    SELECT a.*,
      u.username as author_name, u.avatar_url as author_avatar, u.bio as author_bio,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.slug = ?
  `, [slug]);
  return rows[0];
};

exports.create = async (data) => {
  const { title, slug, subtitle, content, excerpt, featured_image, thumbnail, author_id, category_id, status, is_featured, is_breaking, is_pinned } = data;
  const [result] = await pool.query(
    `INSERT INTO articles (title, slug, subtitle, content, excerpt, featured_image, thumbnail, author_id, category_id, status, is_featured, is_breaking, is_pinned, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, slug, subtitle, content, excerpt, featured_image, thumbnail, author_id, category_id, status, is_featured || false, is_breaking || false, is_pinned || false, status === 'published' ? new Date() : null]
  );
  return result.insertId;
};

exports.update = async (id, data) => {
  const { title, slug, subtitle, content, excerpt, featured_image, thumbnail, category_id, status, is_featured, is_breaking, is_pinned } = data;
  const [result] = await pool.query(
    `UPDATE articles SET title = ?, slug = ?, subtitle = ?, content = ?, excerpt = ?, featured_image = ?, thumbnail = ?, category_id = ?, status = ?, is_featured = ?, is_breaking = ?, is_pinned = ?, updated_at = NOW()
     ${status === 'published' ? ', published_at = NOW()' : ''}
     WHERE id = ?`,
    [title, slug, subtitle, content, excerpt, featured_image, thumbnail, category_id, status, is_featured, is_breaking, is_pinned, id]
  );
  return result.affectedRows > 0;
};

exports.delete = async (id) => {
  const [result] = await pool.query('DELETE FROM articles WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

exports.incrementViews = async (id) => {
  await pool.query('UPDATE articles SET view_count = view_count + 1 WHERE id = ?', [id]);
};

exports.getArticleTags = async (articleId) => {
  const [rows] = await pool.query(`
    SELECT t.* FROM tags t
    JOIN article_tags at ON t.id = at.tag_id
    WHERE at.article_id = ?
  `, [articleId]);
  return rows;
};

exports.addTags = async (articleId, tagIds) => {
  for (const tagId of tagIds) {
    try {
      await pool.query('INSERT INTO article_tags (article_id, tag_id) VALUES (?, ?)', [articleId, tagId]);
    } catch (e) {}
  }
};

exports.getRelatedArticles = async (articleId, categoryId, limit = 5) => {
  const [rows] = await pool.query(`
    SELECT a.id, a.title, a.slug, a.thumbnail, a.published_at, a.view_count,
      c.slug as category_slug, c.name as category_name, c.color as category_color
    FROM articles a
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.id != ? AND a.category_id = ? AND a.status = 'published'
    ORDER BY a.published_at DESC LIMIT ?
  `, [articleId, categoryId, limit]);
  return rows;
};

exports.search = async (query) => {
  const [rows] = await pool.query(`
    SELECT a.id, a.title, a.slug, a.excerpt, a.featured_image, a.published_at,
      u.username as author_name, c.name as category_name
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.status = 'published' AND (MATCH(a.title, a.content, a.excerpt) AGAINST(? IN NATURAL LANGUAGE MODE) OR a.title LIKE ?)
    ORDER BY a.published_at DESC LIMIT 20
  `, [query, `%${query}%`]);
  return rows;
};

exports.getStats = async () => {
  const [stats] = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM articles WHERE status = 'published') as total_articles,
      (SELECT COUNT(*) FROM categories WHERE is_active = TRUE) as total_categories,
      (SELECT COUNT(*) FROM users WHERE is_active = TRUE) as total_authors,
      (SELECT SUM(view_count) FROM articles) as total_views,
      (SELECT COUNT(*) FROM articles WHERE is_breaking = TRUE AND status = 'published') as breaking_count
  `);
  return stats[0];
};

exports.getFeatured = async () => {
  const [rows] = await pool.query(`
    SELECT a.*, u.username as author_name, u.avatar_url as author_avatar,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.status = 'published' AND a.is_featured = TRUE
    ORDER BY a.published_at DESC LIMIT 5
  `);
  return rows;
};

exports.getEditorPicks = async () => {
  const [rows] = await pool.query(`
    SELECT a.*, u.username as author_name, u.avatar_url as author_avatar,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.status = 'published' AND a.is_pinned = TRUE
    ORDER BY a.published_at DESC LIMIT 8
  `);
  return rows;
};

exports.getBreakingNews = async () => {
  const [rows] = await pool.query(`
    SELECT a.*, u.username as author_name,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.status = 'published' AND a.is_breaking = TRUE
    ORDER BY a.published_at DESC LIMIT 10
  `);
  return rows;
};

exports.getByCategory = async (slug, page = 1, limit = 12) => {
  const offset = (page - 1) * limit;
  const [rows] = await pool.query(`
    SELECT a.*, u.username as author_name, u.avatar_url as author_avatar
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE c.slug = ? AND a.status = 'published'
    ORDER BY a.published_at DESC LIMIT ? OFFSET ?
  `, [slug, limit, offset]);
  return rows;
};

exports.getByAuthor = async (username, page = 1, limit = 12) => {
  const offset = (page - 1) * limit;
  const [rows] = await pool.query(`
    SELECT a.*, c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE u.username = ? AND a.status = 'published'
    ORDER BY a.published_at DESC LIMIT ? OFFSET ?
  `, [username, limit, offset]);
  return rows;
};

exports.getPopular = async (limit = 10) => {
  const [rows] = await pool.query(`
    SELECT a.*, u.username as author_name,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.status = 'published'
    ORDER BY a.view_count DESC LIMIT ?
  `, [limit]);
  return rows;
};

exports.getLatest = async (limit = 10) => {
  const [rows] = await pool.query(`
    SELECT a.*, u.username as author_name,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.status = 'published'
    ORDER BY a.published_at DESC LIMIT ?
  `, [limit]);
  return rows;
};