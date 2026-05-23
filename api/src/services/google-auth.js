// Patch trực tiếp vào Gaxios._request để mọi request đều đi qua proxyFetch
try {
  const { Gaxios } = require('gaxios');
  const originalRequest = Gaxios.prototype._request;
  Gaxios.prototype._request = async function(opts) {
    // Chuyển đổi opts thành fetch-compatible
    const url = opts.url && opts.url.href ? opts.url.href : opts.url;
    const method = opts.method || 'GET';
    const headers = opts.headers || {};
    const body = opts.body || opts.data || undefined;
    const fetchOpts = { method, headers };
    if (body) fetchOpts.body = body;
    // Gọi proxyFetch thay cho request gốc
    const res = await proxyFetch(url, fetchOpts);
    // Chuyển đổi response về dạng Gaxios mong đợi
    const text = await res.text();
    let data = text;
    try { data = JSON.parse(text); } catch(e) {}
    return {
      config: opts,
      data,
      status: res.status,
      statusText: res.statusText,
      headers: Object.fromEntries(res.headers.entries()),
      request: null,
    };
  };
  console.log('[proxy] Gaxios.prototype._request patched');
} catch (e) {
  console.warn('[proxy] Could not patch Gaxios.prototype._request:', e.message);
}
"use strict";
require("dotenv").config();
const fs = require("fs");

const REQUIRED_ENV = ["PROXY_FCBSDC_BASE","PROXY_CLIENT_ID","PROXY_CLIENT_SECRET","GOOGLE_SA_KEY_PATH","SHEET_ID"];
const missing = REQUIRED_ENV.filter(k => !process.env[k]);
if (missing.length) throw new Error("[proxy] Missing .env: " + missing.join(", "));

const PROXY_FCBSDC_BASE   = process.env.PROXY_FCBSDC_BASE;
const PROXY_CLIENT_ID     = process.env.PROXY_CLIENT_ID;
const PROXY_CLIENT_SECRET = process.env.PROXY_CLIENT_SECRET;
const GOOGLE_SA_KEY_PATH  = process.env.GOOGLE_SA_KEY_PATH;

const REWRITE_RULES = [
  { match: "https://accounts.google.com",   proxyBase: PROXY_FCBSDC_BASE },
  { match: "https://oauth2.googleapis.com", proxyBase: PROXY_FCBSDC_BASE },
  { match: "https://www.googleapis.com",    proxyBase: PROXY_FCBSDC_BASE },
  { match: "https://sheets.googleapis.com", proxyBase: PROXY_FCBSDC_BASE },
];

function rewriteUrl(urlStr) {
  if (!urlStr) return null;
  for (var i = 0; i < REWRITE_RULES.length; i++) {
    if (urlStr.startsWith(REWRITE_RULES[i].match))
      return REWRITE_RULES[i].proxyBase + urlStr.slice(REWRITE_RULES[i].match.length);
  }
  return null;
}

async function proxyFetch(input, init) {
  console.log("[proxy] proxyFetch CALLED");
  init = init || {};
  const urlStr = typeof input === "string" ? input
    : (input instanceof URL ? input.href : String(input));
  const rewritten = rewriteUrl(urlStr);
  var h = {};
  if (init.headers) {
    h = typeof init.headers.entries === "function"
      ? Object.fromEntries(init.headers.entries())
      : Object.assign({}, init.headers);
  }
  const finalHeaders = Object.assign({}, h, {
    "X-Client-ID":     PROXY_CLIENT_ID,
    "X-Client-Secret": PROXY_CLIENT_SECRET,
    "api-url":         urlStr,
  });
  const target = rewritten || urlStr;
  // Log chi tiết request
  console.log("\n[proxy] REQUEST");
  console.log("  Original URL: ", urlStr);
  console.log("  Proxy URL:    ", target);
  console.log("  Method:       ", (init.method || 'GET'));
  console.log("  Headers:      ", finalHeaders);
  if (init.body) {
    let bodyLog = init.body;
    if (typeof bodyLog !== 'string') {
      try { bodyLog = JSON.stringify(bodyLog); } catch(e) { bodyLog = '[unserializable]'; }
    }
    if (bodyLog.length > 1000) bodyLog = bodyLog.slice(0,1000) + '...';
    console.log("  Payload:      ", bodyLog);
  } else {
    console.log("  Payload:      ", null);
  }
  const nodeFetch = (await import("node-fetch")).default;
  const res = await nodeFetch(target, Object.assign({}, init, { headers: finalHeaders }));
  // Log chi tiết response
  console.log("[proxy] RESPONSE");
  console.log("  Status:  ", res.status);
  const resHeaders = Object.fromEntries(res.headers.entries());
  console.log("  Headers: ", resHeaders);
  let resBody = null;
  try {
    resBody = await res.clone().text();
    if (resBody.length > 1000) resBody = resBody.slice(0,1000) + '...';
  } catch(e) {
    resBody = '[unreadable]';
  }
  console.log("  Body:    ", resBody);
  return res;
}

// Patch Gaxios prototype  covers ALL instances including those created by google-auth-library
// Confirmed from source line 110-111: fetchImpl = config.fetchImplementation || this.defaults.fetchImplementation
// Setting on prototype.defaults ensures every new Gaxios() instance inherits fetchImplementation

const { Gaxios } = require("gaxios");
const _originalDefaults = Gaxios.prototype.defaults || {};
Object.defineProperty(Gaxios.prototype, "defaults", {
  get: function() {
    return this._defaults || (this._defaults = Object.assign({}, _originalDefaults, { fetchImplementation: proxyFetch }));
  },
  set: function(val) {
    this._defaults = Object.assign({}, val, { fetchImplementation: proxyFetch });
  },
  configurable: true,
});


// Patch Gaxios module-level fetchImplementation
try {
  const gaxiosModule = require('gaxios');
  gaxiosModule.fetchImplementation = proxyFetch;
  if (gaxiosModule.default) gaxiosModule.default.fetchImplementation = proxyFetch;
  console.log('[proxy] gaxios module-level fetchImplementation patched');
} catch (e) {
  console.warn('[proxy] Could not patch gaxios module-level:', e.message);
}

// Patch global.fetch (for any fetch usage)
try {
  if (typeof global !== 'undefined') {
    global.fetch = proxyFetch;
    console.log('[proxy] global.fetch patched');
  }
} catch (e) {
  console.warn('[proxy] Could not patch global.fetch:', e.message);
}

console.log("[proxy] Gaxios.prototype.defaults patched");
REWRITE_RULES.forEach(function(r) { console.log("  " + r.match + " -> " + r.proxyBase); });

function createProxyAuth() {
  console.log("[proxy] createProxyAuth CALLED");
  var GoogleAuth = require("google-auth-library").GoogleAuth;
  if (!fs.existsSync(GOOGLE_SA_KEY_PATH)) throw new Error("[proxy] SA key not found: " + GOOGLE_SA_KEY_PATH);
  return new GoogleAuth({ keyFile: GOOGLE_SA_KEY_PATH, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
}

module.exports = { createProxyAuth: createProxyAuth, rewriteUrl: rewriteUrl, proxyFetch: proxyFetch };
