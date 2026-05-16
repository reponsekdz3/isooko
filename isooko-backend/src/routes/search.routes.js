const express = require('express');
const router = express.Router();
const articleController = require('../controllers/article.controller');
const { auth } = require('../middleware/auth.middleware');

router.get('/', articleController.searchArticles);

module.exports = router;