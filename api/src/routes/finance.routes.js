'use strict';
const router  = require('express').Router();
const { requireAdmin } = require('../auth/jwt.middleware');
const { SheetsService } = require('../services/sheets.service');

// GET /api/finance — lấy toàn bộ giao dịch
router.get('/', async (req, res) => {
  try {
    const rows = await SheetsService.readSheet('finance!A2:G');
    const data = rows.map(r => ({
      id: r[0], date: r[1], type: r[2],
      amount: Number(r[3]), description: r[4],
      paidBy: r[5], matchId: r[6] || null,
    }));
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/finance/summary — tổng thu/chi/số dư
router.get('/summary', async (req, res) => {
  try {
    const rows = await SheetsService.readSheet('finance!A2:G');
    let income = 0, expense = 0;
    rows.forEach(r => {
      const amt = Number(r[3]) || 0;
      if (r[2] === 'income')  income  += amt;
      if (r[2] === 'expense') expense += amt;
    });
    res.json({ income, expense, balance: income - expense });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/finance — thêm giao dịch (admin only)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { date, type, amount, description, paidBy, matchId } = req.body;
    if (!date || !type || !amount)
      return res.status(400).json({ error: 'Thiếu date, type hoặc amount' });
    const id = 'FIN-' + Date.now();
    await SheetsService.appendRow('finance', [
      id, date, type, amount, description || '', paidBy || '', matchId || ''
    ]);
    res.status(201).json({ id, message: 'Đã ghi nhận giao dịch' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;