const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Authority = require('../models/Authority');
const SuperAdmin = require('../models/SuperAdmin');

/**
 * Middleware to verify JWT token and authenticate user
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please provide a valid token.'
      });
    }

    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.'
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Check user type based on token payload
      if (decoded.userId) {
        // Student user
        const user = await User.findById(decoded.userId);
        if (!user) {
          return res.status(401).json({
            success: false,
            message: 'User not found.'
          });
        }
        req.user = user;
        req.userType = 'student';
      } else if (decoded.authorityId) {
        // Authority user
        const authority = await Authority.findById(decoded.authorityId);
        if (!authority) {
          return res.status(401).json({
            success: false,
            message: 'Authority not found.'
          });
        }
        req.user = authority;
        req.userType = 'authority';
      } else if (decoded.adminId) {
        // Super admin
        const admin = await SuperAdmin.findById(decoded.adminId);
        if (!admin) {
          return res.status(401).json({
            success: false,
            message: 'Admin not found.'
          });
        }
        req.user = admin;
        req.userType = 'superadmin';
      } else {
        return res.status(401).json({
          success: false,
          message: 'Invalid token structure.'
        });
      }

      next();
    } catch (tokenError) {
      if (tokenError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired. Please login again.'
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid or corrupted token.'
      });
    }
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication process failed.'
    });
  }
};

/**
 * Middleware to check if user is a student
 */
const requireStudent = (req, res, next) => {
  if (req.userType !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Student privileges required.'
    });
  }
  next();
};

/**
 * Middleware to check if user is an authority
 */
const requireAuthority = (req, res, next) => {
  if (req.userType !== 'authority') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Authority privileges required.'
    });
  }
  next();
};

/**
 * Middleware to check if user is a super admin
 */
const requireSuperAdmin = (req, res, next) => {
  if (req.userType !== 'superadmin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin privileges required.'
    });
  }
  next();
};

module.exports = {
  authenticate,
  requireStudent,
  requireAuthority,
  requireSuperAdmin
};

