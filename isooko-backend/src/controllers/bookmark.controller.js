const bookmarkModel = require('../models/bookmark.model');

exports.getBookmarks = async (req, res) => {
  try {
    const bookmarks = await bookmarkModel.findByUser(req.user.id);
    res.json({ success: true, data: bookmarks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.checkBookmarkStatus = async (req, res) => {
  try {
    const { articleId } = req.params;
    const existing = await bookmarkModel.findByUserAndArticle(req.user.id, articleId);
    res.json({ success: true, data: { bookmarked: !!existing } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleBookmark = async (req, res) => {
  try {
    const { articleId } = req.body;
    const userId = req.user.id;

    const existing = await bookmarkModel.findByUserAndArticle(userId, articleId);
    if (existing) {
      await bookmarkModel.remove(userId, articleId);
      return res.json({ success: true, data: { bookmarked: false }, message: 'Bookmark removed' });
    }

    const id = await bookmarkModel.create(userId, articleId);
    res.status(201).json({ success: true, data: { bookmarked: true, id }, message: 'Article bookmarked' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};