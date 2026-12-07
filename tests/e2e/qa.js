const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs');
const URL0 = 'http://localhost:8765/index.html';
const OUT = '/home/claude/e2e/out/';
const R = {}; const log = (k, ...a) => { (R[k] = R[k] || []).push(a.join(' ')); console.log('[' + k + ']', ...a); };
const errs = [];
let browser;
async function ctx(opts = {}) {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, ...opts });
  const p = await c.newPage();
  p.dialogs = []; p.promptAnswer = '';
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  p.on('dialog', d => { p.dialogs.push(d.type() + ':' + d.message()); if (d.type() === 'prompt') d.accept(p.promptAnswer); else d.accept(); });
  await p.goto(URL0); await p.waitForTimeout(700);
  return { c, p };
}
const W = (p, ms = 300) => p.waitForTimeout(ms);
const nav = async (p, h) => { await p.evaluate(h => location.hash = h, h); await W(p, 350); };
const txt = async (p, s = '#app') => (await p.textContent(s)).replace(/\s+/g, ' ');
const fill = (p, path, v) => p.fill(`[data-p="${path}"]`, String(v));
const sel = (p, path, v) => p.selectOption(`[data-p="${path}"]`, String(v));
const state = p => p.evaluate(() => JSON.parse(JSON.stringify(KSApp.state)));
const asUser = async (p, id) => { await p.selectOption('#usel', id); await W(p, 400); };

async function nt1_3(){
  const { c, p } = await ctx();
  await nav(p, '#/pqr/new');
  await fill(p, 'pqrNo', 'PQR-QA-01');
  await p.click('#saveC'); await W(p);
  const m = await txt(p, '#frmmsg');
  log('NT3', 'complete-save with missing →', /Chưa lưu được/.test(m) ? 'BLOCKED' : 'NOT BLOCKED', m.slice(0, 120));
  await p.click('#saveD'); await W(p, 500);
  const h = await p.evaluate(() => location.hash);
  const sub = await p.$('[data-wf="submit"]');
  log('NT3', 'draft saved hash', h, 'submit disabled=', sub ? await sub.isDisabled() : 'no button');
  let st = await state(p); let d = st.pqrs.find(x => x.pqrNo === 'PQR-QA-01');
  log('NT3', 'status', d && d.status, 'complete', d && d.complete);
  // force-click submit to check
  if (sub) { await sub.click({ force: true }).catch(()=>{}); await W(p); st = await state(p); log('NT3', 'after force click status', st.pqrs.find(x => x.pqrNo === 'PQR-QA-01').status); }
  // edit to complete
  await p.click('[data-wf="edit"]'); await W(p);
  await sel(p, 'bm1.pno', '1'); await fill(p, 'bm1.spec', 'SA-36'); await sel(p, 'bm2.pno', '1');
  await fill(p, 'T', '10'); await fill(p, 'preheat', '15'); await sel(p, 'pwht', 'NONE');
  await sel(p, 'processes.0.code', 'GMAW'); await fill(p, 'processes.0.t', '10'); await sel(p, 'processes.0.fno', '6'); await sel(p, 'processes.0.ano', '1');
  await p.click('#saveC'); await W(p);
  let m2 = await txt(p, '#app'); log('NT3', 'GMAW without gas complete-save:', /khí bảo vệ/.test(m2) && /Chưa lưu/.test(m2) ? 'blocked for gas' : 'saved?');
  await fill(p, 'processes.0.gas', 'Ar+18%CO2'); await p.click('#saveC'); await W(p, 500);
  st = await state(p); d = st.pqrs.find(x => x.pqrNo === 'PQR-QA-01');
  log('NT1', 'saved complete', d.complete, 'status', d.status, 'hist', d.history.length, 'T', d.T, typeof d.T);
  const sub2 = await p.$('[data-wf="submit"]'); log('NT1', 'submit enabled', sub2 && !(await sub2.isDisabled()));
  const pv = await txt(p); log('NT11', 'history box present', /Lịch sử phiên bản \(\d+\)/.test(pv), pv.match(/Lịch sử phiên bản \(\d+\)/)?.[0]);
  await p.click('details.box summary'); const ht = await txt(p, 'details.box'); log('NT11', 'history content', ht.slice(0, 300));
  // filters
  await nav(p, '#/pqr');
  const inList = async () => (await txt(p, '#app')).includes('PQR-QA-01');
  const count = async () => (await txt(p)).match(/(\d+)\/(\d+) PQR/)?.[0];
  const tests = [['proc', 'GMAW', true], ['proc', 'SMAW', false], ['pno', '1', true], ['pno', '8', false], ['fno', '6', true], ['fno', '4', false]];
  for (const [k, v, exp] of tests) { await p.click('#qclear'); await W(p); await p.selectOption(`[data-q="${k}"]`, v); await W(p); const r = await inList(); log('NT1', `filter ${k}=${v} found=${r} expected=${exp} ${await count()}`, r === exp ? 'OK' : 'FAIL'); }
  for (const [v, exp] of [['18', true], ['20', true], ['21', false], ['4', false], ['5', true]]) { await p.click('#qclear'); await W(p); await p.fill('[data-q="thk"]', v); await W(p); const r = await inList(); log('NT1', `thk=${v} found=${r} expected=${exp} ${await count()}`, r === exp ? 'OK' : 'FAIL'); }
  await p.click('#qclear'); await W(p); await p.fill('[data-q="text"]', 'QA-01'); await W(p); log('NT1', 'text search', await inList());
  // typing a second char keeps focus?
  await p.click('#qclear'); await W(p); await p.click('[data-q="thk"]'); await p.keyboard.type('15'); await W(p); log('NT1', 'typed thk value', await p.inputValue('[data-q="thk"]'));
  await c.close();
}

