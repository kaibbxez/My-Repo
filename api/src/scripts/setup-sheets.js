'use strict';
require('../services/google-auth');
require('dotenv').config();
const { google } = require('googleapis');
const { createProxyAuth } = require('../services/google-auth');

const SHEET_ID = process.env.SHEET_ID;
const auth     = createProxyAuth();

async function setup() {
  const sheets = google.sheets({ version: 'v4', auth });

  // 1. Update members header
  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId: SHEET_ID,
    resource: {
      valueInputOption: 'RAW',
      data: [{ range: 'members!A1:K1', values: [['id','name','email','title','phone','position','rating','joined_date','role','status','avatarUrl']] }],
    },
  });
  console.log('✓ members header updated');

  // 2. Add new sheets
  const newSheets = ['config','comments','audit_log','penalty_rules','lineup_constraints'];
  const existing  = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  const existingNames = existing.data.sheets.map(s => s.properties.title);

  const toAdd = newSheets.filter(n => !existingNames.includes(n));
  if (toAdd.length) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      resource: { requests: toAdd.map(title => ({ addSheet: { properties: { title } } })) },
    });
    console.log('✓ sheets added:', toAdd.join(', '));
  }

  // 3. Set headers for new sheets
  const headers = {
    config:               [['key','value','description']],
    comments:             [['id','targetType','targetId','content','authorEmail','authorName','pinned','createdAt']],
    audit_log:            [['id','timestamp','userEmail','userName','action','targetType','targetId','oldValue','newValue']],
    penalty_rules:        [['rule_id','name','amount','auto_apply','description','active']],
    lineup_constraints:   [['player_a_id','player_b_id','type','note']],
  };

  for (const [sheet, values] of Object.entries(headers)) {
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SHEET_ID,
      resource: {
        valueInputOption: 'RAW',
        data: [{ range: `${sheet}!A1`, values }],
      },
    });
    console.log(`✓ ${sheet} header set`);
  }

  // 4. Seed penalty_rules defaults
  await sheets.spreadsheets.values.append({
    spreadsheetId:    SHEET_ID,
    range:            'penalty_rules!A2',
    valueInputOption: 'RAW',
    resource: { values: [
      ['P001','Quên điểm danh','10000','YES','Không điểm danh trước H-2','TRUE'],
      ['P002','Điểm danh rồi vắng','20000','YES','Đăng ký nhưng không đến','TRUE'],
      ['P003','Đi muộn > 15 phút','15000','NO','Admin xác nhận thủ công','TRUE'],
      ['P004','Vi phạm kỷ luật','0','NO','Admin nhập số tiền cụ thể','TRUE'],
    ]},
  });
  console.log('✓ penalty_rules seeded');

  // 5. Seed config defaults
  await sheets.spreadsheets.values.append({
    spreadsheetId:    SHEET_ID,
    range:            'config!A2',
    valueInputOption: 'RAW',
    resource: { values: [
      ['inactive_threshold_pct','30','Ngưỡng % tham gia để tự gắn nhãn Ít HĐ'],
      ['inactive_lookback_months','2','Số tháng nhìn lại để tính ngưỡng Ít HĐ'],
      ['attendance_deadline_hours','2','Số giờ trước trận chốt điểm danh'],
      ['match_day','Friday','Ngày đá mặc định trong tuần'],
      ['match_time','19:00','Giờ đá mặc định'],
    ]},
  });
  console.log('✓ config seeded');
  console.log('\n✅ Setup complete!');
}

setup().catch(console.error);
