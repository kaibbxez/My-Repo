'use strict';
// First line: activate proxy patch
require('./src/services/google-auth');

const { SheetsService } = require('./src/services/sheets.service');

(async () => {
  console.log('\n=== Sheets Connection Test ===');
  const members = await SheetsService.getMembers();
  console.log('✓ Sheets OK — số thành viên:', members.length);
})().catch(err => {
  console.error('✗ Lỗi:', err.message);

  // Diagnosis hints
  if (err.message.includes('ETIMEDOUT')) {
    console.error('\nDiagnosis: gaxios patch may not be active.');
    console.error('Check: does "[proxy] gaxios.instance patched" appear above?');
    console.error('If not: google-auth.js is not the first require.');
  }
  if (err.message.includes('invalid_grant')) {
    console.error('\nDiagnosis: proxy reachable but SA key rejected.');
    console.error('Fix: re-download sa-key.json from GCP Console.');
  }
  if (err.message.includes('does not have permission')) {
    console.error('\nDiagnosis: SA email not added to Spreadsheet.');
    console.error('Fix: Share Google Sheet → Editor → paste SA email.');
  }
});