async function nt2(){
  const { c, p } = await ctx();
  const cols = await p.evaluate(() => KSIO.PQR_COLS);
  const row = (no, extra = {}) => { const o = { pqrNo: no, rev: 0, std: 'ASME IX', date: '2026-06-01', bm1_spec: 'SA-516', bm1_pno: '1', bm1_gno: '2', bm2_spec: 'SA-516', bm2_pno: '1', bm2_gno: '2', T: 12, position: '1G', preheat: 10, interpass: 250, pwht: 'NONE', impact: 'không', p1_code: 'SMAW', p1_t: 12, p1_fno: '4', p1_ano: '1', p1_aws: 'E7018', tests: 'ok', ...extra }; return cols.map(k => o[k] === undefined ? '' : o[k]).join(','); };
  const lines = [cols.join(','), row('CSV-1'), row('CSV-2'), row('CSV-3', { T: 'abc' }), row('CSV-4'), row('CSV-5'), row('CSV-6')];
  fs.writeFileSync(OUT + 'pqr5.csv', lines.join('\r\n'));
  await nav(p, '#/pqr/import'); await p.setInputFiles('#csv', OUT + 'pqr5.csv'); await W(p, 800);
  let t = await txt(p, '#impres'); log('NT2', 'plain:', t.slice(0, 200), /Đã nhập 5/.test(t) && /Dòng 4:/.test(t) ? 'OK' : 'FAIL (expected 5 imported, error at Dòng 4)');
  // template download
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#tpl')]); await dl.saveAs(OUT + 'tpl.csv'); log('NT2', 'template bytes', fs.statSync(OUT + 'tpl.csv').size);
  // multiline cell before bad row (Excel alt-enter)
  const l2 = [cols.join(','), row('ML-1', { tests: '"Kéo: đạt\nUốn: đạt"' }), row('ML-2', { T: 'xyz' })];
  fs.writeFileSync(OUT + 'pqr_ml.csv', l2.join('\r\n'));
  await nav(p, '#/pqr'); await nav(p, '#/pqr/import'); await p.setInputFiles('#csv', OUT + 'pqr_ml.csv'); await W(p, 800);
  t = await txt(p, '#impres'); log('NT2', 'multiline cell: physical bad line = 4; app says:', t.match(/Dòng \d+/)?.[0]);
  // semicolon CSV (Excel VN locale)
  fs.writeFileSync(OUT + 'pqr_sc.csv', '﻿' + [cols.join(';'), row('SC-1').split(',').join(';')].join('\r\n'));
  await nav(p, '#/pqr'); await nav(p, '#/pqr/import'); await p.setInputFiles('#csv', OUT + 'pqr_sc.csv'); await W(p, 800);
  log('NT2', 'semicolon csv:', (await txt(p, '#impres')).slice(0, 80));
  const st = await state(p); const imp = st.pqrs.filter(x => /^CSV-/.test(x.pqrNo)); log('NT2', 'imported CSV-* count', imp.length, 'statuses', imp.map(x => x.status + '/' + x.complete).join(','));
  await c.close();
}

