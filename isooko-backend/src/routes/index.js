const articleController = require('../controllers/article.controller');
const categoryController = require('../controllers/category.controller');
const searchController = require('../controllers/article.controller');
const commentController = require('../controllers/comment.controller');
const bookmarkController = require('../controllers/bookmark.controller');
const userController = require('../controllers/user.controller');
const authController = require('../controllers/auth.controller');
const { auth } = require('../middleware/auth.middleware');
const admin = require('../middleware/admin.middleware');

module.exports = (app) => {
  // Auth routes
  app.post('/auth/register', authController.register);
  app.post('/auth/login', authController.login);
  app.get('/auth/me', auth, authController.getCurrentUser);

  // Public news routes
  app.get('/', articleController.getHomepage);
  app.get('/articles', articleController.getArticles);
  app.get('/articles/:slug', articleController.getArticle);
  app.get('/articles/category/:slug', articleController.getCategory);
  app.get('/articles/author/:username', articleController.getAuthor);
  app.get('/articles/featured', articleController.getFeatured);
  app.get('/articles/trending', articleController.getTrending);

  // Category routes
  app.get('/categories', categoryController.getCategories);
  app.get('/categories/:slug', categoryController.getCategory);
  app.get('/categories/:slug/articles', articleController.getByCategory);
  app.get('/categories/:slug/trending', categoryController.getTrending);
  app.get('/tags', categoryController.getTags);

  // Search routes
  app.get('/search', searchController.searchArticles);

  // Comment routes - protected write operations
  app.get('/comments/:articleId', commentController.getComments);
  app.post('/comments', auth, commentController.createComment);
  app.post('/comments/:id/like', auth, commentController.likeComment);
  app.delete('/comments/:id', auth, commentController.deleteComment);

  // Bookmark routes - protected write operations
  app.get('/bookmarks', auth, bookmarkController.getBookmarks);
  app.post('/bookmarks', auth, bookmarkController.toggleBookmark);

  // Dashboard routes - admin/editor only
  app.get('/admin/articles', auth, admin, articleController.getArticles);
  app.post('/admin/articles', auth, admin, articleController.createArticle);
  app.put('/admin/articles/:id', auth, admin, articleController.updateArticle);
  app.delete('/admin/articles/:id', auth, admin, articleController.deleteArticle);

  // Admin category routes
  app.post('/admin/categories', auth, admin, categoryController.createCategory);
  app.put('/admin/categories/:id', auth, admin, categoryController.updateCategory);
  app.delete('/admin/categories/:id', auth, admin, categoryController.deleteCategory);

  // User management routes
  app.get('/users', auth, admin, userController.getUsers);
  app.get('/users/:id', auth, admin, userController.getUser);
  app.patch('/users/:id/toggle-active', auth, admin, userController.toggleActive);
  app.get('/profile', auth, userController.getCurrentProfile);
};