const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { auth } = require('../middleware/auth.middleware');
const admin = require('../middleware/admin.middleware');

// Public
router.get('/:id', userController.getUser);

// Protected - admin only for management
router.get('/', auth, admin, userController.getUsers);
router.patch('/:id/toggle-active', auth, admin, userController.toggleActive);

// Protected - own profile
router.get('/me', auth, userController.getCurrentProfile);

module.exports = router;