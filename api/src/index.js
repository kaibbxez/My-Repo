require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const rateLimit  = require('express-rate-limit');
const passport   = require('passport');

const authRouter    = require('./auth/auth.routes');
const financeRouter = require('./routes/finance.routes');
const statsRouter   = require('./routes/stats.routes');
const lineupRouter  = require('./routes/lineup.routes');
const attendRouter  = require('./routes/attendance.routes');
const membersRouter = require("./routes/members.routes");
const matchesRouter = require('./routes/matches.routes');
const { verifyJWT } = require('./auth/jwt.middleware');
const { SheetsService } = require('./services/sheets.service');

const app = express();

// ── Middleware ───────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(express.json());
app.use(passport.initialize());

// Rate limit: 100 req / 100s — khớp với Sheets API quota
app.use(rateLimit({ windowMs: 100 * 1000, max: 100 }));

// ── Routes ───────────────────────────────────────────────
app.use('/auth',       authRouter);           // public
app.use('/api/finance',   verifyJWT, financeRouter);
app.use('/api/stats',     verifyJWT, statsRouter);
app.use('/api/lineup',    verifyJWT, lineupRouter);
app.use('/api/attendance',verifyJWT, attendRouter);
app.use('/api/members', membersRouter);
app.use('/api/matches',    verifyJWT, matchesRouter);

// ── Health check ─────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API running on :${PORT}`);
  SheetsService.ensureSheets().catch(e => console.error('ensureSheets error:', e.message));
});
