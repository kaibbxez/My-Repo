'use strict';
const jwt = require('jsonwebtoken');

function signJWT(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h'
  });
}

function verifyJWT(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Chưa đăng nhập' });
  try {
    req.user = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Phiên đăng nhập hết hạn, vui lòng đăng nhập lại' });
  }
}

// Chỉ Administrator mới có toàn quyền
function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin')
    return res.status(403).json({ error: 'Chỉ Quản trị viên (Administrator) mới có quyền thực hiện thao tác này' });
  next();
}

// Administrator và Manager
function requireManager(req, res, next) {
  if (!['admin', 'manager'].includes(req.user?.role))
    return res.status(403).json({ error: 'Bạn không có quyền truy cập chức năng này' });
  next();
}

module.exports = { signJWT, verifyJWT, requireAdmin, requireManager,
  // alias để không cần đổi các route cũ đang dùng requireadmin / requireTreasurer
  requireadmin: requireAdmin,
  requireTreasurer: requireManager,
};
