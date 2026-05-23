'use strict';
const router  = require('express').Router();
const { requireAdmin } = require('../auth/jwt.middleware');
const { SheetsService } = require('../services/sheets.service');

// GET /api/matches — lấy tất cả trận
router.get('/', async (req, res) => {
  try {
    const rows = await SheetsService.readSheet('matches!A2:I');
    const data = rows.map(r => ({
      id:        r[0], date:      r[1],
      venue:     r[2], formation: r[3],
      teamA:     r[4] ? r[4].split(',') : [],
      teamB:     r[5] ? r[5].split(',') : [],
      scoreA:    r[6] || 0, scoreB: r[7] || 0,
      status:    r[8] || 'pending',
    }));
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/matches — tạo trận mới (admin)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { date, venue, formation } = req.body;
    const id = 'MATCH-' + Date.now();
    await SheetsService.appendRow('matches', [
      id, date || new Date().toISOString().slice(0,10),
      venue || '', formation || '2-3-1',
      '', '', 0, 0, 'pending'
    ]);
    res.status(201).json({ id, message: 'Đã tạo trận đấu' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
