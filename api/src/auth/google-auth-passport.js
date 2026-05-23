'use strict';
require('dotenv').config();

const OAuth2 = require('oauth').OAuth2;
const https  = require('https');
const http   = require('http');
const { URL } = require('url');

const PROXY_FCBSDC_BASE   = process.env.PROXY_FCBSDC_BASE;
const PROXY_CLIENT_ID     = process.env.PROXY_CLIENT_ID;
const PROXY_CLIENT_SECRET = process.env.PROXY_CLIENT_SECRET;

const _originalRequest = OAuth2.prototype._request;

OAuth2.prototype._request = function(method, url, headers, post_body, access_token, callback) {
  let targetUrl   = url;
  let originalUrl = url; // Google URL gốc — dùng cho api-url header

  // Build full original Google URL kèm access_token nếu có
  // Gateway sẽ forward đến originalUrl này
  let fullOriginalUrl = originalUrl;
  if (access_token && !fullOriginalUrl.includes('access_token')) {
    const sep = fullOriginalUrl.includes('?') ? '&' : '?';
    fullOriginalUrl = fullOriginalUrl + sep + 'access_token=' + access_token;
  }

  // Rewrite URL nếu là Google domain → proxy
  if (
    url.includes('oauth2.googleapis.com') ||
    url.includes('accounts.google.com')   ||
    url.includes('www.googleapis.com')
  ) {
    targetUrl = url
      .replace('https://oauth2.googleapis.com', PROXY_FCBSDC_BASE)
      .replace('https://accounts.google.com',   PROXY_FCBSDC_BASE)
      .replace('https://www.googleapis.com',    PROXY_FCBSDC_BASE);

    // Thêm access_token vào proxy URL nếu có
    if (access_token && !targetUrl.includes('access_token')) {
      const sep = targetUrl.includes('?') ? '&' : '?';
      targetUrl = targetUrl + sep + 'access_token=' + access_token;
    }
  }

  // Nếu URL đã là proxy URL (userProfileURL đã set sẵn)
  if (url.includes('bidv.net')) {
    // Reverse map sang Google URL gốc cho api-url
    originalUrl     = url.replace(PROXY_FCBSDC_BASE, 'https://www.googleapis.com');
    fullOriginalUrl = originalUrl;
    if (access_token && !fullOriginalUrl.includes('access_token')) {
      const sep = fullOriginalUrl.includes('?') ? '&' : '?';
      fullOriginalUrl = fullOriginalUrl + sep + 'access_token=' + access_token;
    }
    targetUrl = url;
    if (access_token && !targetUrl.includes('access_token')) {
      const sep = targetUrl.includes('?') ? '&' : '?';
      targetUrl = targetUrl + sep + 'access_token=' + access_token;
    }
  }

  console.log('[proxy:oauth2]', method);
  console.log('  original :', url);
  console.log('  target   :', targetUrl);
  console.log('  api-url  :', fullOriginalUrl);

  // Inject proxy headers — api-url = full Google URL kèm access_token
  headers = Object.assign({}, headers, {
    'X-Client-ID':     PROXY_CLIENT_ID,
    'X-Client-Secret': PROXY_CLIENT_SECRET,
    'api-url':         fullOriginalUrl,
  });

  return _originalRequest.call(this, method, targetUrl, headers, post_body, access_token, callback);
};

console.log('[proxy:oauth2] OAuth2._request patched — POST only');
