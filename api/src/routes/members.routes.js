'use strict';
const router = require('express').Router();
const { verifyJWT, requireAdmin, requireManager } = require('../auth/jwt.middleware');
const { SheetsService } = require('../services/sheets.service');

router.get('/', verifyJWT, async (req, res) => {
  try {
    const members = await SheetsService.getAllMembers();
    res.json(members);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/me', verifyJWT, async (req, res) => {
  try {
    const m = await SheetsService.getMemberByEmail(req.user.email);
    if (!m) return res.status(404).json({ error: 'Không tìm thấy thành viên' });
    res.json(m);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Thêm thành viên: admin + manager; chỉ admin mới gán được role/title
router.post('/', verifyJWT, requireManager, async (req, res) => {
  try {
    const { name, email, phone, position, avatarUrl, joined_date } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Thiếu họ tên hoặc email' });
    const exists = await SheetsService.getMemberByEmail(email);
    if (exists) return res.status(409).json({ error: 'Email đã tồn tại trong hệ thống' });

    const isAdmin = req.user.role === 'admin';
    const role    = isAdmin ? (req.body.role  || 'member') : 'member';
    const title   = isAdmin ? (req.body.title || '')       : '';

    const member = await SheetsService.createMember(
      { name, email, phone, position, role, title, avatarUrl, joined_date }
    );
    await SheetsService.writeAuditLog(req.user, 'CREATE_MEMBER', 'member', member.id, null, member);
    res.status(201).json(member);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Sửa thành viên: admin + manager; chỉ admin mới gán được role/title/status
router.patch('/:id', verifyJWT, requireManager, async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.user.role !== 'admin') {
      delete data.role;
      delete data.title;
      delete data.status;
    }
    const members = await SheetsService.getAllMembers();
    const old     = members.find(m => m.id === req.params.id);
    if (!old) return res.status(404).json({ error: 'Không tìm thấy thành viên' });
    const updated = await SheetsService.updateMember(req.params.id, data);
    await SheetsService.writeAuditLog(req.user, 'UPDATE_MEMBER', 'member', req.params.id, old, updated);
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Đổi trạng thái: chỉ admin
router.patch('/:id/status', verifyJWT, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active','inactive','banned','deleted'].includes(status))
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    const members = await SheetsService.getAllMembers();
    const old     = members.find(m => m.id === req.params.id);
    if (!old) return res.status(404).json({ error: 'Không tìm thấy thành viên' });
    const updated = await SheetsService.updateMember(req.params.id, { status });
    await SheetsService.writeAuditLog(req.user, 'UPDATE_STATUS', 'member', req.params.id, { status: old.status }, { status });
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id/comments', verifyJWT, async (req, res) => {
  try {
    const comments = await SheetsService.getComments('member', req.params.id);
    res.json(comments);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/:id/comments', verifyJWT, requireManager, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ error: 'Nội dung bình luận không được trống' });
    const comment = await SheetsService.addComment({
      targetType: 'member', targetId: req.params.id,
      content, authorEmail: req.user.email, authorName: req.user.name,
    });
    res.status(201).json(comment);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
