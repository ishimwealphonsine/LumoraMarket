const protect = (req, res, next) => {
  if (req.session.user) return next();
  req.session.redirectTo = req.originalUrl;
  req.session.toast = 'Please log in to continue.';
  return res.redirect('/login');
};

const adminOnly = (req, res, next) => {
  if (req.session.user && req.session.user.role === 'admin') return next();
  return res.status(403).render('404', {
    title: 'Access denied',
    message: 'You do not have permission to view this page.'
  });
};

module.exports = { protect, adminOnly };
