const admin = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'editor')) {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied - admin/editor role required',
    });
  }
};

module.exports = admin;
