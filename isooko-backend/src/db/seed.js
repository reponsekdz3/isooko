const pool = require('../config/db.config');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
  try {
    console.log('🌱 Seeding database...');

    // Create admin user
    const adminPass = await bcrypt.hash('admin123', 12);
    try {
      await pool.query(
        'INSERT INTO users (username, email, password_hash, full_name, role, is_verified) VALUES (?, ?, ?, ?, ?, ?)',
        ['admin', 'admin@isooko.com', adminPass, 'Admin User', 'admin', true]
      );
      console.log('✅ Admin user created');
    } catch (e) {
      console.log('ℹ️ Admin user may already exist');
    }

    // Create categories
    const categories = [
      { name: 'World', slug: 'world', icon: '🌍', color: '#1e40af', sort_order: 1 },
      { name: 'Politics', slug: 'politics', icon: '🏛️', color: '#7c3aed', sort_order: 2 },
      { name: 'Technology', slug: 'technology', icon: '💻', color: '#0891b2', sort_order: 3 },
      { name: 'Business', slug: 'business', icon: '💰', color: '#059669', sort_order: 4 },
      { name: 'Science', slug: 'science', icon: '🔬', color: '#dc2626', sort_order: 5 },
      { name: 'Health', slug: 'health', icon: '🏥', color: '#ea580c', sort_order: 6 },
      { name: 'Sports', slug: 'sports', icon: '⚽', color: '#2563eb', sort_order: 7 },
      { name: 'Entertainment', slug: 'entertainment', icon: '🎬', color: '#db2777', sort_order: 8 },
    ];

    for (const cat of categories) {
      try {
        await pool.query(
          'INSERT INTO categories (name, slug, icon, color, sort_order) VALUES (?, ?, ?, ?, ?)',
          [cat.name, cat.slug, cat.icon, cat.color, cat.sort_order]
        );
        console.log(`✅ Category "${cat.name}" created`);
      } catch (e) {
        // Already exists
      }
    }

    // Create sample users/authors
    const authors = [
      { username: 'john_reporter', email: 'john@isooko.com', name: 'John Smith', role: 'author' },
      { username: 'sarah_tech', email: 'sarah@isooko.com', name: 'Sarah Johnson', role: 'author' },
      { username: 'mike_politics', email: 'mike@isooko.com', name: 'Mike Williams', role: 'author' },
      { username: 'emma_science', email: 'emma@isooko.com', name: 'Emma Davis', role: 'author' },
      { username: 'editor_in_chief', email: 'editor@isooko.com', name: 'Editor Chief', role: 'editor' },
    ];

    for (const author of authors) {
      const hashed = await bcrypt.hash('password123', 12);
      try {
        await pool.query(
          'INSERT INTO users (username, email, password_hash, full_name, role, is_active) VALUES (?, ?, ?, ?, ?, ?)',
          [author.username, author.email, hashed, author.name, author.role, true]
        );
        console.log(`✅ Author "${author.name}" created`);
      } catch (e) {
        // Already exists
      }
    }

    // Create sample tags
    const tags = ['breaking', 'exclusive', 'analysis', 'opinion', 'investigation', 'live', 'update', 'feature'];
    for (const tagName of tags) {
      try {
        await pool.query('INSERT INTO tags (name, slug) VALUES (?, ?)', [tagName, tagName]);
      } catch (e) {}
    }

    console.log('\n🎉 Database seeded successfully!');
    console.log('📧 Admin credentials: admin@isooko.com / admin123');
    console.log('📧 Author credentials: john@isooko.com / password123');
  } catch (err) {
    console.error('❌ Seed error:', err.message);
  } finally {
    process.exit(0);
  }
}

seedDatabase();