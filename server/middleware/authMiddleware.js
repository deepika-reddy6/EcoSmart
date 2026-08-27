import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Authentication Middleware: Protects private endpoints by verifying JWT token
 * Expects header format: Authorization: Bearer <token>
 */
export const protect = async (req, res, next) => {
  let token;

  // Check if authorization header is present and starts with 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // 1. Extract token from header string ("Bearer <token>")
      token = req.headers.authorization.split(' ')[1];

      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'Not authorized, token string missing',
        });
      }

      // 2. Verify token signature against JWT_SECRET
      const secret = process.env.JWT_SECRET || 'ecosmart_jwt_dev_secret_key_change_in_production_2026';
      const decoded = jwt.verify(token, secret);

      // 3. Attach authenticated user payload to request object (excluding password)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Not authorized, user associated with token no longer exists',
        });
      }

      // 4. Proceed to the next middleware or controller handler
      return next();
    } catch (error) {
      console.error(`[Auth Middleware Error]: ${error.message}`);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token verification failed or expired',
      });
    }
  }

  // If no token header was provided
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, missing Authorization Bearer token header',
    });
  }
};
