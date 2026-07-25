const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'donrafa_dev_secret';

// FR-01 / NFR-04: protects routes, requires a valid JWT session token
function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No se proporcionó un token de autenticación.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido o expirado.' });
    }
    req.user = decoded; // { user_id, username, role }
    next();
  });
}

// Restricts a route to one or more roles (e.g., only 'admin')
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'No tienes permisos para realizar esta acción.' });
    }
    next();
  };
}

module.exports = { verifyToken, requireRole, JWT_SECRET };
