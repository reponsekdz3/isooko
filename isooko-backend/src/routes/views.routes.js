const express = require('express');
const router = express.Router();
const viewModel = require('../models/view.model');

router.post('/', async (req, res) => {
  const articleId = req.body.article_id || req.body.articleId;
  if (!articleId) {
    return res.status(400).json({ success: false, message: 'article_id is required' });
  }
  try {
    await viewModel.create(null, articleId, req.ip);
  } catch (_) {}
  res.json({ success: true, message: 'View tracked' });
});

router.get('/article/:articleId', async (req, res) => {
  try {
    const { articleId } = req.params;
    const count = await viewModel.getArticleViews(articleId);
    res.json({ success: true, data: { count } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;