/* Đăng nhập Google (chỉ tài khoản @phateco.com) và lưu dữ liệu trên Google Drive.
   Hai chế độ:
   1) Cá nhân (mặc định): thư mục "Ks Han PHATECO" trong My Drive của người đăng nhập; quyền drive.file
      (ứng dụng chỉ thấy tệp do nó tạo).
   2) Dùng chung cả phòng: một thư mục gốc trên Drive công ty (nên là Drive dùng chung – Shared drive).
      Dữ liệu ở "00_Du-lieu-ung-dung/kshan-du-lieu.json", sao lưu mỗi ngày ở "00_Du-lieu-ung-dung/_sao-luu".
      Cần quyền drive (đọc/ghi tệp do người khác tạo); với ứng dụng OAuth loại "Internal" của phateco.com
      Google không yêu cầu thẩm định. Ai được chia sẻ thư mục gốc thì dùng được; quyền thật do Drive quản lý.
   Chặn tên miền 2 lớp: consent screen "Internal" (lớp chính) và kiểm tra email/hd sau khi đăng nhập (lớp phụ). */
(function (root) {
  'use strict';
  const DOMAIN = 'phateco.com';
  const SCOPE_PERSONAL = 'openid email profile https://www.googleapis.com/auth/drive.file';
  const SCOPE_SHARED = 'openid email profile https://www.googleapis.com/auth/drive';
  const FOLDER = 'Ks Han PHATECO', FILE = 'kshan-du-lieu.json', DATA_DIR = '00_Du-lieu-ung-dung', BK_DIR = '_sao-luu';
  const FOLDER_MIME = 'application/vnd.google-apps.folder';
  const D = 'https://www.googleapis.com/drive/v3/files';
  const ALL = 'supportsAllDrives=true&includeItemsFromAllDrives=true';
  const LS = 'kshan-cloud';
  let token = null, tokenExp = 0, tokenScope = '', user = null, fileId = null, folderId = null;
  let base = null, baseVersion = null, backupDay = '';
  const cfg = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } };
  const setCfg = o => localStorage.setItem(LS, JSON.stringify(Object.assign(cfg(), o)));
  const clientId = () => cfg().clientId || (root.KS_CONFIG && root.KS_CONFIG.googleClientId) || '';
  const shared = () => cfg().sharedFolder || '';
  const scope = () => shared() ? SCOPE_SHARED : SCOPE_PERSONAL;
  const q = s => encodeURIComponent(s);
  const esc = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  // Nhận ID thư mục từ đường dẫn Drive (…/folders/<id>) hoặc ID trần
  function parseFolder(v) {
    v = String(v || '').trim(); if (!v) return '';
    const m = v.match(/folders\/([A-Za-z0-9_-]{10,})/) || v.match(/[?&]id=([A-Za-z0-9_-]{10,})/) || v.match(/^([A-Za-z0-9_-]{10,})$/);
    return m ? m[1] : null;
  }

  function loadGis() {
    if (root.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = res; s.onerror = () => rej(new Error('Không tải được thư viện đăng nhập Google (cần mạng).')); document.head.appendChild(s); });
  }
  function requestToken(prompt) {
    return new Promise((res, rej) => {
      const sc = scope();
      const tc = google.accounts.oauth2.initTokenClient({ client_id: clientId(), scope: sc, hd: DOMAIN, hint: (user && user.email) || cfg().email || '',
        callback: r => { if (r.error) return rej(new Error(r.error_description || r.error)); token = r.access_token; tokenScope = sc; tokenExp = Date.now() + (r.expires_in - 60) * 1000; res(); },
        error_callback: e => rej(new Error(e && e.type === 'popup_closed' ? 'Đã đóng cửa sổ đăng nhập.' : 'Đăng nhập không thành công' + (e && e.message ? ': ' + e.message : ''))) });
      tc.requestAccessToken({ prompt });
    });
  }
  async function ensureToken() { if (token && Date.now() < tokenExp && tokenScope === scope()) return; await loadGis(); await requestToken(''); }
  async function api(url, opt) {
    await ensureToken();
    opt = opt || {}; opt.headers = Object.assign({ Authorization: 'Bearer ' + token }, opt.headers || {});
    let r = await fetch(url, opt);
    if (r.status === 401) { token = null; await ensureToken(); opt.headers.Authorization = 'Bearer ' + token; r = await fetch(url, opt); }
    return r;
  }
  async function json(url, opt, what) {
    const r = await api(url, opt);
    if (!r.ok) { let m = ''; try { m = (await r.json()).error.message; } catch (e) { } throw new Error(`${what || 'Lỗi Drive'} (${r.status}${m ? ': ' + m : ''})`); }
    return r.json();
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
  function reset() { fileId = null; folderId = null; base = null; baseVersion = null; backupDay = ''; }
  function signOut() { try { if (token) google.accounts.oauth2.revoke(token, () => { }); } catch (e) { } token = null; user = null; reset(); setCfg({ email: '' }); }

  // ---- thư mục ----
  async function findChild(parent, name, mime) {
    const cond = [`name='${esc(name)}'`, 'trashed=false', parent ? `'${parent}' in parents` : null, mime ? `mimeType='${mime}'` : null].filter(Boolean).join(' and ');
    const j = await json(`${D}?q=${q(cond)}&fields=files(id,name,version,modifiedTime,lastModifyingUser(displayName,emailAddress))&${ALL}&corpora=allDrives&pageSize=10`, null, 'Không tìm được trên Drive');
    return (j.files || [])[0] || null;
  }
  async function mkdir(parent, name) {
    const f = await findChild(parent, name, FOLDER_MIME); if (f) return { id: f.id, created: false };
    const c = await json(`${D}?fields=id&${ALL}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, mimeType: FOLDER_MIME, parents: parent ? [parent] : undefined }) }, 'Không tạo được thư mục ' + name);
    return { id: c.id, created: true };
  }
  async function checkShared(id) {
    const f = await json(`${D}/${id}?fields=id,name,mimeType,driveId,capabilities(canAddChildren)&${ALL}`, null, 'Không mở được thư mục chung – kiểm tra đường dẫn và quyền truy cập');
    if (f.mimeType !== FOLDER_MIME) throw new Error('Đường dẫn không phải thư mục Drive.');
    return { name: f.name, sharedDrive: !!f.driveId, canWrite: !!(f.capabilities && f.capabilities.canAddChildren) };
  }
  async function findFolder() {
    if (folderId) return folderId;
    if (shared()) return folderId = (await mkdir(shared(), DATA_DIR)).id;
    const f = await findChild(null, FOLDER, FOLDER_MIME); if (f) return folderId = f.id;
    return folderId = (await mkdir(null, FOLDER)).id;
  }
  async function meta() {
    if (fileId) return json(`${D}/${fileId}?fields=id,version,modifiedTime,lastModifyingUser(displayName,emailAddress)&${ALL}`, null, 'Không đọc được thông tin tệp dữ liệu');
    const f = await findChild(await findFolder(), FILE); if (f) fileId = f.id; return f;
  }
  async function download(id) {
    const r = await api(`${D}/${id}?alt=media&${ALL}`);
    if (!r.ok) throw new Error('Không đọc được dữ liệu trên Drive (' + r.status + ')');
    return r.json();
  }
  // Đọc dữ liệu: trả về {state, by, at} hoặc null nếu chưa có tệp
  async function load() {
    const m = await meta(); if (!m) { base = null; baseVersion = null; return null; }
    const st = await download(m.id); base = st; baseVersion = m.version;
    return { state: st, by: m.lastModifyingUser ? (m.lastModifyingUser.displayName || m.lastModifyingUser.emailAddress) : '', at: m.modifiedTime };
  }
  // Có ai vừa lưu bản mới không? (so phiên bản tệp)
  async function changed() { const m = await meta(); return !!(m && baseVersion !== null && String(m.version) !== String(baseVersion)); }
  // Lấy bản mới của người khác và gộp vào dữ liệu máy này
  async function pull(local) {
    const m = await meta(); if (!m || String(m.version) === String(baseVersion)) return null;
    const remote = await download(m.id);
    const r = root.KSSync.merge(base, local, remote); base = remote; baseVersion = m.version;
    return { state: r.state, conflicts: r.conflicts, by: m.lastModifyingUser ? (m.lastModifyingUser.displayName || m.lastModifyingUser.emailAddress) : '' };
  }
  // Ghi: nếu người khác vừa lưu thì gộp trước rồi mới ghi. Trả về {state, conflicts, merged}
  async function save(state) {
    let res = { state, conflicts: [], merged: false };
    const m = await meta();
    if (m && baseVersion !== null && String(m.version) !== String(baseVersion)) {
      const remote = await download(m.id); const r = root.KSSync.merge(base, state, remote);
      res = { state: r.state, conflicts: r.conflicts, merged: true };
    }
    const body = JSON.stringify(res.state);
    const id = m ? m.id : null;
    const md = id ? {} : { name: FILE, parents: [await findFolder()], mimeType: 'application/json' };
    const b = 'kshan' + Math.random().toString(36).slice(2);
    const multipart = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(md)}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`;
    const url = (id ? `https://www.googleapis.com/upload/drive/v3/files/${id}?` : 'https://www.googleapis.com/upload/drive/v3/files?') + `uploadType=multipart&fields=id,version&${ALL}`;
    const j = await json(url, { method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body: multipart }, 'Không lưu được lên Drive');
    fileId = j.id; base = JSON.parse(body); baseVersion = j.version;
    if (shared()) backup().catch(() => { });
    return res;
  }
  // Sao lưu mỗi ngày một bản (chế độ dùng chung): _sao-luu/kshan-du-lieu-YYYY-MM-DD.json
  async function backup() {
    const day = new Date().toISOString().slice(0, 10); if (backupDay === day || !fileId) return;
    const dir = (await mkdir(await findFolder(), BK_DIR)).id; const name = `kshan-du-lieu-${day}.json`;
    if (!(await findChild(dir, name))) await json(`${D}/${fileId}/copy?fields=id&${ALL}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, parents: [dir] }) }, 'Không sao lưu được');
    backupDay = day;
  }


  // ---- kho tri thức trên Drive chung: 00_Du-lieu-ung-dung/kho-tri-thuc/*.json.gz ----
  const KB_DIR = 'kho-tri-thuc';
  async function kbDir() { return (await mkdir(await findFolder(), KB_DIR)).id; }
  async function kbList() {
    const dir = await kbDir();
    const j = await json(`${D}?q=${q(`'${dir}' in parents and trashed=false`)}&fields=files(id,name,size,modifiedTime)&${ALL}&corpora=allDrives&pageSize=50`, null, 'Không đọc được thư mục kho tri thức');
    return (j.files || []).filter(f => /\.json(\.gz)?$/i.test(f.name));
  }
  async function kbDownload(id) { const r = await api(`${D}/${id}?alt=media&${ALL}`); if (!r.ok) throw new Error('Không tải được kho tri thức (' + r.status + ')'); return r.arrayBuffer(); }
  async function kbUpload(name, blob) {
    const dir = await kbDir(); const old = await findChild(dir, name);
    const md = old ? {} : { name, parents: [dir] };
    const fd = new FormData(); fd.append('metadata', new Blob([JSON.stringify(md)], { type: 'application/json' })); fd.append('file', blob);
    const url = (old ? `https://www.googleapis.com/upload/drive/v3/files/${old.id}?` : 'https://www.googleapis.com/upload/drive/v3/files?') + `uploadType=multipart&fields=id&${ALL}`;
    await json(url, { method: old ? 'PATCH' : 'POST', body: fd }, 'Không tải kho tri thức lên Drive được');
  }

  // ---- tạo cây thư mục chuẩn trong thư mục chung ----
  async function upText(parent, name, text) {
    if (await findChild(parent, name)) return false;
    const b = 'kshan' + Math.random().toString(36).slice(2);
    const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name, parents: [parent], mimeType: 'text/plain' })}\r\n--${b}\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${text}\r\n--${b}--`;
    await json(`https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id&${ALL}`, { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body }, 'Không tạo được tệp ' + name);
    return true;
  }
  // tree: [{name, note, children:[...]}]; mỗi thư mục có tệp 00_DOC-TRUOC.txt mô tả nội dung
  async function makeTree(tree, rootNote, onStep) {
    const top = shared(); if (!top) throw new Error('Chưa chọn thư mục dùng chung.');
    let nDir = 0, nFile = 0;
    if (rootNote && await upText(top, '00_HUONG-DAN.txt', rootNote)) nFile++;
    async function walk(parent, nodes, path) {
      for (const n of nodes) {
        const p = path + '/' + n.name; if (onStep) onStep(p);
        const d = await mkdir(parent, n.name); if (d.created) nDir++;
        if (n.note && await upText(d.id, '00_DOC-TRUOC.txt', n.note)) nFile++;
        if (n.children) await walk(d.id, n.children, p);
      }
    }
    await walk(top, tree, '');
    return { nDir, nFile };
  }

  root.KSCloud = {
    DOMAIN, signIn, signOut, load, save, pull, changed, makeTree, checkShared, parseFolder, kbList, kbDownload, kbUpload,
    get user() { return user; }, get clientId() { return clientId(); }, setClientId: v => setCfg({ clientId: String(v || '').trim() }),
    get lastEmail() { return cfg().email || ''; },
    get sharedFolder() { return shared(); }, get sharedName() { return cfg().sharedName || ''; },
    setShared(id, name) { setCfg({ sharedFolder: id || '', sharedName: name || '' }); reset(); token = null; },
    get mode() { return shared() ? 'shared' : 'personal'; }
  };
})(window);
