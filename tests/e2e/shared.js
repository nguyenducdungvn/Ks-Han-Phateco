const { chromium } = require('playwright');
const BASE = 'http://localhost:8765/';
const files = {}; let seq = 0; const nid = () => 'F' + (++seq).toString().padStart(12, '0');
files['ROOTSHARED00001'] = { id: 'ROOTSHARED00001', name: 'CNH – Ks Han PHATECO', mimeType: 'application/vnd.google-apps.folder', parents: [], version: 1, driveId: 'D1' };
const touch = (f, who) => { f.version = (f.version || 0) + 1; f.modifiedTime = new Date().toISOString(); f.lastModifyingUser = { displayName: who, emailAddress: who }; };
function parseMultipart(body, ct) { const b = ct.match(/boundary=(.+)$/)[1]; const parts = body.split('--' + b).slice(1, -1).map(p => p.replace(/^\r\n/, '').split('\r\n\r\n')); return { meta: JSON.parse(parts[0].slice(1).join('\r\n\r\n').trim() || '{}'), content: parts[1].slice(1).join('\r\n\r\n').replace(/\r\n$/, '') }; }
async function handle(route, who) {
  const req = route.request(); const u = new URL(req.url()); const m = req.method();
  const send = (o, st = 200) => route.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) });
  if (u.pathname === '/oauth2/v3/userinfo') return send({ email: who, name: who.split('@')[0], email_verified: true, hd: 'phateco.com' });
  let mm;
  if (u.pathname === '/drive/v3/files' && m === 'GET') {
    const q = u.searchParams.get('q'); const name = (q.match(/name='([^']*)'/) || [])[1]; const par = (q.match(/'([^']+)' in parents/) || [])[1]; const mime = (q.match(/mimeType='([^']+)'/) || [])[1];
    return send({ files: Object.values(files).filter(f => !f.trashed && (!name || f.name === name) && (!par || f.parents.includes(par)) && (!mime || f.mimeType === mime)) });
  }
  if (u.pathname === '/drive/v3/files' && m === 'POST') { const b = JSON.parse(req.postData()); const f = { id: nid(), name: b.name, mimeType: b.mimeType, parents: b.parents || ['MYDRIVE'] }; touch(f, who); files[f.id] = f; return send(f); }
  if ((mm = u.pathname.match(/^\/drive\/v3\/files\/([^/]+)\/copy$/))) { const s = files[mm[1]]; const b = JSON.parse(req.postData()); const f = { ...s, id: nid(), name: b.name, parents: b.parents }; files[f.id] = f; return send(f); }
  if ((mm = u.pathname.match(/^\/drive\/v3\/files\/([^/]+)$/))) { const f = files[mm[1]]; if (!f) return send({ error: { message: 'not found' } }, 404); if (u.searchParams.get('alt') === 'media') return route.fulfill({ status: 200, contentType: 'application/json', body: f.content }); return send({ ...f, capabilities: { canAddChildren: true } }); }
  if (u.pathname.startsWith('/upload/drive/v3/files')) {
    const { meta, content } = parseMultipart(req.postData(), req.headers()['content-type']);
    const id = (u.pathname.match(/files\/([^/]+)$/) || [])[1];
    let f = id ? files[id] : { id: nid(), name: meta.name, mimeType: meta.mimeType, parents: meta.parents };
    f.content = content; touch(f, who); files[f.id] = f; return send({ id: f.id, version: String(f.version) });
  }
  return send({ error: { message: 'unhandled ' + m + ' ' + u.pathname } }, 400);
}
const fakeGis = `try{localStorage.setItem('kshan-welcome','1')}catch(e){} window.google = { accounts: { oauth2: { initTokenClient: o => ({ requestAccessToken: () => setTimeout(() => o.callback({ access_token: 'tok', expires_in: 3600 }), 10) }), revoke: () => {} } } };`;
async function mkUser(b, who) {
  const ctx = await b.newContext(); await ctx.addInitScript(fakeGis);
  await ctx.route(/googleapis\.com/, r => handle(r, who));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.errs = errs;
  p.on('dialog', d => d.accept());
  return p;
}
const W = (p, ms = 400) => p.waitForTimeout(ms);
async function clickDlg(p, ok = true) { const b = await p.$('.dlg .btn.pri, dialog .btn.pri, #dlgok'); if (b) { await b.click(); await W(p); } }
(async () => {
  const b = await chromium.launch(); let pass = 0, fail = 0; const ok = (c, m) => { console.log((c ? '  ĐẠT  ' : '  LỖI  ') + m); c ? pass++ : fail++; };
  // Trưởng phòng
  const A = await mkUser(b, 'truongphong@phateco.com');
  await A.goto(BASE + '#/settings'); await W(A, 1000);
  await A.evaluate(() => { KSCloud.setClientId('test.apps.googleusercontent.com'); }); await A.evaluate(() => KSApp.route()); await W(A);
  await A.fill('#shf', 'https://drive.google.com/drive/folders/ROOTSHARED00001'); await A.click('#shset'); await W(A, 1500);
  await clickDlg(A); await W(A, 3500);
  const dataFile = () => Object.values(files).find(f => f.name === 'kshan-du-lieu.json');
  ok(!!dataFile() && files[dataFile().parents[0]].name === '00_Du-lieu-ung-dung', 'Lưu dữ liệu vào thư mục chung/00_Du-lieu-ung-dung');
  ok(Object.values(files).some(f => /^kshan-du-lieu-\d{4}-\d\d-\d\d\.json$/.test(f.name)), 'Tạo bản sao lưu trong ngày ở _sao-luu');
  // đổi vai trò người dùng mới thành trưởng phòng để tạo cây
  await A.evaluate(async () => { const S = KSApp.state; const u = S.settings.users.find(x => x.email === 'truongphong@phateco.com'); u.role = 'approver'; await KSApp.save(); KSApp.route(); }); await W(A, 3200);
  await A.evaluate(() => location.hash = '#/settings'); await W(A, 600);
  ok(!!(await A.$('#shtree')), 'Trưởng phòng thấy nút Tạo cây thư mục');
  await A.click('#shtree'); await W(A, 3000);
  const names = Object.values(files).map(f => f.name);
  ok(['01_PQR', '02_WPS', '03_Tho-han_WPQ', '04_Du-an', '_MAU_Du-an', '01_Yeu-cau-Spec', '09_Luu-tru', '00_HUONG-DAN.txt'].every(n => names.includes(n)), 'Tạo đủ cây thư mục và tệp hướng dẫn');
  ok(names.filter(n => n === '00_DOC-TRUOC.txt').length >= 10, 'Mỗi thư mục có 00_DOC-TRUOC.txt (' + names.filter(n => n === '00_DOC-TRUOC.txt').length + ')');
  const n1 = Object.keys(files).length; await A.click('#shtree'); await W(A, 2500); ok(Object.keys(files).length === n1, 'Bấm lại không tạo trùng');
  // Ks CNH vào bằng link mời
  const B = await mkUser(b, 'kscnh@phateco.com');
  await B.goto(BASE + '?drive=ROOTSHARED00001#/'); await W(B, 1000);
  ok(!B.url().includes('drive='), 'Link mời được nhận và xoá khỏi thanh địa chỉ');
  await B.evaluate(() => KSCloud.setClientId('test.apps.googleusercontent.com')); await B.evaluate(() => KSApp.route()); await W(B);
  await B.evaluate(() => { document.querySelector('#user').innerHTML; }); 
  await B.evaluate(() => location.hash = '#/settings'); await W(B, 400);
  ok((await B.innerText('#app')).includes('Đang dùng thư mục chung'), 'Máy Ks CNH ở chế độ dùng chung');
  // đăng nhập
  const lin = await B.$('#lin, #glogin'); await lin.click(); await W(B, 1200); await clickDlg(B); await W(B, 3500);
  const users = await B.evaluate(() => KSApp.state.settings.users.map(u => u.email));
  ok(users.includes('truongphong@phateco.com') && users.includes('kscnh@phateco.com'), 'Ks CNH nhận dữ liệu chung (thấy cả trưởng phòng và mình)');
  // hai người thêm PQR khác nhau
  await A.evaluate(async () => { KSApp.state.pqrs.push({ id: 'pA', pqrNo: 'PQR-A', std: 'ASME IX', processes: [{}], bm1: {}, bm2: {} }); await KSApp.save(); }); await W(A, 3500);
  await B.evaluate(async () => { KSApp.state.pqrs.push({ id: 'pB', pqrNo: 'PQR-B', std: 'ASME IX', processes: [{}], bm1: {}, bm2: {} }); await KSApp.save(); }); await W(B, 4000);
  const remote = JSON.parse(dataFile().content);
  ok(remote.pqrs.some(p => p.id === 'pA') && remote.pqrs.some(p => p.id === 'pB'), 'Hai người cùng thêm PQR → trên Drive có cả hai');
  await A.evaluate(() => window.dispatchEvent(new Event('focus'))); await W(A, 1500);
  ok(await A.evaluate(() => KSApp.state.pqrs.some(p => p.id === 'pB')), 'Máy trưởng phòng tự nhận PQR của Ks CNH');
  ok(await A.evaluate(() => KSApp.state.settings.users.find(u => u.id === KSApp.state.settings.currentUser).email) === 'truongphong@phateco.com', 'Người dùng hiện tại của mỗi máy không bị đổi');
  await A.evaluate(() => location.hash = '#/help'); await W(A, 400);
  ok((await A.innerText('#app')).includes('Cây thư mục trên Drive'), 'Trang Hướng dẫn hiển thị');
  ok(!A.errs.length && !B.errs.length, 'Không lỗi JS ' + JSON.stringify([A.errs, B.errs]));
  console.log(`\nKết quả: ${pass} đạt, ${fail} lỗi`); await b.close(); process.exit(fail ? 1 : 0);
})();
