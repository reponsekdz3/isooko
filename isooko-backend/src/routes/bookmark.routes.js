const express = require('express');
const router = express.Router();
const bookmarkController = require('../controllers/bookmark.controller');
const { auth } = require('../middleware/auth.middleware');

router.get('/', auth, bookmarkController.getBookmarks);
router.get('/check/:articleId', auth, bookmarkController.checkBookmarkStatus);
router.post('/', auth, bookmarkController.toggleBookmark);

module.exports = router;