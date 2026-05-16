const articleModel = require('../models/article.model');
const categoryModel = require('../models/category.model');
const commentModel = require('../models/comment.model');
const bookmarkModel = require('../models/bookmark.model');
const viewModel = require('../models/view.model');
const slugify = require('slugify');

exports.getHomepage = async (req, res) => {
  try {
    const [featured, breaking, trending, popular, latest, categories] = await Promise.all([
      articleModel.getFeatured(),
      articleModel.getBreakingNews(),
      categoryModel.getTrendingArticles(8),
      articleModel.getPopular(8),
      articleModel.getLatest(8),
      categoryModel.getCategories(),
    ]);

    res.json({
      success: true,
      data: { featured, breaking, trending, popular, latest, categories },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getArticle = async (req, res) => {
  try {
    const { slug } = req.params;
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userId = req.user?.id;

    const article = await articleModel.findBySlug(slug);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    // Track view (only once per day)
    const hasViewed = await viewModel.hasViewed(userId, article.id, req.sessionId);
    if (!hasViewed) {
      await viewModel.create(userId, article.id, ipAddress);
      await articleModel.incrementViews(article.id);
    }

    const [tags, comments, related] = await Promise.all([
      articleModel.getArticleTags(article.id),
      commentModel.findByArticle(article.id),
      articleModel.getRelatedArticles(article.id, article.category_id, 5),
    ]);

    let userBookmark = false;
    let userLike = false;
    if (userId) {
      const bm = await bookmarkModel.findByUserAndArticle(userId, article.id);
      if (bm) userBookmark = true;
    }

    res.json({
      success: true,
      data: {
        article,
        tags,
        comments,
        related,
        userBookmark,
        userLike,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getArticles = async (req, res) => {
  try {
    const { category, author, tag, page = 1, limit = 12 } = req.query;
    const filters = { category, author, tag, page: parseInt(page), limit: parseInt(limit) };
    const articles = await articleModel.findAll(filters);
    const total = (await articleModel.findAll({ ...filters, limit: 9999, offset: 0 })).length;

    res.json({
      success: true,
      data: {
        articles,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasMore: page * limit < total,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.searchArticles = async (req, res) => {
  try {
    const { q, page = 1, limit = 12 } = req.query;
    if (!q || q.length < 2) {
      return res.status(400).json({ success: false, message: 'Search query must be at least 2 characters' });
    }

    const results = await articleModel.search(q);
    const total = Math.min(results.length, 100);
    const start = (parseInt(page) - 1) * parseInt(limit);
    const paginated = results.slice(start, start + parseInt(limit));

    res.json({
      success: true,
      data: {
        results: paginated,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / limit),
        },
        query: q,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getByCategory = async (req, res) => {
  try {
    const { slug } = req.params;
    const { page = 1, limit = 12 } = req.query;
    const category = await categoryModel.getCategoryBySlug(slug);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    const articles = await articleModel.getByCategory(slug, parseInt(page), parseInt(limit));
    res.json({ success: true, data: { articles, category, page: parseInt(page) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getByAuthor = async (req, res) => {
  try {
    const { username } = req.params;
    const { page = 1, limit = 12 } = req.query;
    const articles = await articleModel.getByAuthor(username, parseInt(page), parseInt(limit));
    res.json({ success: true, data: { articles, page: parseInt(page), username } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getFeatured = async (req, res) => {
  try {
    const articles = await articleModel.getFeatured();
    res.json({ success: true, data: articles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getTrending = async (req, res) => {
  try {
    const articles = await categoryModel.getTrendingArticles(parseInt(req.query.limit) || 10);
    res.json({ success: true, data: articles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addView = async (req, res) => {
  try {
    const { id } = req.params;
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userId = req.user?.id;

    const hasViewed = await viewModel.hasViewed(userId, id, req.sessionId);
    if (!hasViewed) {
      await viewModel.create(userId, id, ipAddress);
      await articleModel.incrementViews(id);
    }

    res.json({ success: true, message: 'View tracked' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createArticle = async (req, res) => {
  try {
    const { title, subtitle, content, excerpt, featured_image, thumbnail, category_id, status, is_featured, is_breaking, is_pinned, tags } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const slug = slugify(title, { lower: true, strict: true }) + '-' + Date.now();
    const articleId = await articleModel.create({
      title, slug, subtitle, content, excerpt, featured_image, thumbnail,
      author_id: req.user.id, category_id, status: status || 'draft',
      is_featured: is_featured || false, is_breaking: is_breaking || false, is_pinned: is_pinned || false,
    });

    if (tags && tags.length > 0) {
      const tagObjects = await Promise.all(tags.map(t => categoryModel.getOrCreateTag(t)));
      await articleModel.addTags(articleId, tagObjects.map(t => t.id));
    }

    res.status(201).json({ success: true, data: { id: articleId, slug }, message: 'Article created' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateArticle = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await articleModel.update(id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    res.json({ success: true, message: 'Article updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteArticle = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await articleModel.delete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    res.json({ success: true, message: 'Article deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};