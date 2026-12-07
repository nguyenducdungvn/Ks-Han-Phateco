/* Đăng nhập Google (chỉ tài khoản @phateco.com) và lưu dữ liệu vào Google Drive của chính người dùng.
   - Dùng Google Identity Services (token client), quyền drive.file: ứng dụng chỉ thấy tệp do chính nó tạo.
   - Dữ liệu: thư mục "Ks Han PHATECO" / tệp "kshan-du-lieu.json" trong My Drive của người đăng nhập.
   - Chặn tên miền ở 2 lớp: OAuth consent screen loại "Internal" của Google Workspace phateco.com (lớp chính)
     và kiểm tra email/hd sau khi đăng nhập (lớp phụ). */
(function (root) {
  'use strict';
  const DOMAIN = 'phateco.com';
  const SCOPE = 'openid email profile https://www.googleapis.com/auth/drive.file';
  const FOLDER = 'Ks Han PHATECO', FILE = 'kshan-du-lieu.json';
  const LS = 'kshan-cloud';
  let token = null, tokenExp = 0, tokenClient = null, user = null, fileId = null, folderId = null;
  const cfg = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } };
  const setCfg = o => localStorage.setItem(LS, JSON.stringify(Object.assign(cfg(), o)));
  const clientId = () => cfg().clientId || (root.KS_CONFIG && root.KS_CONFIG.googleClientId) || '';

  function loadGis() {
    if (root.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = res; s.onerror = () => rej(new Error('Không tải được thư viện đăng nhập Google (cần mạng).')); document.head.appendChild(s); });
  }
  function requestToken(prompt) {
    return new Promise((res, rej) => {
      tokenClient = google.accounts.oauth2.initTokenClient({ client_id: clientId(), scope: SCOPE, hd: DOMAIN, hint: (user && user.email) || cfg().email || '',
        callback: r => { if (r.error) return rej(new Error(r.error_description || r.error)); token = r.access_token; tokenExp = Date.now() + (r.expires_in - 60) * 1000; res(); },
        error_callback: e => rej(new Error(e && e.type === 'popup_closed' ? 'Đã đóng cửa sổ đăng nhập.' : 'Đăng nhập không thành công' + (e && e.message ? ': ' + e.message : ''))) });
      tokenClient.requestAccessToken({ prompt });
    });
  }
  async function ensureToken() { if (token && Date.now() < tokenExp) return; await loadGis(); await requestToken(''); }
  async function api(url, opt) {
    await ensureToken();
    opt = opt || {}; opt.headers = Object.assign({ Authorization: 'Bearer ' + token }, opt.headers || {});
    const r = await fetch(url, opt);
    if (r.status === 401) { token = null; await ensureToken(); opt.headers.Authorization = 'Bearer ' + token; return fetch(url, opt); }
    return r;
  }
  async function signIn() {
    if (!clientId()) throw new Error('Chưa cấu hình Google Client ID (Cài đặt → Đăng nhập Google).');
    await loadGis(); await requestToken('select_account');
    const u = await (await api('https://www.googleapis.com/oauth2/v3/userinfo')).json();
    const email = String(u.email || '').toLowerCase();
    if (!email.endsWith('@' + DOMAIN) || (u.hd && u.hd !== DOMAIN) || u.email_verified === false) {
      try { google.accounts.oauth2.revoke(token, () => { }); } catch (e) { }
      token = null; user = null; throw new Error(`Chỉ tài khoản @${DOMAIN} được đăng nhập (bạn dùng ${email || 'không rõ'}).`);
    }
    user = { email, name: u.name || email, picture: u.picture || '' }; setCfg({ email });
    return user;
  }
  function signOut() { try { if (token) google.accounts.oauth2.revoke(token, () => { }); } catch (e) { } token = null; user = null; fileId = null; folderId = null; setCfg({ email: '' }); }

  async function findFolder() {
    if (folderId) return folderId;
    const q = encodeURIComponent(`name='${FOLDER}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
    const j = await (await api(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)&spaces=drive`)).json();
    if (j.files && j.files[0]) return folderId = j.files[0].id;
    const c = await (await api('https://www.googleapis.com/drive/v3/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: FOLDER, mimeType: 'application/vnd.google-apps.folder' }) })).json();
    if (!c.id) throw new Error('Không tạo được thư mục trên Drive');
    return folderId = c.id;
  }
  async function findFile() {
    if (fileId) return fileId;
    const fid = await findFolder();
    const q = encodeURIComponent(`name='${FILE}' and '${fid}' in parents and trashed=false`);
    const j = await (await api(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,modifiedTime)&spaces=drive`)).json();
    return fileId = (j.files && j.files[0] && j.files[0].id) || null;
  }
  async function load() {
    const id = await findFile(); if (!id) return null;
    const r = await api(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`);
    if (!r.ok) throw new Error('Không đọc được dữ liệu trên Drive (' + r.status + ')');
    return r.json();
  }
  async function save(state) {
    const body = JSON.stringify(state);
    const id = await findFile();
    const meta = id ? {} : { name: FILE, parents: [await findFolder()], mimeType: 'application/json' };
    const b = 'kshan' + Math.random().toString(36).slice(2);
    const multipart = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`;
    const url = id ? `https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=multipart&fields=id` : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id';
    const r = await api(url, { method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body: multipart });
    if (!r.ok) throw new Error('Không lưu được lên Drive (' + r.status + ')');
    const j = await r.json(); fileId = j.id; return true;
  }
  root.KSCloud = { DOMAIN, signIn, signOut, load, save, get user() { return user; }, get clientId() { return clientId(); }, setClientId: v => setCfg({ clientId: String(v || '').trim() }), get lastEmail() { return cfg().email || ''; } };
})(window);
