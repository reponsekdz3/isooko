const commentModel = require('../models/comment.model');

exports.getComments = async (req, res) => {
  try {
    const { articleId } = req.params;
    const comments = await commentModel.findByArticle(articleId);
    res.json({ success: true, data: comments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createComment = async (req, res) => {
  try {
    const { articleId, content, parentId } = req.body;
    const userId = req.user.id;

    if (!content || content.trim().length < 1) {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    const id = await commentModel.create({
      article_id: articleId,
      user_id: userId,
      parent_id: parentId || null,
      content: content.trim(),
    });

    res.status(201).json({ success: true, data: { id }, message: 'Comment posted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.likeComment = async (req, res) => {
  try {
    const { id } = req.params;
    await commentModel.updateLikes(id);
    res.json({ success: true, message: 'Comment liked' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await commentModel.delete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }
    res.json({ success: true, message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};