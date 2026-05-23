'use strict';
require('dotenv').config();
const fetch = (...args) => import('node-fetch').then(mod => mod.default(...args));

const PROXY_TOKEN_URI = 'https://bidv.net:9303/bidvorg/sandbox/open-banking/fcbsdc/token';

async function testProxy() {
  console.log('[1/3] Connecting to proxy:', PROXY_TOKEN_URI);
  try {
    const res = await fetch(PROXY_TOKEN_URI, {
      method:  'POST',
      headers: {
        'X-Client-ID':     'fc1f9975cd05b4743144c2c64cdc15a6',
        'X-Client-Secret': '3b736817395b1f86672567d086696dab',
        'Content-Type':    'application/x-www-form-urlencoded',
      },
      body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=test',
    });

    console.log('[2/3] HTTP status:', res.status);
    const text = await res.text();
    console.log('      Body:', text.slice(0, 200));

    // 400 invalid_grant = proxy reachable (expected with dummy token)
    // 200               = proxy reachable and token valid
    // 5xx / ETIMEDOUT   = proxy unreachable
    if (res.status < 500) {
      console.log('[3/3] ✓ Proxy reachable — proceed to test-sheets.js');
    } else {
      console.log('[3/3] ✗ Proxy server error — check proxy config with network team');
    }
  } catch (err) {
    console.error('[3/3] ✗ Cannot reach proxy:', err.message);
    console.error('      → Check VPN or ask network team to whitelist this machine');
  }
}

testProxy();
