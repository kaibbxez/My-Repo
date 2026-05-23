'use strict';
require('./google-auth-passport');
const passport      = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { signJWT }   = require('./jwt.middleware');
const { SheetsService } = require('../services/sheets.service');


passport.use(new GoogleStrategy({
  clientID:       process.env.GOOGLE_CLIENT_ID,
  clientSecret:   process.env.GOOGLE_CLIENT_SECRET,
  callbackURL:    process.env.GOOGLE_CALLBACK_URL,
  // Bỏ userProfileURL — tự fetch trong callback để kiểm soát headers
}, async (accessToken, _refreshToken, profile, done) => {
  try {
    // Nếu profile chưa có email — fetch thủ công với Authorization header đúng
    if (!profile?.emails?.[0]?.value) {
      const res  = await fetch(
        `${process.env.PROXY_FCBSDC_BASE}/oauth2/v2/userinfo`,
        {
          headers: {
            'Authorization':   `Bearer ${accessToken}`,
            'X-Client-ID':     process.env.PROXY_CLIENT_ID,
            'X-Client-Secret': process.env.PROXY_CLIENT_SECRET,
            'api-url':         'https://www.googleapis.com/oauth2/v2/userinfo',
          }
        }
      );
      const data = await res.json();
      console.log('[proxy] userinfo response:', JSON.stringify(data));
      if (data.email) {
        profile = {
          displayName: data.name,
          emails: [{ value: data.email }],
        };
      }
    }

    const email = profile.emails?.[0]?.value;
    if (!email) return done(null, false);

    const members = await SheetsService.getMembers();
    const member  = members.find(m => m.email === email);
    if (!member)
      return done(null, false, { message: 'Email không có trong danh sách CLB' });

    const role = member.role || 'member';
    const token = signJWT({
      email,
      name:     profile.displayName,
      role,
      memberId: member.id,
    });
    return done(null, { token, email, name: profile.displayName, role });
  } catch (err) {
    return done(err);
  }
}));
