const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const c = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true }); const p = await c.newPage(); p.on('dialog', d => d.accept());
  await p.goto('http://localhost:8765/index.html#/req/req-s1'); await p.waitForTimeout(800);
  await p.click('#mkpwps'); await p.waitForTimeout(500); await p.click('[data-wf="edit"]'); await p.waitForTimeout(300);
  const diag = () => p.evaluate(() => { const o = []; document.querySelectorAll('#app fieldset, #app .proc-row, #app .fg, #app input, #app select').forEach(e => { const r = e.getBoundingClientRect(); if (r.right > 362) o.push(e.tagName + '.' + e.className + '[' + (e.dataset.p || e.id || (e.querySelector('legend') || {}).textContent || '') + '] r=' + Math.round(r.right)); }); return document.documentElement.scrollWidth + ' ' + o.slice(0, 6).join(' ; '); });
  console.log('wps form', await diag());
  await p.evaluate(() => location.hash = '#/pqr/new'); await p.waitForTimeout(400); console.log('pqr form', await diag());
  await p.evaluate(() => location.hash = '#/req/new'); await p.waitForTimeout(400); console.log('req form', await diag());
  await b.close();
})();
