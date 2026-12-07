const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const URL0 = 'http://localhost:8765/index.html';
const errs = [];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const mk = async (o = {}) => { const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...o }); const p = await c.newPage(); p.pa = '';
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('dialog', d => d.type() === 'prompt' ? d.accept(p.pa) : d.accept());
    await p.goto(URL0); await p.waitForTimeout(700); return { c, p }; };
  const W = (p, ms = 350) => p.waitForTimeout(ms);
  const nav = async (p, h) => { await p.evaluate(h => location.hash = h, h); await W(p); };
  const txt = async p => (await p.textContent('#app')).replace(/\s+/g, ' ');
  // A: edit-save stays on form?
  let { c, p } = await mk();
  await nav(p, '#/req/req-s1'); await p.click('#edit'); await W(p); await p.fill('[data-p="T"]', '30'); await p.click('#saveC'); await W(p, 600);
  console.log('A req edit-save: form still shown =', !!(await p.$('#frm')), 'hash', await p.evaluate(() => location.hash), 'saved T', await p.evaluate(() => KSApp.state.reqs[0].T));
  await nav(p, '#/req'); await nav(p, '#/req/req-s1');
  const rowOf = async no => p.$$eval('#app table tr', (trs, no) => trs.filter(tr => tr.querySelector('[data-sel]') && tr.innerText.includes(no)).map(tr => tr.innerText.replace(/\s+/g, ' '))[0], no);
  console.log('NT5 E1 T=30:', await rowOf('PQR-MAU-001'));
  console.log('NT5 E1 T=30 PQR-002:', await rowOf('PQR-MAU-002'));
  await p.click('#edit'); await W(p); await p.fill('[data-p="T"]', '16'); await p.selectOption('[data-p="bm1.pno"]', '8'); await p.click('#saveC'); await W(p, 500); await nav(p, '#/req'); await nav(p, '#/req/req-s1');
  console.log('NT5 E2 P8:', await rowOf('PQR-MAU-001'));
  const t = await txt(p); console.log('proposal:', t.match(/Đề xuất PQR mới.{0,600}/)?.[0]);
  // impact requirement scenario: req impact true, T=16 → only PQR-002 impact tested
  await p.click('#edit'); await W(p); await p.selectOption('[data-p="bm1.pno"]', '1'); await p.check('[data-p="impact"]'); await p.fill('[data-p="impactTemp"]', '-29'); await p.click('#saveC'); await W(p, 500); await nav(p, '#/req'); await nav(p, '#/req/req-s1');
  console.log('impact req s1:', await rowOf('PQR-MAU-001')); console.log('impact req s2:', await rowOf('PQR-MAU-002'));
  // pqr edit-save
  await nav(p, '#/pqr/new'); await p.fill('[data-p="pqrNo"]', 'X1'); await p.click('#saveD'); await W(p, 500); await p.click('[data-wf="edit"]'); await W(p); await p.fill('[data-p="T"]', '12'); await p.click('#saveD'); await W(p, 500);
  console.log('A pqr edit-save: form still shown =', !!(await p.$('#frm')));
  await nav(p, '#/pqr'); await nav(p, '#/pqr/' + (await p.evaluate(() => KSApp.state.pqrs.find(x => x.pqrNo === 'X1').id)));
  await p.click('details.box summary'); console.log('NT11 PQR hist:', (await p.textContent('details.box')).replace(/\s+/g, ' ').slice(0, 400));
  // WPS edit flow + missing essential
  await nav(p, '#/req/req-s1'); await p.click('#edit'); await W(p); await p.uncheck('[data-p="impact"]'); await p.click('#saveC'); await W(p, 400); await nav(p, '#/req'); await nav(p, '#/req/req-s1');
  await p.click('#mkpwps'); await W(p, 600); const wh = await p.evaluate(() => location.hash);
  await p.click('[data-wf="edit"]'); await W(p); await p.selectOption('[data-p="processes.0.fno"]', ''); await p.selectOption('[data-p="pwht"]', ''); await p.click('#saveC'); await W(p, 500);
  console.log('A wps edit-save: form still shown =', !!(await p.$('#frm')));
  await nav(p, '#/wps'); await nav(p, wh);
  let s = await txt(p); const sb = await p.$('[data-wf="submit"]');
  console.log('NT5 E3 WPS: Thiếu dữ liệu', /Thiếu dữ liệu/.test(s), 'clauses', (s.match(/ASME IX QW-[\d.]+/g) || []).filter((v, i, a) => a.indexOf(v) === i).join(','), 'submit disabled', sb && await sb.isDisabled(), '|', s.match(/Chưa gửi duyệt được:.{0,200}/)?.[0]);
  await p.click('[data-wf="edit"]'); await W(p); await p.selectOption('[data-p="processes.0.fno"]', '4'); await p.selectOption('[data-p="pwht"]', 'NONE'); await p.fill('[data-p="T"]', '60'); await p.click('#saveC'); await W(p, 400); await nav(p, '#/wps'); await nav(p, wh);
  s = await txt(p); const sb2 = await p.$('[data-wf="submit"]'); console.log('WPS T=60: red', /ngoài dải PQR/.test(s), 'submit disabled', sb2 && await sb2.isDisabled());
  // change PQR support selection: deselect all PQR → ?
  // NT12 diag
  await c.close();
  ({ c, p } = await mk({ viewport: { width: 360, height: 740 }, isMobile: true }));
  await nav(p, '#/pqr/new');
  console.log('NT12 pqr/new', await p.evaluate(() => { const o = []; document.querySelectorAll('#app *').forEach(e => { const r = e.getBoundingClientRect(); if (r.right > 362) o.push(e.tagName + '#' + e.id + '.' + e.className + ' ' + (e.type || '') + ' r=' + Math.round(r.right) + ' w=' + Math.round(r.width)); }); return document.documentElement.scrollWidth + ' ' + o.slice(0, 6).join(' ; '); }));
  await c.close();
  // NT13 new page to index.html offline
  ({ c, p } = await mk());
  await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await W(p, 600); await c.setOffline(true);
  const p2 = await c.newPage(); let r = await p2.goto('http://localhost:8765/index.html#/pqr').then(() => 'ok').catch(e => e.message.split('\n')[0]); await W(p2, 800);
  console.log('NT13 new tab index.html offline:', r, (await p2.textContent('#app').catch(() => '')).replace(/\s+/g, ' ').slice(0, 60));
  r = await p2.goto('http://localhost:8765/').then(() => 'ok').catch(e => e.message.split('\n')[0]); console.log('NT13 root / offline:', r);
  await c.close();
  console.log('ERRS', errs); await browser.close();
})();
