/* Lưu trữ cục bộ: IndexedDB (dự phòng localStorage). Toàn bộ dữ liệu là một đối tượng JSON. */
(function (root) {
  'use strict';
  const DB = 'kshan-phateco', STORE = 'kv', KEY = 'state';
  function open() { return new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function load() {
    try { const db = await open(); return await new Promise((res, rej) => { const t = db.transaction(STORE).objectStore(STORE).get(KEY); t.onsuccess = () => res(t.result || null); t.onerror = () => rej(t.error); }); }
    catch (e) { try { return JSON.parse(localStorage.getItem(DB) || 'null'); } catch (e2) { return null; } }
  }
  async function save(state) {
    try { const db = await open(); await new Promise((res, rej) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(JSON.parse(JSON.stringify(state)), KEY); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
    catch (e) { try { localStorage.setItem(DB, JSON.stringify(state)); } catch (e2) { console.error('Không lưu được', e2); throw e2; } }
  }
  async function clear() { try { const db = await open(); await new Promise(res => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).delete(KEY); tx.oncomplete = res; }); } catch (e) { } try { localStorage.removeItem(DB); } catch (e) { } }
  root.KSStore = { load, save, clear };
})(window);
