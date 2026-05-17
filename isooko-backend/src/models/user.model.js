const pool = require('../config/db.config');
const bcrypt = require('bcryptjs');

exports.findByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
};

exports.findByUsername = async (username) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
  return rows[0];
};

exports.findById = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, username, email, full_name, avatar_url, bio, role, is_active, is_verified, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0];
};

exports.create = async (data) => {
  const { username, email, password_hash, full_name, avatar_url, bio } = data;
  const [result] = await pool.query(
    'INSERT INTO users (username, email, password_hash, full_name, avatar_url, bio) VALUES (?, ?, ?, ?, ?, ?)',
    [username, email, password_hash, full_name, avatar_url || null, bio || null]
  );
  return result.insertId;
};

exports.update = async (id, data) => {
  const updates = [];
  const values = [];

  if (data.full_name !== undefined) { updates.push('full_name = ?'); values.push(data.full_name); }
  if (data.avatar_url !== undefined) { updates.push('avatar_url = ?'); values.push(data.avatar_url); }
  if (data.bio !== undefined) { updates.push('bio = ?'); values.push(data.bio); }
  if (data.password_hash !== undefined) { updates.push('password_hash = ?'); values.push(data.password_hash); }

  if (updates.length === 0) return false;

  values.push(id);
  const [result] = await pool.query(
    `UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values
  );
  return result.affectedRows > 0;
};

exports.getAll = async (filters = {}) => {
  const { role, is_active, page = 1, limit = 20 } = filters;
  const offset = (page - 1) * limit;
  let query = 'SELECT id, username, email, full_name, avatar_url, role, is_active, is_verified, created_at FROM users WHERE 1=1';
  const params = [];

  if (role) { query += ' AND role = ?'; params.push(role); }
  if (is_active !== undefined) { query += ' AND is_active = ?'; params.push(is_active); }

  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));

  const [rows] = await pool.query(query, params);
  return rows;
};

exports.toggleActive = async (id) => {
  const [result] = await pool.query('UPDATE users SET is_active = NOT is_active WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

exports.getStats = async () => {
  const [rows] = await pool.query(`
    SELECT
      COUNT(*) as total,
      COUNT(CASE WHEN role = 'admin' THEN 1 END) as admins,
      COUNT(CASE WHEN role = 'editor' THEN 1 END) as editors,
      COUNT(CASE WHEN role = 'author' THEN 1 END) as authors,
      COUNT(CASE WHEN role = 'reader' THEN 1 END) as readers,
      COUNT(CASE WHEN is_active = 1 THEN 1 END) as active,
      COUNT(CASE WHEN is_verified = 1 THEN 1 END) as verified
    FROM users
  `);
  return rows[0];
};