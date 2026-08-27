/**
 * Role Authorization Middleware
 * Restricts endpoint access based on user role(s) ('citizen' or 'admin')
 * Must be executed AFTER the protect (authMiddleware) middleware.
 * 
 * @param  {...string} roles - List of allowed roles
 * @returns {Function} Express middleware function
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    // 1. Verify user object exists on request (set by protect middleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, authentication token required before checking permissions',
      });
    }

    // 2. Check if user's role is included in allowed roles array
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: User role '${req.user.role}' is not authorized to perform this operation. Allowed role(s): ${roles.join(', ')}`,
      });
    }

    // 3. Permission granted, proceed to controller handler
    return next();
  };
};
