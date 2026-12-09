const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ acceptDownloads: true }); await ctx.addInitScript("try{localStorage.setItem('kshan-welcome','1')}catch(e){}");
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('  ĐẠT  ', m); } else { fail++; console.log('  LỖI  ', m); } };
  await pg.goto('http://localhost:8765/#/dossier'); await pg.waitForSelector('h1');
  ok(await pg.locator('#menu a[href="#/dossier"]').count() === 1, 'Menu có Hồ sơ WPS/PQR');
  await pg.click('text=+ Hồ sơ mẫu (giả định)'); await pg.waitForSelector('#dpcs table');
  ok(/12 – 20/.test(await pg.textContent('#dpcs')), 'PCS hiện phạm vi chiều dày');
  ok(/512/.test(await pg.textContent('#dchk')), 'Đánh giá nêu kéo đắp 512 MPa');
  await pg.check('[data-k="sour"]'); await pg.waitForTimeout(100);
  ok(/250 HV10/.test(await pg.textContent('#dchk')), 'Bật H2S → giới hạn 250 HV10');
  await pg.click('[data-dadd="runs"]'); ok(await pg.locator('[data-k^="runs.4."]').count() > 0, 'Thêm lượt hàn');
  await pg.fill('[data-k="runs.4.welder"]', '040083021507'); await pg.press('[data-k="runs.4.welder"]', 'Tab');
  ok(/CMND\/CCCD/.test(await pg.textContent('#dlog')), 'Cảnh báo mã thợ dạng CCCD');
  await pg.click('#dsave'); await pg.waitForFunction(() => /#\/dossier\/dos-/.test(location.hash));
  ok(true, 'Lưu hồ sơ');
  const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('#ddoc')]); ok(/\.docx$/.test(dl.suggestedFilename()), 'Xuất Word: ' + dl.suggestedFilename());
  await pg.goto('http://localhost:8765/#/dossier'); await pg.waitForSelector('tr.click'); ok(/PTC-WPS-DNV-901/.test(await pg.textContent('#app')), 'Danh sách có hồ sơ');
  await pg.goto('http://localhost:8765/#/'); await pg.waitForSelector('.flow'); ok(/Chứng nhận quy trình mới/.test(await pg.textContent('.flow')), 'Lưu đồ có nhánh chứng nhận quy trình');
  await pg.setViewportSize({ width: 1280, height: 900 }); await pg.goto('http://localhost:8765/#/dossier/new?sample=1'); await pg.waitForSelector('#dchk table');
  await pg.screenshot({ path: '/tmp/dossier.png', fullPage: false });
  // biểu mẫu + tạo PQR
  await pg.goto('http://localhost:8765/#/dossier/new?sample=1'); await pg.waitForSelector('#dchk table');
  await pg.selectOption('#dform', 'log'); const [dl2] = await Promise.all([pg.waitForEvent('download'), pg.click('#dformb')]); ok(/^BM-CNH-04_/.test(dl2.suggestedFilename()), 'Xuất biểu mẫu nhật ký trống: ' + dl2.suggestedFilename());
  await pg.click('#dpqr'); await pg.click('.modal button.pri, .modal .btn.pri'); await pg.waitForFunction(() => /#\/pqr\/pqr-/.test(location.hash)); ok(/PTC-PQR-DNV-901/.test(await pg.textContent('#app')), 'Tạo PQR nháp từ hồ sơ');
  // xem xét báo cáo NDT
  await pg.goto('http://localhost:8765/#/review/new'); await pg.waitForSelector('#paste', { state: 'attached' }); await pg.click('text=Hoặc dán văn bản của tài liệu');
  await pg.fill('#paste', 'ABC NDT SERVICES\nRADIOGRAPHIC TEST REPORT\nProcedure No.:   Report No.: RT-TEST-01\nAcceptance Standard :\nDate of inspection: 05-Nov-26\nWeld No. W1 Result ACC');
  await pg.click('#usepaste'); await pg.waitForSelector('#rtype'); ok(await pg.$eval('#rtype', e => e.value) === 'RPT', 'Nhận diện báo cáo NDT khi dán văn bản');
  await pg.click('#dorev'); await pg.waitForSelector('#rres table'); ok(/quy trình NDT/.test(await pg.textContent('#rres')), 'Xem xét báo cáo NDT nêu thiếu quy trình');
  ok(!errs.length, 'Không lỗi JS ' + errs.join('; '));
  console.log(`\nKết quả: ${pass} đạt, ${fail} lỗi`); await b.close(); process.exit(fail ? 1 : 0);
})();
