const pool = require('../config/db.config');

const ALLOWED_SORT = ['published_at', 'view_count', 'created_at', 'comment_count'];
const ALLOWED_ORDER = ['ASC', 'DESC'];

exports.findAll = async (filters = {}) => {
  const { status = 'published', category, author, tag, limit = 20, offset = 0, sortBy = 'published_at', order = 'DESC' } = filters;

  const safeSortBy = ALLOWED_SORT.includes(sortBy) ? sortBy : 'published_at';
  const safeOrder = ALLOWED_ORDER.includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';

  const params = [];
  let idx = 1;
  let query = `
    SELECT a.*,
      u.username as author_name, u.avatar_url as author_avatar,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE 1=1
  `;

  if (status) { query += ` AND a.status = $${idx++}`; params.push(status); }
  if (category) { query += ` AND c.slug = $${idx++}`; params.push(category); }
  if (author) { query += ` AND u.username = $${idx++}`; params.push(author); }
  if (tag) {
    query += ` AND a.id IN (SELECT at.article_id FROM article_tags at JOIN tags t ON at.tag_id = t.id WHERE t.slug = $${idx++})`;
    params.push(tag);
  }

  query += ` ORDER BY a.${safeSortBy} ${safeOrder} LIMIT $${idx++} OFFSET $${idx++}`;
  params.push(parseInt(limit), parseInt(offset));

  const { rows } = await pool.query(query, params);
  return rows;
};

exports.findById = async (id) => {
  const { rows } = await pool.query(`
    SELECT a.*,
      u.username as author_name, u.avatar_url as author_avatar, u.bio as author_bio,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.id = $1
  `, [id]);
  return rows[0];
};

exports.findBySlug = async (slug) => {
  const { rows } = await pool.query(`
    SELECT a.*,
      u.username as author_name, u.avatar_url as author_avatar, u.bio as author_bio,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.slug = $1
  `, [slug]);
  return rows[0];
};

exports.create = async (data) => {
  const { title, slug, subtitle, content, excerpt, featured_image, thumbnail, author_id, category_id, status, is_featured, is_breaking, is_pinned } = data;
  const { rows } = await pool.query(
    `INSERT INTO articles (title, slug, subtitle, content, excerpt, featured_image, thumbnail, author_id, category_id, status, is_featured, is_breaking, is_pinned, published_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING id`,
    [title, slug, subtitle, content, excerpt, featured_image, thumbnail, author_id, category_id, status, is_featured || false, is_breaking || false, is_pinned || false, status === 'published' ? new Date() : null]
  );
  return rows[0].id;
};

exports.update = async (id, data) => {
  const { title, slug, subtitle, content, excerpt, featured_image, thumbnail, category_id, status, is_featured, is_breaking, is_pinned } = data;
  const publishedAt = status === 'published' ? ', published_at = NOW()' : '';
  const { rowCount } = await pool.query(
    `UPDATE articles SET title = $1, slug = $2, subtitle = $3, content = $4, excerpt = $5, featured_image = $6, thumbnail = $7, category_id = $8, status = $9, is_featured = $10, is_breaking = $11, is_pinned = $12, updated_at = NOW()${publishedAt}
     WHERE id = $13`,
    [title, slug, subtitle, content, excerpt, featured_image, thumbnail, category_id, status, is_featured, is_breaking, is_pinned, id]
  );
  return rowCount > 0;
};

exports.delete = async (id) => {
  const { rowCount } = await pool.query('DELETE FROM articles WHERE id = $1', [id]);
  return rowCount > 0;
};

exports.incrementViews = async (id) => {
  await pool.query('UPDATE articles SET view_count = view_count + 1 WHERE id = $1', [id]);
};

exports.getArticleTags = async (articleId) => {
  const { rows } = await pool.query(`
    SELECT t.* FROM tags t
    JOIN article_tags at ON t.id = at.tag_id
    WHERE at.article_id = $1
  `, [articleId]);
  return rows;
};

exports.addTags = async (articleId, tagIds) => {
  for (const tagId of tagIds) {
    try {
      await pool.query('INSERT INTO article_tags (article_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [articleId, tagId]);
    } catch (e) {}
  }
};

exports.getRelatedArticles = async (articleId, categoryId, limit = 5) => {
  const { rows } = await pool.query(`
    SELECT a.id, a.title, a.slug, a.thumbnail, a.published_at, a.view_count,
      c.slug as category_slug, c.name as category_name, c.color as category_color
    FROM articles a
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.id != $1 AND a.category_id = $2 AND a.status = 'published'
    ORDER BY a.published_at DESC LIMIT $3
  `, [articleId, categoryId, limit]);
  return rows;
};

exports.search = async (query) => {
  const { rows } = await pool.query(`
    SELECT a.id, a.title, a.slug, a.excerpt, a.featured_image, a.published_at,
      u.username as author_name, c.name as category_name
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.status = 'published' AND (
      to_tsvector('english', a.title || ' ' || COALESCE(a.content, '') || ' ' || COALESCE(a.excerpt, '')) @@ plainto_tsquery('english', $1)
      OR a.title ILIKE $2
    )
    ORDER BY a.published_at DESC LIMIT 20
  `, [query, `%${query}%`]);
  return rows;
};

exports.getStats = async () => {
  const { rows } = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM articles WHERE status = 'published') as total_articles,
      (SELECT COUNT(*) FROM categories WHERE is_active = TRUE) as total_categories,
      (SELECT COUNT(*) FROM users WHERE is_active = TRUE) as total_authors,
      (SELECT COALESCE(SUM(view_count), 0) FROM articles) as total_views,
      (SELECT COUNT(*) FROM articles WHERE is_breaking = TRUE AND status = 'published') as breaking_count
  `);
  return rows[0];
};

exports.getFeatured = async () => {
  const { rows } = await pool.query(`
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
  const { rows } = await pool.query(`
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
  const { rows } = await pool.query(`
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
  const { rows } = await pool.query(`
    SELECT a.*, u.username as author_name, u.avatar_url as author_avatar
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE c.slug = $1 AND a.status = 'published'
    ORDER BY a.published_at DESC LIMIT $2 OFFSET $3
  `, [slug, limit, offset]);
  return rows;
};

exports.getByAuthor = async (username, page = 1, limit = 12) => {
  const offset = (page - 1) * limit;
  const { rows } = await pool.query(`
    SELECT a.*, c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE u.username = $1 AND a.status = 'published'
    ORDER BY a.published_at DESC LIMIT $2 OFFSET $3
  `, [username, limit, offset]);
  return rows;
};

exports.getPopular = async (limit = 10) => {
  const { rows } = await pool.query(`
    SELECT a.*, u.username as author_name,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.status = 'published'
    ORDER BY a.view_count DESC LIMIT $1
  `, [limit]);
  return rows;
};

exports.getLatest = async (limit = 10) => {
  const { rows } = await pool.query(`
    SELECT a.*, u.username as author_name,
      c.name as category_name, c.slug as category_slug, c.color as category_color
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE a.status = 'published'
    ORDER BY a.published_at DESC LIMIT $1
  `, [limit]);
  return rows;
};
