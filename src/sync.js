/* Gộp dữ liệu 3 chiều khi nhiều người cùng dùng một tệp dữ liệu trên Drive chung.
   base = bản trên Drive lần cuối máy này đọc/ghi; local = bản trên máy; remote = bản trên Drive hiện tại.
   - Chỉ một bên sửa → lấy bên đó.
   - Danh sách bản ghi có id (PQR, WPS, yêu cầu, xem xét, dự toán, người dùng) gộp theo id:
     bản ghi mới của hai bên đều giữ; bên kia xoá mà bên này không sửa → xoá.
   - Cả hai cùng sửa một bản ghi → giữ bản của máy này, đếm vào "xung đột" để báo người dùng.
   Chạy được trong trình duyệt (window.KSSync) và Node (module.exports). */
(function (root) {
  'use strict';
  const LOCAL_ONLY = ['currentUser', 'savedAt', 'lastBackup']; // không coi là xung đột, luôn lấy của máy này
  const J = x => JSON.stringify(x === undefined ? null : x);
  const eq = (a, b) => J(a) === J(b);
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  const isIdList = x => Array.isArray(x) && x.every(e => isObj(e) && e.id !== undefined);

  function merge(base, local, remote) {
    const info = { conflicts: [] };
    const out = mv(base, local, remote, '', info);
    return { state: out, conflicts: info.conflicts };
  }
  function mv(b, l, r, path, info) {
    if (eq(l, r)) return l;
    if (eq(l, b)) return r;
    if (eq(r, b)) return l;
    const key = path.split('.').pop();
    if (LOCAL_ONLY.includes(key)) return l;
    if ((l === undefined || isIdList(l)) && (r === undefined || isIdList(r)) && (l || r)) return mergeList(isIdList(b) ? b : [], l || [], r || [], path, info);
    if (isObj(l) && isObj(r)) {
      const bb = isObj(b) ? b : {}; const o = {};
      new Set([...Object.keys(l), ...Object.keys(r)]).forEach(k => {
        const v = mv(bb[k], l[k], r[k], path ? path + '.' + k : k, info);
        if (v !== undefined) o[k] = v;
      });
      return o;
    }
    info.conflicts.push(path || '(gốc)');
    return l;
  }
  function mergeList(b, l, r, path, info) {
    const B = new Map(b.map(x => [x.id, x])), L = new Map(l.map(x => [x.id, x])), R = new Map(r.map(x => [x.id, x]));
    const order = []; const seen = new Set();
    [...r, ...l].forEach(x => { if (!seen.has(x.id)) { seen.add(x.id); order.push(x.id); } });
    const out = [];
    order.forEach(id => {
      const bx = B.get(id), lx = L.get(id), rx = R.get(id); const p = `${path}[${id}]`;
      if (lx && rx) { out.push(mv(bx, lx, rx, p, info)); return; }
      if (lx && !rx) { // bên kia không có
        if (!bx) return out.push(lx);                 // máy này mới thêm
        if (!eq(lx, bx)) { info.conflicts.push(p + ' (người khác đã xoá, máy này đã sửa → giữ)'); out.push(lx); }
        return;                                       // người khác xoá → xoá
      }
      if (rx && !lx) {
        if (!bx) return out.push(rx);                 // người khác mới thêm
        if (!eq(rx, bx)) { info.conflicts.push(p + ' (máy này đã xoá, người khác đã sửa → giữ)'); out.push(rx); }
      }
    });
    return out;
  }
  const api = { merge };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KSSync = api;
})(typeof window !== 'undefined' ? window : globalThis);
