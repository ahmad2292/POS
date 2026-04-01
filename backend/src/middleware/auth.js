const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

const requireSuperAdmin = (req, res, next) => {
  if (req.user.userType !== 'super_admin') {
    return res.status(403).json({ error: 'Admin access denied' });
  }
  next();
};

const requireOrganizationAccess = (req, res, next) => {
  if (req.user.userType === 'super_admin') {
    return next();
  }
  
  if (!req.user.organizationId) {
    return res.status(403).json({ error: 'Organization access required' });
  }
  
  req.organizationId = req.user.organizationId;
  next();
};

module.exports = {
  authenticateToken,
  requireSuperAdmin,
  requireOrganizationAccess
};