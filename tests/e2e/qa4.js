const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const c = await b.newContext(); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://localhost:8765/index.html#/pqr/new'); await p.waitForTimeout(800);
  const f = (k, v) => p.fill(`[data-p="${k}"]`, v), s = (k, v) => p.selectOption(`[data-p="${k}"]`, v);
  await f('pqrNo', 'PQR-QA-01'); await f('bm1.spec', 'SA-36'); await s('bm1.pno', '1'); await s('bm2.pno', '1'); await f('T', '10'); await f('preheat', '15'); await s('pwht', 'NONE');
  await s('processes.0.code', 'GMAW'); await f('processes.0.t', '10'); await s('processes.0.fno', '6'); await s('processes.0.ano', '1'); await f('processes.0.gas', 'Ar+18%CO2');
  await p.click('#saveC'); await p.waitForTimeout(500);
  const sub = await p.$('[data-wf="submit"]'); console.log('view hash', await p.evaluate(() => location.hash), 'submit enabled', sub && !(await sub.isDisabled()));
  await p.evaluate(() => location.hash = '#/pqr'); await p.waitForTimeout(400);
  const has = async () => (await p.textContent('#app')).includes('PQR-QA-01');
  const cnt = async () => (await p.textContent('#app')).match(/\d+\/\d+ PQR/)[0];
  for (const [k, v, e] of [['proc', 'GMAW', 1], ['proc', 'SMAW', 0], ['pno', '1', 1], ['pno', '8', 0], ['fno', '6', 1], ['fno', '4', 0], ['status', 'draft', 1]]) { await p.click('#qclear'); await p.waitForTimeout(200); await p.selectOption(`[data-q="${k}"]`, v); await p.waitForTimeout(200); console.log(k, v, await has(), 'exp', !!e, await cnt()); }
  for (const [v, e] of [['5', 1], ['20', 1], ['20.5', 0], ['4.9', 0]]) { await p.click('#qclear'); await p.waitForTimeout(200); await p.click('[data-q="thk"]'); await p.keyboard.type(v, { delay: 50 }); await p.waitForTimeout(200); console.log('thk', await p.inputValue('[data-q="thk"]'), await has(), 'exp', !!e, await cnt()); }
  await p.click('#qclear'); await p.waitForTimeout(200); await p.click('[data-q="thk"]'); await p.keyboard.type('15,5', { delay: 50 }); await p.waitForTimeout(200); console.log('thk comma', await p.inputValue('[data-q="thk"]'), await cnt());
  await p.click('#qclear'); await p.waitForTimeout(200); await p.click('[data-q="text"]'); await p.keyboard.type('SA-36', { delay: 50 }); await p.waitForTimeout(200); console.log('text', await p.inputValue('[data-q="text"]'), await has());
  // filter persists after reload?
  console.log(errs); await b.close();
})();
