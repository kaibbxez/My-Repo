'use strict';
const router = require('express').Router();
const { requireAdmin } = require('../auth/jwt.middleware');
const { SheetsService } = require('../services/sheets.service');

// GET /api/lineup/:matchId — lấy đội hình đã lưu
router.get('/:matchId', async (req, res) => {
  try {
    const rows = await SheetsService.readSheet('matches!A2:I');
    const match = rows.find(r => r[0] === req.params.matchId);
    if (!match) return res.status(404).json({ error: 'Không tìm thấy trận' });
    res.json({
      id: match[0], date: match[1], venue: match[2],
      formation: match[3],
      teamA: match[4] ? match[4].split(',') : [],
      teamB: match[5] ? match[5].split(',') : [],
      scoreA: match[6] || 0, scoreB: match[7] || 0,
      status: match[8] || 'pending',
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/lineup/random — random chia đội từ danh sách điểm danh
router.post('/random', requireAdmin, async (req, res) => {
  try {
    const { matchId, formation } = req.body;
    if (!matchId) return res.status(400).json({ error: 'Thiếu matchId' });

    // Lấy danh sách đã điểm danh
    const [attendance, members] = await Promise.all([
      SheetsService.readSheet('attendance!A2:D'),
      SheetsService.getMembers(),
    ]);

    const joinedIds = attendance
      .filter(r => r[0] === matchId && r[2] === 'join')
      .map(r => r[1]);

    const pool = members.filter(m => joinedIds.includes(m.email));
    if (pool.length < 2)
      return res.status(400).json({ error: 'Cần ít nhất 2 người để chia đội' });

    const { teamA, teamB } = serpentineSplit(pool);

    // Lưu vào sheet matches
    const matchRows = await SheetsService.readSheet('matches!A2:I');
    const matchIdx  = matchRows.findIndex(r => r[0] === matchId);

    const teamAIds = teamA.map(p => p.id).join(',');
    const teamBIds = teamB.map(p => p.id).join(',');

    if (matchIdx === -1) {
      await SheetsService.appendRow('matches', [
        matchId, new Date().toISOString().slice(0,10), '', formation || '4-3-3',
        teamAIds, teamBIds, 0, 0, 'pending'
      ]);
    } else {
      const row = matchRows[matchIdx];
      await SheetsService.updateRow('matches', matchIdx + 2, [
        row[0], row[1], row[2], formation || row[3],
        teamAIds, teamBIds, row[6], row[7], row[8]
      ]);
    }

    res.json({
      matchId, formation: formation || '4-3-3',
      teamA: teamA.map(p => ({ id: p.id, name: p.name, rating: p.rating, position: p.position })),
      teamB: teamB.map(p => ({ id: p.id, name: p.name, rating: p.rating, position: p.position })),
      ratingA: teamA.reduce((s,p) => s + p.rating, 0),
      ratingB: teamB.reduce((s,p) => s + p.rating, 0),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Serpentine draft — sort rating desc, phân đội xen kẽ hình chữ Z
function serpentineSplit(players) {
  const sorted = [...players].sort((a, b) => b.rating - a.rating);
  const teamA  = [], teamB = [];
  sorted.forEach((p, i) => {
    const round = Math.floor(i / 2);
    const pick  = i % 2;
    if (round % 2 === 0) pick === 0 ? teamA.push(p) : teamB.push(p);
    else                 pick === 0 ? teamB.push(p) : teamA.push(p);
  });
  return { teamA, teamB };
}

module.exports = router;