async function nt4_5(){
  const { c, p } = await ctx();
  await nav(p, '#/req/req-s1');
  let t = await txt(p); log('NT4', 'header', t.match(/So khớp với kho PQR \([^)]*\)/)?.[0]);
  const rows = await p.$$eval('#app table tr', trs => trs.filter(tr => tr.querySelector('[data-sel]')).map(tr => tr.innerText.replace(/\s+/g, ' ').slice(0, 260)));
  rows.forEach(r => log('NT4', 'row:', r));
  const chk = await p.$$eval('[data-sel]', a => a.map(e => e.dataset.sel + ':' + e.checked)); log('NT4', 'preselected', chk.join(' '));
  // Error 1: thickness out of range (T=30 > pqr-s1 max 24)
  const edit = async (fn) => { await nav(p, '#/req/req-s1'); await p.click('#edit'); await W(p); await fn(); await p.click('#saveC'); await W(p, 500); };
  await edit(() => fill(p, 'T', '30'));
  const rowOf = async no => (await p.$$eval('#app table tr', (trs, no) => trs.filter(tr => tr.querySelector('[data-sel]') && tr.innerText.includes(no)).map(tr => tr.innerText.replace(/\s+/g, ' '))[0], no));
  let r1 = await rowOf('PQR-MAU-001'); log('NT5', 'E1 T=30 vs PQR-001:', r1, /Không đạt/.test(r1) && /QW-451\.1/.test(r1) ? 'OK' : 'FAIL');
  await edit(() => fill(p, 'T', '16'));
  // Error 2: wrong P-No.
  await edit(() => sel(p, 'bm1.pno', '8'));
  r1 = await rowOf('PQR-MAU-001'); log('NT5', 'E2 P8+P1 vs PQR-001:', r1, /Không đạt/.test(r1) && /QW-403\.11/.test(r1) && /QW-424/.test(r1) ? 'OK' : 'FAIL');
  t = await txt(p); log('NT5', 'proposal shown', /Đề xuất PQR mới/.test(t), t.match(/Đề xuất PQR mới.{0,500}/)?.[0]);
  await edit(() => sel(p, 'bm1.pno', '1'));
  // Error 3a: PQR missing F-No -> draft, flagged
  await nav(p, '#/pqr/pqr-s1'); 
  await nav(p, '#/pqr/new');
  await fill(p, 'pqrNo', 'PQR-NOFNO'); await sel(p, 'bm1.pno', '1'); await sel(p, 'bm2.pno', '1'); await fill(p, 'T', '16'); await fill(p, 'preheat', '10'); await sel(p, 'pwht', 'NONE');
  await sel(p, 'processes.0.code', 'SMAW'); await fill(p, 'processes.0.t', '16'); await sel(p, 'processes.0.ano', '1');
  await p.click('#saveC'); await W(p); t = await txt(p, '#frmmsg'); log('NT5', 'E3 PQR no F-No complete-save:', t.slice(0, 160));
  await p.click('#saveD'); await W(p, 500); t = await txt(p);
  const sub = await p.$('[data-wf="submit"]');
  log('NT5', 'E3 PQR view flagged:', /Thiếu biến số cốt yếu/.test(t), /F-No\. \(QW-404\.4\)/.test(t), 'submit disabled', sub && await sub.isDisabled(), 'shows "Thiếu dữ liệu" label', /Thiếu dữ liệu/.test(t));
  await nav(p, '#/req/req-s1'); t = await txt(p); log('NT5', 'E3 draft PQR-NOFNO listed on req page:', t.includes('PQR-NOFNO'));
  // Error 3b: WPS missing F-No and PWHT
  await p.click('#mkpwps'); await W(p, 600);
  t = await txt(p); log('NT5', 'preWPS created', t.match(/preWPS \S+ – Rev \d+/)?.[0], 'check', t.match(/Kiểm tra dải áp dụng so với PQR hỗ trợ (Đạt|Không đạt|Thiếu dữ liệu)/)?.[1]);
  await p.click('[data-wf="edit"]'); await W(p); await sel(p, 'processes.0.fno', ''); await sel(p, 'pwht', ''); await p.click('#saveC'); await W(p, 500);
  t = await txt(p); const sub3 = await p.$('[data-wf="submit"]');
  log('NT5', 'E3 WPS missing F-No/PWHT:', 'Thiếu dữ liệu=', /Thiếu dữ liệu/.test(t), 'clause=', (t.match(/ASME IX QW-200\.\d/g) || []).join(','), 'submit disabled=', sub3 && await sub3.isDisabled(), t.match(/Chưa gửi duyệt được:[^]{0,160}/)?.[0]);
  // WPS out of range edit: T=60
  await p.click('[data-wf="edit"]'); await W(p); await sel(p, 'processes.0.fno', '4'); await sel(p, 'pwht', 'NONE'); await fill(p, 'T', '60'); await p.click('#saveC'); await W(p, 500);
  t = await txt(p); const sub4 = await p.$('[data-wf="submit"]'); log('NT5', 'WPS T=60 red warning', /ngoài dải PQR/.test(t), 'submit disabled', sub4 && await sub4.isDisabled());
  await c.close();
}

