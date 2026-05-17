const pool = require('../config/db.config');

exports.findByArticle = async (articleId) => {
  const [rows] = await pool.query(`
    SELECT c.*, u.username as author_name, u.avatar_url as author_avatar,
      (SELECT COUNT(*) FROM comments WHERE parent_id = c.id) as reply_count
    FROM comments c
    LEFT JOIN users u ON c.user_id = u.id
    WHERE c.article_id = ? AND c.parent_id IS NULL AND c.is_approved = TRUE
    ORDER BY c.created_at DESC
  `, [articleId]);
  return rows;
};

exports.findReplies = async (parentId) => {
  const [rows] = await pool.query(`
    SELECT c.*, u.username as author_name, u.avatar_url as author_avatar
    FROM comments c
    LEFT JOIN users u ON c.user_id = u.id
    WHERE c.parent_id = ? AND c.is_approved = TRUE
    ORDER BY c.created_at ASC
  `, [parentId]);
  return rows;
};

exports.create = async (data) => {
  const { article_id, user_id, parent_id, content } = data;
  const [result] = await pool.query(
    'INSERT INTO comments (article_id, user_id, parent_id, content) VALUES (?, ?, ?, ?)',
    [article_id, user_id, parent_id || null, content]
  );
  return result.insertId;
};

exports.updateLikes = async (id) => {
  await pool.query('UPDATE comments SET likes_count = likes_count + 1 WHERE id = ?', [id]);
};

exports.countByArticle = async (articleId) => {
  const [rows] = await pool.query('SELECT COUNT(*) as count FROM comments WHERE article_id = ?', [articleId]);
  return rows[0].count;
};

exports.delete = async (id) => {
  const [result] = await pool.query('DELETE FROM comments WHERE id = ?', [id]);
  return result.affectedRows > 0;
};