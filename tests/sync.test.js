const { merge } = require('../src/sync.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('  ĐẠT  ', m); } else { fail++; console.log('  LỖI  ', m); } };
const clone = x => JSON.parse(JSON.stringify(x));
const base = { settings: { company: 'PHATECO', currentUser: 'u1', users: [{ id: 'u1', name: 'A' }, { id: 'u2', name: 'B' }] }, pqrs: [{ id: 'p1', no: 'PQR-1', T: 10 }, { id: 'p2', no: 'PQR-2', T: 20 }], wpss: [] };
console.log('Gộp dữ liệu dùng chung');
{ const l = clone(base), r = clone(base); l.pqrs.push({ id: 'p3', no: 'PQR-3' }); r.wpss.push({ id: 'w1', no: 'WPS-1' });
  const m = merge(base, l, r); ok(m.state.pqrs.length === 3 && m.state.wpss.length === 1 && !m.conflicts.length, 'Hai người thêm bản ghi khác nhau → giữ cả hai, không xung đột'); }
{ const l = clone(base), r = clone(base); l.pqrs[0].T = 12; r.pqrs[1].T = 25;
  const m = merge(base, l, r); ok(m.state.pqrs[0].T === 12 && m.state.pqrs[1].T === 25 && !m.conflicts.length, 'Sửa hai PQR khác nhau → gộp cả hai'); }
{ const l = clone(base), r = clone(base); l.pqrs[0].T = 12; r.pqrs[0].T = 14;
  const m = merge(base, l, r); ok(m.state.pqrs[0].T === 12 && m.conflicts.length === 1, 'Cùng sửa một trường → giữ bản máy này, báo 1 xung đột'); }
{ const l = clone(base), r = clone(base); l.pqrs[0].T = 12; r.pqrs[0].no = 'PQR-1A';
  const m = merge(base, l, r); ok(m.state.pqrs[0].T === 12 && m.state.pqrs[0].no === 'PQR-1A' && !m.conflicts.length, 'Cùng PQR nhưng khác trường → gộp theo trường'); }
{ const l = clone(base), r = clone(base); r.pqrs = r.pqrs.filter(x => x.id !== 'p2');
  const m = merge(base, l, r); ok(m.state.pqrs.length === 1, 'Người khác xoá, máy này không sửa → xoá'); }
{ const l = clone(base), r = clone(base); r.pqrs = r.pqrs.filter(x => x.id !== 'p2'); l.pqrs[1].T = 30;
  const m = merge(base, l, r); ok(m.state.pqrs.length === 2 && m.conflicts.length === 1, 'Người khác xoá nhưng máy này đã sửa → giữ, báo xung đột'); }
{ const l = clone(base), r = clone(base); l.settings.currentUser = 'u2'; r.settings.currentUser = 'u1'; r.settings.company = 'PHATECO JSC';
  const m = merge(base, l, r); ok(m.state.settings.currentUser === 'u2' && m.state.settings.company === 'PHATECO JSC' && !m.conflicts.length, 'Người dùng hiện tại là của từng máy, không tính xung đột'); }
{ const l = clone(base); l.pqrs.push({ id: 'p9' }); const m = merge({}, l, clone(base)); ok(m.state.pqrs.length === 3, 'Gộp dữ liệu riêng vào dữ liệu chung (base rỗng)'); }
{ const l = clone(base), r = clone(base); r.rules = { 'R-THK': { confirmed: false } }; const m = merge(base, l, r); ok(m.state.rules['R-THK'].confirmed === false, 'Đối tượng mới bên kia (xác nhận quy tắc) được nhận'); }
console.log(`\nKết quả: ${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
