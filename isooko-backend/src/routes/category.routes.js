const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { auth } = require('../middleware/auth.middleware');
const admin = require('../middleware/admin.middleware');

// Public routes
router.get('/', categoryController.getCategories);
router.get('/:slug', categoryController.getCategory);
router.get('/:slug/trending', categoryController.getTrending);
router.get('/tags', categoryController.getTags);

// Protected admin routes
router.post('/', auth, admin, categoryController.createCategory);
router.put('/:id', auth, admin, categoryController.updateCategory);
router.delete('/:id', auth, admin, categoryController.deleteCategory);

module.exports = router;