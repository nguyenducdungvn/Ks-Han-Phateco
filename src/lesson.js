/* Khung bài giảng tương tác: trang bài, mục lục, câu hỏi nhanh, đăng ký widget 2D/3D, tải three.js khi cần.
   Bài học: KSLesson.add(cap, {ma, ten, gio, muc_tieu:[], phan:[{h, html}], kiem_tra:[[cau, [A,B,C,D], dung]]})
   Widget: KSLesson.widget(ten, (el, opts) => {...}); trong html đặt <div class="wg" data-w="ten" data-o='{"k":1}'></div> */
(function () {
  const L = {}, W = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let threeP = null;
  function three() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!threeP) threeP = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/three/three.min.js'; s.onload = () => ok(window.THREE); s.onerror = no; document.head.appendChild(s); });
    return threeP;
  }
  const live = []; // renderer đang chạy, dừng khi đổi trang
  function stopAll() { while (live.length) { const x = live.pop(); try { x(); } catch (e) { } } }
  window.addEventListener('hashchange', stopAll);

  /* Cảnh 3D chuẩn: nền, đèn, camera quay quanh bằng chuột/chạm, cuộn để phóng to. Trả về {T, scene, camera, renderer, root, setView} */
  async function scene3d(el, o = {}) {
    const T = await three();
    const w = el.clientWidth || 600, h = o.h || Math.round(Math.min(420, w * 0.62));
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(w, h);
    const dark = matchMedia('(prefers-color-scheme:dark)').matches;
    renderer.setClearColor(dark ? 0x1f2327 : 0xf3f1ec);
    const cv = renderer.domElement; cv.className = 'wg3d'; el.appendChild(cv);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(40, w / h, 0.1, 2000);
    scene.add(new T.HemisphereLight(0xffffff, 0x8899aa, 1.7));
    const d = new T.DirectionalLight(0xffffff, 1.9); d.position.set(5, 9, 7); scene.add(d);
    const root = new T.Group(); scene.add(root);
    let az = o.az ?? 0.7, el_ = o.el ?? 0.45, r = o.r ?? 10; const tgt = new T.Vector3(...(o.target || [0, 0, 0]));
    const place = () => { camera.position.set(tgt.x + r * Math.cos(el_) * Math.sin(az), tgt.y + r * Math.sin(el_), tgt.z + r * Math.cos(el_) * Math.cos(az)); camera.lookAt(tgt); };
    place();
    let drag = null;
    cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!drag) return; az -= (e.clientX - drag[0]) * 0.01; el_ = Math.max(-1.4, Math.min(1.4, el_ + (e.clientY - drag[1]) * 0.01)); drag = [e.clientX, e.clientY]; place(); });
    cv.addEventListener('pointerup', () => drag = null);
    cv.addEventListener('wheel', e => { e.preventDefault(); r = Math.max(2, Math.min(60, r * (e.deltaY > 0 ? 1.1 : 0.9))); place(); }, { passive: false });
    let run = true, tick = o.tick;
    const loop = t => { if (!run) return; if (tick) tick(t); renderer.render(scene, camera); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    live.push(() => { run = false; renderer.dispose(); });
    const hint = document.createElement('div'); hint.className = 'mu wgh'; hint.textContent = 'Kéo để xoay, cuộn để phóng to/thu nhỏ.'; el.appendChild(hint);
    return { T, scene, camera, renderer, root, setView: (a, e2, rr) => { az = a; el_ = e2; if (rr) r = rr; place(); }, onTick: f => tick = f };
  }
  /* Vật liệu tiện dụng */
  const mat = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, metalness: o.m ?? 0.35, roughness: o.r ?? 0.55, transparent: o.op != null, opacity: o.op ?? 1, side: o.ds ? T.DoubleSide : T.FrontSide });
  /* Thanh trượt + nhãn giá trị */
  function slider(lbl, min, max, step, val, unit, on) {
    const d = document.createElement('label'); d.className = 'wgs';
    d.innerHTML = `<span>${esc(lbl)}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"><b></b>`;
    const i = d.querySelector('input'), b = d.querySelector('b'); const f = () => { b.textContent = i.value + (unit || ''); on(+i.value); }; i.oninput = f; setTimeout(f);
    return d;
  }
  /* SVG nhanh */
  const svg = (w, h, inner, cls) => `<svg viewBox="0 0 ${w} ${h}" class="wgsvg ${cls || ''}" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`;

  function add(cap, b) { (L[cap] = L[cap] || []).push(b); }
  function list(cap) { return (L[cap] || []).slice().sort((a, b) => String(a.ma).localeCompare(String(b.ma), 'vi', { numeric: true })); }
  function has(cap, ma) { return (L[cap] || []).some(x => x.ma === ma); }

  function quiz(items, id) {
    if (!items || !items.length) return '';
    return `<div class="box lkt" id="${id}"><h2 style="margin-top:0">Câu hỏi kiểm tra nhanh</h2><ol class="qz">${items.map((q, i) => `<li data-i="${i}"><p>${esc(q[0])}</p>${q[1].map((o, j) => `<label class="qzo"><input type="radio" name="${id}${i}" value="${j}"> ${'ABCD'[j]}. ${esc(o)}</label>`).join('')}</li>`).join('')}</ol><button class="btn pri" data-kt="${id}">Chấm</button> <span class="ktres"></span></div>`;
  }
  function page(cap, ma) {
    const all = list(cap), i = all.findIndex(x => x.ma === ma), b = all[i];
    if (!b) return '<p>Chưa có bài này.</p>';
    const prev = all[i - 1], next = all[i + 1];
    const nav = `<div class="bar lnav">${prev ? `<a class="btn" href="#/training/${cap}/${prev.ma}">‹ ${esc(prev.ma)} ${esc(prev.ten)}</a>` : ''}<a class="btn" href="#/training/${cap}">Mục lục ${cap === 'T' ? 'Thợ hàn' : 'Cấp ' + cap}</a>${next ? `<a class="btn pri" href="#/training/${cap}/${next.ma}">${esc(next.ma)} ${esc(next.ten)} ›</a>` : ''}</div>`;
    return `<div class="lesson"><p class="mu"><a href="#/training/${cap}">Đào tạo › ${cap === 'T' ? 'Thợ hàn' : 'Cấp ' + cap}</a> › Mô-đun ${esc(b.ma)}</p>
      <h1>${esc(b.ma)} – ${esc(b.ten)}</h1>
      <div class="box"><b>Thời lượng:</b> ${esc(b.gio)} giờ<br><b>Sau bài này học viên:</b><ul>${(b.muc_tieu || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${b.phan.length > 2 ? `<b>Nội dung:</b><ol class="ltoc">${b.phan.map((p, k) => `<li><a href="javascript:void(0)" data-go="p${k}">${esc(p.h)}</a></li>`).join('')}</ol>` : ''}</div>
      ${b.phan.map((p, k) => `<section class="box lsec" id="p${k}"><h2 style="margin-top:0">${k + 1}. ${esc(p.h)}</h2>${p.html}</section>`).join('')}
      ${b.ghi_nho ? `<div class="box lnote"><h2 style="margin-top:0">Ghi nhớ</h2><ul>${b.ghi_nho.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
      ${quiz(b.kiem_tra, 'kt' + String(b.ma).replace(/\W/g, ''))}
      ${b.nguon ? `<p class="mu lsrc"><b>Nguồn tham khảo:</b> ${b.nguon}</p>` : ''}
      ${nav}</div>`;
  }
  function bind(root) {
    root = root || document;
    root.querySelectorAll('[data-go]').forEach(a => a.onclick = () => document.getElementById(a.dataset.go).scrollIntoView({ behavior: 'smooth' }));
    root.querySelectorAll('[data-kt]').forEach(btn => btn.onclick = () => {
      const box = document.getElementById(btn.dataset.kt), cap = location.hash.split('/')[2], ma = location.hash.split('/')[3];
      const b = (L[cap] || []).find(x => x.ma === decodeURIComponent(ma)); let ok = 0;
      b.kiem_tra.forEach((q, i) => { const li = box.querySelector(`li[data-i="${i}"]`), sel = li.querySelector('input:checked'); li.querySelectorAll('.qzo').forEach((lb, j) => { lb.classList.toggle('qzok', j === q[2]); lb.classList.toggle('qzbad', !!sel && +sel.value === j && j !== q[2]); }); if (sel && +sel.value === q[2]) ok++; });
      box.querySelector('.ktres').innerHTML = `<b>${ok}/${b.kiem_tra.length}</b>`;
    });
    root.querySelectorAll('.wg').forEach(el => {
      const f = W[el.dataset.w]; if (!f) { el.innerHTML = `<p class="mu">[Hình tương tác "${esc(el.dataset.w)}" chưa có]</p>`; return; }
      let o = {}; try { o = el.dataset.o ? JSON.parse(el.dataset.o) : {}; } catch (e) { }
      try { const r = f(el, o); if (r && r.catch) r.catch(e => { console.error(e); el.innerHTML += `<p class="mu">Không tải được hình 3D (${esc(e.message || e)}).</p>`; }); } catch (e) { console.error(e); el.innerHTML = `<p class="err">Lỗi hình: ${esc(e.message)}</p>`; }
    });
  }
  window.KSLesson = { add, list, has, page, bind, widget: (n, f) => W[n] = f, three, scene3d, mat, slider, svg, esc, stopAll };
})();