async function nt6_7(){
  const { c, p } = await ctx();
  await nav(p, '#/req/req-s1'); await p.click('#mkpwps'); await W(p, 600);
  let t = await txt(p); log('NT6', 'preWPS', t.match(/preWPS \S+ – Rev \d+/)?.[0], 'check', t.match(/hỗ trợ (Đạt|Không đạt|Thiếu dữ liệu)/)?.[1], 'conf label', /Cần kỹ sư xác nhận/.test(t));
  await p.click('#towps'); await W(p, 600);
  t = await txt(p); log('NT6', 'WPS', t.match(/WPS \S+ – Rev \d+ \S+ \S+/)?.[0], 'check', t.match(/hỗ trợ (Đạt|Không đạt|Thiếu dữ liệu)/)?.[1]);
  const wid = await p.evaluate(() => location.hash.split('/')[2]);
  // print
  await p.evaluate(() => { window.__pr = 0; window.print = () => window.__pr++; });
  await p.click('#prt'); await W(p);
  const pr = await p.evaluate(() => window.__pr); const ptxt = await txt(p, '#print');
  log('NT6', 'print called', pr, 'print has PQR hỗ trợ', /PQR hỗ trợ: PQR-MAU/.test(ptxt), 'Phê duyệt', /Phê duyệt/.test(ptxt), 'conf note', /cần kỹ sư xác nhận/i.test(ptxt), 'status', ptxt.match(/Trạng thái: [^A-Za-z]{0,30}/)?.[0]);
  const printCss = await p.evaluate(() => [...document.styleSheets].flatMap(s => { try { return [...s.cssRules].map(r => r.cssText); } catch (e) { return []; } }).filter(x => /@media print|@page/.test(x)).join(' ').slice(0, 400));
  log('NT6', 'print css', printCss);
  const docx = async (name) => { const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#dcx')]); const f = OUT + name; await dl.saveAs(f); return f + ' (' + dl.suggestedFilename() + ')'; };
  log('NT6', 'docx draft', await docx('wps_draft.docx'));
  // NT-7 workflow
  t = await txt(p); log('NT7', 'draft page contains "Ban hành" (excluding nav):', /Ban hành/.test(t), (t.match(/.{20}Ban hành.{20}/g) || []).join(' | '));
  await p.click('[data-wf="submit"]'); await W(p, 500);
  t = await txt(p); log('NT7', 'after submit status', t.match(/Rev \d+ (\S+ \S+)/)?.[1], 'approve btn for engineer', !!(await p.$('[data-wf="approve"]')));
  await asUser(p, 'u-qa');
  p.promptAnswer = ''; await p.click('[data-wf="return"]'); await W(p, 500);
  let st = await state(p); log('NT7', 'return w/ empty reason → status', st.wpss.find(w => w.id === wid).status);
  p.promptAnswer = 'Bổ sung kỹ thuật làm sạch'; await p.click('[data-wf="return"]'); await W(p, 500);
  t = await txt(p); st = await state(p); log('NT7', 'return w/ reason → status', st.wpss.find(w => w.id === wid).status, 'reason shown', /Bị trả lại: Bổ sung/.test(t));
  await asUser(p, 'u-eng'); await p.click('[data-wf="submit"]'); await W(p, 500);
  await asUser(p, 'u-qa'); await p.click('[data-wf="approve"]'); await W(p, 600);
  st = await state(p); let w = st.wpss.find(w => w.id === wid);
  t = await txt(p); log('NT7', 'approved status', w.status, 'issuedBy', w.issuedBy, 'issuedAt', w.issuedAt, 'shown', t.includes(w.issuedBy));
  log('NT7', 'edit btn on issued', !!(await p.$('[data-wf="edit"]')), 'delete btn', !!(await p.$('[data-wf="delete"]')));
  // try direct edit via hash variants
  const f = await docx('wps_issued.docx'); log('NT6', 'docx issued', f);
  await p.evaluate(() => { window.__pr = 0; window.print = () => window.__pr++; });
  await p.click('#prt'); await W(p); const pt2 = await txt(p, '#print'); log('NT7', 'issued print has approver', pt2.includes(w.issuedBy), 'date', /Ngày \d/.test(pt2) || /\d{1,2}\/\d{1,2}\/\d{4}/.test(pt2));
  // revise
  await p.click('[data-wf="revise"]'); await W(p, 600);
  st = await state(p); const revs = st.wpss.filter(x => x.wpsNo === w.wpsNo).map(x => `Rev${x.rev}:${x.status}`); log('NT7', 'after revise', revs.join(' '));
  const nid = await p.evaluate(() => location.hash.split('/')[2]);
  // approver created Rev1 → approver cannot approve own
  await p.click('[data-wf="submit"]'); await W(p, 400); p.dialogs = [];
  await p.click('[data-wf="approve"]'); await W(p, 400);
  st = await state(p); log('NT7', 'approver approves own Rev1 → status', st.wpss.find(x => x.id === nid).status, 'dialogs', p.dialogs.join(' | '));
  // engineer approves? switch to eng: no approve button
  await asUser(p, 'u-eng'); log('NT7', 'engineer sees approve', !!(await p.$('[data-wf="approve"]')));
  // engineer recalls approver's doc? 
  const rc = await p.$('[data-wf="recall"]'); log('NT7', 'engineer can recall others doc from review', !!rc);
  // create fresh doc by engineer, approve by qa, check Rev0 superseded flow
  await p.click('[data-wf="recall"]'); await W(p, 400);
  await p.click('[data-wf="edit"]'); await W(p); await fill(p, 'tech.note', 'Rev1 change'); await p.click('#saveC'); await W(p, 400);
  // createdBy is approver; switch: engineer submits, add a 3rd approver? Use edit settings: rename? Instead: check approver blocked; supersede check via new user
  await p.click('[data-wf="submit"]'); await W(p, 400);
  // add second approver via settings
  await asUser(p, 'u-qa'); await nav(p, '#/settings'); await p.click('#uadd'); await W(p);
  const n = await p.$$eval('[data-u$=".name"]', a => a.length); await p.fill(`[data-u="${n-1}.name"]`, 'Duyệt 2'); await p.selectOption(`[data-u="${n-1}.role"]`, 'approver'); await p.click('#usave'); await W(p, 400);
  st = await state(p); const u2 = st.settings.users.find(u => u.name === 'Duyệt 2').id; await asUser(p, u2);
  await nav(p, '#/wps/' + nid); await p.click('[data-wf="approve"]'); await W(p, 600);
  st = await state(p); log('NT7', 'Rev1 approved by 2nd approver; revs', st.wpss.filter(x => x.wpsNo === w.wpsNo).map(x => `Rev${x.rev}:${x.status}`).join(' '));
  await nav(p, '#/wps/' + wid); t = await txt(p); log('NT7', 'Rev0 page still viewable', /Rev 0/.test(t), t.match(/Rev 0 \S+ \S+/)?.[0]);
  await nav(p, '#/wps/' + nid); await p.click('details.box summary'); log('NT11', 'WPS Rev1 history', (await txt(p, 'details.box')).slice(0, 400));
  // edit issued PQR sample? check pqr-s1 has no edit
  await nav(p, '#/pqr/pqr-s1'); log('NT7', 'issued sample PQR edit btn', !!(await p.$('[data-wf="edit"]')));
  // approve PQR-without-createdBy path: sample pqr revise by engineer then approve by engineer? 
  await c.close();
}

async function nt8_9(){
  const { c, p } = await ctx();
  await nav(p, '#/bom/bom-s1'); await W(p, 400);
  const rows = await p.$$eval('#bres table', ts => ts.map(t => [...t.rows].map(r => [...r.cells].map(c => c.innerText.trim()))));
  rows[0].forEach(r => log('NT8', r.join(' | ')));
  rows[1].forEach(r => log('NT8', 'TOT ' + r.join(' | ')));
  const t = await txt(p, '#bres'); log('NT8', 'conf label in BOM', /Cần kỹ sư xác nhận/.test(t));
  // CSV export
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bexp')]); await dl.saveAs(OUT + 'bom.csv'); log('NT8', 'csv export', dl.suggestedFilename(), fs.readFileSync(OUT + 'bom.csv', 'utf8').split('\n').slice(2, 4).join(' // '));
  // Change a value & recalc
  await p.fill('[data-j="0.t"]', '10'); await p.dispatchEvent('[data-j="0.t"]', 'change'); await W(p);
  const r2 = await p.$$eval('#bres table tr', trs => trs[1].innerText.replace(/\s+/g, ' ')); log('NT8', 'J1 t=10 recalc', r2);
  await c.close();
}

async function nt10(){
  const { c, p } = await ctx();
  // make some history
  await nav(p, '#/req/req-s1'); await p.click('#mkpwps'); await W(p, 500); await p.click('[data-wf="submit"]'); await W(p, 400);
  await nav(p, '#/bom/bom-s1'); await p.click('#bsave'); await W(p, 400);
  const before = await state(p);
  await nav(p, '#/settings');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bk')]); const f = OUT + 'backup.json'; await dl.saveAs(f);
  const bj = JSON.parse(fs.readFileSync(f, 'utf8'));
  p.promptAnswer = 'XOA'; await nav(p, '#/settings'); await p.click('#wipe'); await W(p, 700);
  let st = await state(p); log('NT10', 'after wipe counts', st.pqrs.length, st.wpss.length, st.reqs.length, st.boms.length);
  await p.reload(); await W(p, 800); st = await state(p); log('NT10', 'after wipe+reload counts', st.pqrs.length, st.wpss.length, st.reqs.length, st.boms.length, '(sample reloaded?)');
  await nav(p, '#/settings'); await p.setInputFiles('#rsf', f); await W(p, 800);
  await p.reload(); await W(p, 800); st = await state(p);
  const sum = s => ({ pqrs: s.pqrs.length, wpss: s.wpss.length, reqs: s.reqs.length, boms: s.boms.length, hist: [...s.pqrs, ...s.wpss, ...s.reqs, ...s.boms].reduce((a, d) => a + (d.history || []).length, 0), counters: JSON.stringify(s.settings.counters), user: s.settings.currentUser });
  log('NT10', 'backup', JSON.stringify(sum(bj)), 'restored', JSON.stringify(sum(st)), JSON.stringify(sum(bj)) === JSON.stringify(sum(st)) ? 'OK' : 'MISMATCH');
  const strip = s => { const o = JSON.parse(JSON.stringify(s)); delete o.lastBackup; return JSON.stringify(o); };
  log('NT10', 'deep equal (excl lastBackup)', strip(bj) === strip(st));
  // invalid file
  fs.writeFileSync(OUT + 'bad.json', '{"x":1}'); p.dialogs = []; await nav(p, '#/settings'); await p.setInputFiles('#rsf', OUT + 'bad.json'); await W(p, 500); log('NT10', 'bad json dialogs', p.dialogs.join('|'));
  await c.close();
}

async function nt12(){
  const { c, p } = await ctx({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  // create a wps to view
  await nav(p, '#/req/req-s1'); await p.click('#mkpwps'); await W(p, 500); const wid = await p.evaluate(() => location.hash);
  for (const h of ['#/', '#/pqr', '#/pqr/new', '#/pqr/import', '#/pqr/pqr-s2', '#/req', '#/req/req-s1', '#/req/new', '#/wps', wid, '#/wps/new', '#/bom', '#/bom/bom-s1', '#/rules', '#/settings']) {
    await nav(p, h); await W(p, 200);
    const m = await p.evaluate(() => { const sw = document.documentElement.scrollWidth; const offenders = []; if (sw > 366) document.querySelectorAll('#app *, header *').forEach(e => { const r = e.getBoundingClientRect(); if (r.right > 366 && !e.closest('.scroll')) offenders.push(e.tagName + '.' + e.className + ' r=' + Math.round(r.right)); }); return { sw, off: offenders.slice(0, 4) }; });
    log('NT12', h, 'scrollWidth', m.sw, m.sw <= 366 ? 'OK' : 'OVERFLOW ' + m.off.join('; '));
  }
  const hdr = await p.evaluate(() => document.querySelector('header').getBoundingClientRect().height); log('NT12', 'header height', hdr);
  await c.close();
}

async function nt13(){
  const { c, p } = await ctx();
  const reg = await p.evaluate(async () => { const r = await Promise.race([navigator.serviceWorker.ready.then(() => 'ready'), new Promise(r => setTimeout(() => r('timeout'), 5000))]); return r + ' ctrl=' + !!navigator.serviceWorker.controller; });
  log('NT13', 'sw', reg);
  await p.reload(); await W(p, 800);
  log('NT13', 'controlled after reload', await p.evaluate(() => !!navigator.serviceWorker.controller));
  await c.setOffline(true);
  await p.reload().catch(e => log('NT13', 'reload err', e.message)); await W(p, 1000);
  let t = await txt(p).catch(e => 'ERR ' + e.message); log('NT13', 'offline reload app text', t.slice(0, 80));
  await nav(p, '#/bom/bom-s1'); t = await txt(p); log('NT13', 'offline bom', /227/.test(t));
  const p2 = await c.newPage(); await p2.goto('http://localhost:8765/?x=1#/pqr').catch(e => log('NT13', 'new page offline err', e.message)); await W(p2, 800);
  log('NT13', 'offline new page w/ query', (await p2.textContent('body').catch(() => 'ERR')).replace(/\s+/g, ' ').slice(0, 80));
  await c.close();
}

(async () => {
  browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const only = process.argv[2];
  const all = { nt1_3, nt2, nt4_5, nt6_7, nt8_9, nt10, nt12, nt13 };
  for (const [k, f] of Object.entries(all)) { if (only && !only.split(',').includes(k)) continue; try { await f(); } catch (e) { log('CRASH', k, e.message.split('\n')[0]); } }
  console.log('ERRORS', errs);
  await browser.close();
})();
