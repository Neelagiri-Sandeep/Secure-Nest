/**
 * Restricts access to a route based on the authenticated user's role.
 * Must be used AFTER the `protect` middleware, since it relies on req.user.
 *
 * Usage: router.get('/admin-only', protect, authorize('Admin'), handler)
 *
 * @param  {...string} allowedRoles - roles permitted to access the route
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please log in first.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' is not permitted to perform this action.`,
      });
    }

    next();
  };
};

module.exports = { authorize };
