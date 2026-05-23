'use strict';
// MUST be first import — patches gaxios before googleapis initializes
const { createProxyAuth } = require('./google-auth');
const { google }          = require('googleapis');

const SHEET_ID   = process.env.SHEET_ID;
const authClient = createProxyAuth();

// Cache 30s — Sheets API quota: 100 req/100s
const _cache = new Map();
async function cached(key, fn) {
  const hit = _cache.get(key);
  if (hit && Date.now() - hit.ts < 30_000) return hit.data;
  const data = await fn();
  _cache.set(key, { data, ts: Date.now() });
  return data;
}

async function readSheet(range) {
  const sheets = google.sheets({ version: 'v4', auth: authClient });
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID, range,
  });
  return res.data.values || [];
}

async function appendRow(sheet, values) {
  const sheets = google.sheets({ version: 'v4', auth: authClient });
  await sheets.spreadsheets.values.append({
    spreadsheetId:    SHEET_ID,
    range:            `${sheet}!A1`,
    valueInputOption: 'RAW',
    resource:         { values: [values] },
  });
  _cache.delete(sheet);
}

// Sheet column order: id|name|email|title|phone|position|rating|joined_date|role|status|avatarUrl
//                      0   1     2     3     4     5        6      7           8    9       10
async function getMembers() {
  return cached('members', async () => {
    const rows = await readSheet('members!A2:K');
    return rows.map(r => ({
      id:          r[0]  || '',
      name:        r[1]  || '',
      email:       r[2]  || '',
      title:       r[3]  || '',
      phone:       r[4]  || '',
      position:    r[5]  || '',
      rating:      Number(r[6]) || 70,
      joined_date: r[7]  || '',
      role:        r[8]  || 'member',
      status:      r[9]  || 'active',
      avatarUrl:   r[10] || '',
    }));
  });
}

// Ghi đè toàn bộ sheet (bắt đầu từ A2) — dùng batchUpdate (POST) thay vì update (PUT)
async function overwriteSheet(sheet, rows) {
  const sheets = google.sheets({ version: 'v4', auth: authClient });
  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId: SHEET_ID,
    resource: {
      valueInputOption: 'RAW',
      data: [{ range: `${sheet}!A2`, values: rows }],
    },
  });
  _cache.delete(sheet);
}

// dùng batchUpdate (POST) thay vì update (PUT) — proxy chỉ hỗ trợ POST/GET
async function updateRow(sheet, rowNumber, values) {
  const sheets = google.sheets({ version: 'v4', auth: authClient });
  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId: SHEET_ID,
    resource: {
      valueInputOption: 'RAW',
      data: [{ range: `${sheet}!A${rowNumber}`, values: [values] }],
    },
  });
  _cache.delete(sheet);
}

// Thêm vào module.exports

async function getAllMembers() {
  return cached('members', async () => {
    const rows = await readSheet('members!A2:K');
    return rows
      .filter(r => r[0] && r[9] !== 'deleted')
      .map(r => ({
        id:          r[0]  || '',
        name:        r[1]  || '',
        email:       r[2]  || '',
        title:       r[3]  || '',
        phone:       r[4]  || '',
        position:    r[5]  || '',
        rating:      Number(r[6]) || 70,
        joined_date: r[7]  || '',
        role:        r[8]  || 'member',
        status:      r[9]  || 'active',
        avatarUrl:   r[10] || '',
      }));
  });
}

async function getMemberByEmail(email) {
  const members = await getAllMembers();
  return members.find(m => m.email === email) || null;
}

async function createMember(data) {
  const rows = await readSheet('members!A2:A');
  const id = 'MEM-' + String(rows.length + 1).padStart(3, '0');
  const row = [
    id,
    data.name        || '',
    data.email       || '',
    data.title       || '',
    data.phone       || '',
    data.position    || '',
    data.rating      || 70,
    data.joined_date || new Date().toISOString().slice(0, 10),
    data.role        || 'member',
    data.status      || 'active',
    data.avatarUrl   || '',
  ];
  await appendRow('members', row);
  _cache.delete('members');
  return { id, ...data };
}

async function updateMember(id, data) {
  // Read raw rows (including deleted) to get the true sheet row index
  const rows   = await readSheet('members!A2:K');
  const rawIdx = rows.findIndex(r => r[0] === id);
  if (rawIdx === -1) throw new Error('Không tìm thấy thành viên: ' + id);
  const r = rows[rawIdx];
  const current = {
    id:          r[0]  || '',
    name:        r[1]  || '',
    email:       r[2]  || '',
    title:       r[3]  || '',
    phone:       r[4]  || '',
    position:    r[5]  || '',
    rating:      Number(r[6]) || 70,
    joined_date: r[7]  || '',
    role:        r[8]  || 'member',
    status:      r[9]  || 'active',
    avatarUrl:   r[10] || '',
  };
  const updated = { ...current, ...data };
  await updateRow('members', rawIdx + 2, [
    updated.id,
    updated.name        || '',
    updated.email       || '',
    updated.title       || '',
    updated.phone       || '',
    updated.position    || '',
    updated.rating      || 70,
    updated.joined_date || '',
    updated.role        || 'member',
    updated.status      || 'active',
    updated.avatarUrl   || '',
  ]);
  _cache.delete('members');
  return updated;
}

async function ensureSheets() {
  const sheets = google.sheets({ version: 'v4', auth: authClient });
  const res    = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  const names  = res.data.sheets.map(s => s.properties.title);

  const needed = {
    comments:  ['id','targetType','targetId','content','authorEmail','authorName','pinned','createdAt'],
    audit_log: ['id','timestamp','userEmail','userName','action','targetType','targetId','oldValue','newValue'],
  };

  const toAdd = Object.keys(needed).filter(n => !names.includes(n));
  if (!toAdd.length) return;

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SHEET_ID,
    resource: { requests: toAdd.map(title => ({ addSheet: { properties: { title } } })) },
  });
  for (const name of toAdd) {
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SHEET_ID,
      resource: {
        valueInputOption: 'RAW',
        data: [{ range: `${name}!A1`, values: [needed[name]] }],
      },
    });
    console.log(`✓ Sheet tạo mới: ${name}`);
  }
}

async function getComments(targetType, targetId) {
  const rows = await readSheet('comments!A2:H');
  return rows
    .filter(r => r[1] === targetType && r[2] === targetId)
    .map(r => ({
      id: r[0], targetType: r[1], targetId: r[2],
      content: r[3], authorEmail: r[4], authorName: r[5],
      pinned: r[6] === 'TRUE', createdAt: r[7],
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

async function addComment(data) {
  const id = 'CMT-' + Date.now();
  await appendRow('comments', [
    id, data.targetType, data.targetId,
    data.content, data.authorEmail, data.authorName,
    'FALSE', new Date().toISOString(),
  ]);
  return { id, ...data };
}

async function writeAuditLog(user, action, targetType, targetId, oldVal, newVal) {
  const id = 'AUD-' + Date.now();
  await appendRow('audit_log', [
    id, new Date().toISOString(),
    user.email, user.name,
    action, targetType, targetId,
    JSON.stringify(oldVal), JSON.stringify(newVal),
  ]);
}

module.exports = { SheetsService: { readSheet, appendRow, updateRow, getMembers, getAllMembers, getMemberByEmail, createMember, updateMember, getComments, addComment, writeAuditLog, overwriteSheet, ensureSheets } };
