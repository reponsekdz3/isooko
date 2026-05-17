const express = require('express');
const router = express.Router();
const articleController = require('../controllers/article.controller');
const { auth } = require('../middleware/auth.middleware');
const admin = require('../middleware/admin.middleware');

// GET /api/v1/news - Homepage feed
router.get('/', articleController.getHomepage);

// GET /api/v1/news/featured - Featured articles
router.get('/featured', articleController.getFeatured);

// GET /api/v1/news/trending - Trending articles
router.get('/trending', articleController.getTrending);

// GET /api/v1/news/search?q=... - Search articles
router.get('/search', articleController.searchArticles);

// GET /api/v1/news/category/:slug - Articles by category (MUST be before /:slug)
router.get('/category/:slug', articleController.getByCategory);

// GET /api/v1/news/author/:username - Articles by author (MUST be before /:slug)
router.get('/author/:username', articleController.getByAuthor);

// GET /api/v1/news/:slug - Single article
router.get('/:slug', articleController.getArticle);

// Protected routes
router.post('/', auth, admin, articleController.createArticle);
router.put('/:id', auth, admin, articleController.updateArticle);
router.delete('/:id', auth, admin, articleController.deleteArticle);

// View tracking
router.post('/:id/view', auth, articleController.addView);

module.exports = router;