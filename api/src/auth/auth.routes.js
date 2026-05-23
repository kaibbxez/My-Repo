const router   = require('express').Router();
const passport = require('passport');
require('./google.strategy');   // register strategy

// Bước 1: Angular redirect đến đây → Google login page
router.get('/google',
  passport.authenticate('google', { scope: ['openid', 'email', 'profile'], session: false })
);

// Bước 2: Google callback sau khi user đăng nhập
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/auth/failed' }),
  (req, res) => {
    // Redirect về Angular với JWT trong query param (1 lần duy nhất)
    const { token, email, name, role } = req.user;
    const frontendUrl = process.env.CORS_ORIGIN;
    const redirectUrl = `${frontendUrl}/auth/callback?token=${token}&email=${encodeURIComponent(email)}&name=${encodeURIComponent(name)}&role=${role}`;
    console.log('[auth] Redirecting to:', redirectUrl.slice(0, 100) + '...');
    res.redirect(redirectUrl);
  }
);

router.get('/failed', (req, res) => res.status(401).json({ error: 'Email không trong danh sách CLB' }));
router.get('/me', require('./jwt.middleware').verifyJWT, (req, res) => res.json(req.user));

module.exports = router;
