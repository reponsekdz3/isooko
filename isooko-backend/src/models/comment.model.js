const pool = require('../config/db.config');

exports.findByArticle = async (articleId) => {
  const { rows } = await pool.query(`
    SELECT c.*, u.username as author_name, u.avatar_url as author_avatar,
      (SELECT COUNT(*) FROM comments WHERE parent_id = c.id) as reply_count
    FROM comments c
    LEFT JOIN users u ON c.user_id = u.id
    WHERE c.article_id = $1 AND c.parent_id IS NULL AND c.is_approved = TRUE
    ORDER BY c.created_at DESC
  `, [articleId]);
  return rows;
};

exports.findReplies = async (parentId) => {
  const { rows } = await pool.query(`
    SELECT c.*, u.username as author_name, u.avatar_url as author_avatar
    FROM comments c
    LEFT JOIN users u ON c.user_id = u.id
    WHERE c.parent_id = $1 AND c.is_approved = TRUE
    ORDER BY c.created_at ASC
  `, [parentId]);
  return rows;
};

exports.create = async (data) => {
  const { article_id, user_id, parent_id, content } = data;
  const { rows } = await pool.query(
    'INSERT INTO comments (article_id, user_id, parent_id, content) VALUES ($1, $2, $3, $4) RETURNING id',
    [article_id, user_id, parent_id || null, content]
  );
  return rows[0].id;
};

exports.updateLikes = async (id) => {
  await pool.query('UPDATE comments SET likes_count = likes_count + 1 WHERE id = $1', [id]);
};

exports.countByArticle = async (articleId) => {
  const { rows } = await pool.query('SELECT COUNT(*) as count FROM comments WHERE article_id = $1', [articleId]);
  return rows[0].count;
};

exports.delete = async (id) => {
  const { rowCount } = await pool.query('DELETE FROM comments WHERE id = $1', [id]);
  return rowCount > 0;
};
