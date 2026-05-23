'use strict';
const router = require('express').Router();
const { requireAdmin } = require('../auth/jwt.middleware');
const { SheetsService } = require('../services/sheets.service');

// GET /api/stats/leaderboard — bảng xếp hạng
router.get('/leaderboard', async (req, res) => {
  try {
    const [members, stats] = await Promise.all([
      SheetsService.getMembers(),
      SheetsService.readSheet('stats!A2:F'),
    ]);

    const totals = {};
    stats.forEach(r => {
      const pid = r[1];
      if (!totals[pid]) totals[pid] = { goals:0, assists:0, yellow:0, red:0 };
      totals[pid].goals   += Number(r[2]) || 0;
      totals[pid].assists += Number(r[3]) || 0;
      totals[pid].yellow  += Number(r[4]) || 0;
      totals[pid].red     += Number(r[5]) || 0;
    });

    const board = members.map(m => ({
      id:      m.id,
      name:    m.name,
      rating:  m.rating,
      ...( totals[m.id] || { goals:0, assists:0, yellow:0, red:0 }),
    })).sort((a, b) => b.goals - a.goals);

    res.json(board);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/stats/me — thống kê cá nhân
router.get('/me', async (req, res) => {
  try {
    const rows = await SheetsService.readSheet('stats!A2:F');
    const members = await SheetsService.getMembers();
    const me = members.find(m => m.email === req.user.email);
    if (!me) return res.status(404).json({ error: 'Không tìm thấy thành viên' });

    const myStats = rows.filter(r => r[1] === me.id);
    const total   = { goals:0, assists:0, yellow:0, red:0, matches: myStats.length };
    myStats.forEach(r => {
      total.goals   += Number(r[2]) || 0;
      total.assists += Number(r[3]) || 0;
      total.yellow  += Number(r[4]) || 0;
      total.red     += Number(r[5]) || 0;
    });
    res.json({ player: me, stats: total });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/stats — admin nhập kết quả sau trận
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { matchId, playerId, goals, assists, yellowCards, redCards } = req.body;
    if (!matchId || !playerId)
      return res.status(400).json({ error: 'Thiếu matchId hoặc playerId' });
    await SheetsService.appendRow('stats', [
      matchId, playerId,
      goals || 0, assists || 0, yellowCards || 0, redCards || 0,
    ]);

    // Cập nhật rating thành viên sau khi nhập stats
    await updateMemberRating(playerId, goals, assists, yellowCards, redCards);
    res.status(201).json({ message: 'Đã ghi nhận thống kê' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Tính lại rating: +goals*3, +assists*2, -yellow*1, -red*3
async function updateMemberRating(playerId, goals=0, assists=0, yellow=0, red=0) {
  const members = await SheetsService.getMembers();
  const idx     = members.findIndex(m => m.id === playerId);
  if (idx === -1) return;
  const m      = members[idx];
  const delta  = (goals*3) + (assists*2) - (yellow*1) - (red*3);
  const newRating = Math.min(99, Math.max(50, m.rating + delta));
  await SheetsService.updateRow('members', idx + 2, [
    m.id, m.name, m.email, m.phone, m.position, newRating, m.joinedDate
  ]);
}

module.exports = router;