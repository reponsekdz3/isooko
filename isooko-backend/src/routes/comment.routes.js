const express = require('express');
const router = express.Router();
const commentController = require('../controllers/comment.controller');
const { auth } = require('../middleware/auth.middleware');

router.get('/article/:articleId', commentController.getComments);
router.post('/', auth, commentController.createComment);
router.post('/:id/like', auth, commentController.likeComment);
router.delete('/:id', auth, commentController.deleteComment);

module.exports = router;