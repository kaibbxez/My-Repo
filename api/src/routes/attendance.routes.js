'use strict';
const router  = require('express').Router();
const { requireAdmin } = require('../auth/jwt.middleware');
const { SheetsService } = require('../services/sheets.service');

// GET /api/attendance/:matchId — danh sách điểm danh theo trận
router.get('/:matchId', async (req, res) => {
  try {
    const rows = await SheetsService.readSheet('attendance!A2:D');
    const data = rows
      .filter(r => r[0] === req.params.matchId)
      .map(r => ({ matchId: r[0], playerId: r[1], status: r[2], timestamp: r[3] }));
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/attendance — thành viên tự điểm danh
router.post('/', async (req, res) => {
  try {
    const { matchId, status } = req.body;
    const playerId = req.user.email;
    if (!matchId || !status)
      return res.status(400).json({ error: 'Thiếu matchId hoặc status' });
    if (!['join', 'absent'].includes(status))
      return res.status(400).json({ error: 'status phải là join hoặc absent' });

    // Kiểm tra đã điểm danh chưa
    const rows = await SheetsService.readSheet('attendance!A2:D');
    const existed = rows.find(r => r[0] === matchId && r[1] === playerId);
    if (existed)
      return res.status(409).json({ error: 'Đã điểm danh trận này rồi' });

    await SheetsService.appendRow('attendance', [
      matchId, playerId, status, new Date().toISOString()
    ]);
    res.status(201).json({ message: 'Điểm danh thành công', status });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH /api/attendance — admin cập nhật trạng thái
router.patch('/', requireAdmin, async (req, res) => {
  try {
    const { matchId, playerId, status } = req.body;
    // Đọc toàn bộ, tìm row cần update, ghi lại
    const rows = await SheetsService.readSheet('attendance!A2:D');
    const idx  = rows.findIndex(r => r[0] === matchId && r[1] === playerId);
    if (idx === -1)
      return res.status(404).json({ error: 'Không tìm thấy record' });
    await SheetsService.updateRow('attendance', idx + 2, [
      matchId, playerId, status, new Date().toISOString()
    ]);
    res.json({ message: 'Đã cập nhật' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;