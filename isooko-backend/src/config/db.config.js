const mysql = require('mysql2/promise');
require('dotenv').config();

async function createPool() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true,
  });
  return pool;
}

async function getPool() {
  if (!global._pool) {
    global._pool = await createPool();
  }
  return global._pool;
}

// For initialization, export a function that can connect without specific database
module.exports = {
  getPool,
  createPool,
};