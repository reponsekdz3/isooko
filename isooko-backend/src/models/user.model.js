const pool = require('../config/db.config');

const ALLOWED_ROLES = ['admin', 'editor', 'author', 'reader'];

exports.findByEmail = async (email) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0];
};

exports.findByUsername = async (username) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
  return rows[0];
};

exports.findById = async (id) => {
  const { rows } = await pool.query(
    'SELECT id, username, email, full_name, avatar_url, bio, role, is_active, is_verified, created_at FROM users WHERE id = $1',
    [id]
  );
  return rows[0];
};

exports.create = async (data) => {
  const { username, email, password_hash, full_name, avatar_url, bio } = data;
  const { rows } = await pool.query(
    'INSERT INTO users (username, email, password_hash, full_name, avatar_url, bio) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
    [username, email, password_hash, full_name, avatar_url || null, bio || null]
  );
  return rows[0].id;
};

exports.update = async (id, data) => {
  const updates = [];
  const values = [];
  let idx = 1;

  if (data.full_name !== undefined) { updates.push(`full_name = $${idx++}`); values.push(data.full_name); }
  if (data.avatar_url !== undefined) { updates.push(`avatar_url = $${idx++}`); values.push(data.avatar_url); }
  if (data.bio !== undefined) { updates.push(`bio = $${idx++}`); values.push(data.bio); }
  if (data.password_hash !== undefined) { updates.push(`password_hash = $${idx++}`); values.push(data.password_hash); }

  if (updates.length === 0) return false;

  values.push(id);
  const { rowCount } = await pool.query(
    `UPDATE users SET ${updates.join(', ')} WHERE id = $${idx}`, values
  );
  return rowCount > 0;
};

exports.getAll = async (filters = {}) => {
  const { role, is_active, page = 1, limit = 20 } = filters;
  const offset = (page - 1) * limit;
  const params = [];
  let idx = 1;
  let query = 'SELECT id, username, email, full_name, avatar_url, role, is_active, is_verified, created_at FROM users WHERE 1=1';

  if (role && ALLOWED_ROLES.includes(role)) { query += ` AND role = $${idx++}`; params.push(role); }
  if (is_active !== undefined) { query += ` AND is_active = $${idx++}`; params.push(is_active); }

  query += ` ORDER BY created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
  params.push(parseInt(limit), parseInt(offset));

  const { rows } = await pool.query(query, params);
  return rows;
};

exports.toggleActive = async (id) => {
  const { rowCount } = await pool.query('UPDATE users SET is_active = NOT is_active WHERE id = $1', [id]);
  return rowCount > 0;
};

exports.getStats = async () => {
  const { rows } = await pool.query(`
    SELECT
      COUNT(*) as total,
      COUNT(CASE WHEN role = 'admin' THEN 1 END) as admins,
      COUNT(CASE WHEN role = 'editor' THEN 1 END) as editors,
      COUNT(CASE WHEN role = 'author' THEN 1 END) as authors,
      COUNT(CASE WHEN role = 'reader' THEN 1 END) as readers,
      COUNT(CASE WHEN is_active = TRUE THEN 1 END) as active,
      COUNT(CASE WHEN is_verified = TRUE THEN 1 END) as verified
    FROM users
  `);
  return rows[0];
};
