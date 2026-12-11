// content.js — ReadPilot 页内浮层面板（总结 / 翻译 / 答疑 / 生词）。
// 与 background 通信（runtime 消息）；AI 请求由 background 直连用户配置的 provider，
// 本脚本不接触 key、不存储任何数据到远程。纯本地 UI，无广告、无账号。
(() => {
  if (window.__readpilotInjected) return;
  window.__readpilotInjected = true;
  const api = (typeof browser !== 'undefined') ? browser : chrome;

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  // 面板 DOM
  const panel = document.createElement('div');
  panel.id = 'readpilot-panel';
  panel.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483000;width:320px;max-height:70vh;background:#ffffff;color:#111827;border:1px solid #d1d5db;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.18);font:13px/1.5 system-ui,Segoe UI,Arial,sans-serif;display:none;flex-direction:column;overflow:hidden';
  panel.innerHTML =
    '<div style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:#2563eb;color:#fff;font-weight:600">' +
      '<span>ReadPilot</span><button data-rp="close" style="margin-left:auto;background:none;border:0;color:#fff;cursor:pointer;font-size:16px">×</button></div>' +
    '<div style="padding:10px 12px;border-bottom:1px solid #e5e7eb;display:flex;gap:6px;flex-wrap:wrap">' +
      '<button data-rp="summary" style="flex:1;padding:6px;border:1px solid #d1d5db;border-radius:6px;background:#f9fafb;cursor:pointer">Summary</button>' +
      '<button data-rp="translate" style="flex:1;padding:6px;border:1px solid #d1d5db;border-radius:6px;background:#f9fafb;cursor:pointer">Translate</button>' +
      '<button data-rp="ask" style="flex:1;padding:6px;border:1px solid #d1d5db;border-radius:6px;background:#f9fafb;cursor:pointer">Ask</button>' +
    '</div>' +
    '<div style="padding:8px 12px;display:flex;gap:6px"><input data-rp="question" placeholder="Ask about this page\u2026" style="flex:1;padding:6px;border:1px solid #d1d5db;border-radius:6px" />' +
    '<button data-rp="go" style="padding:6px 10px;border:1px solid #d1d5db;border-radius:6px;background:#2563eb;color:#fff;cursor:pointer">Go</button></div>' +
    '<div style="padding:8px 12px;display:flex;gap:6px;align-items:center">' +
      '<span style="flex:1;color:#6b7280">Selection: <b data-rp="sel">none</b></span>' +
      '<button data-rp="saveword" style="padding:4px 8px;border:1px solid #d1d5db;border-radius:6px;background:#f9fafb;cursor:pointer">+ word</button></div>' +
    '<textarea data-rp="out" rows="8" readonly placeholder="Result appears here. Page text is sent only to the provider you configured." style="margin:0;padding:10px 12px;border:0;border-top:1px solid #e5e7eb;resize:vertical;background:#f9fafb;color:#111827;font:12px/1.5 system-ui,Segoe UI,Arial,sans-serif"></textarea>';

  document.documentElement.appendChild(panel);
  const q = (x) => panel.querySelector('[data-rp="' + x + '"]');

  function show(msg) { panel.style.display = 'flex'; q('out').value = msg || ''; }
  function getSel() { const s = window.getSelection(); return s ? s.toString().trim() : ''; }
  function getPageText() { return document.body ? document.body.innerText.slice(0, 8000) : ''; }
  function updateSel() { const s = getSel(); q('sel').textContent = s ? s.slice(0, 24) + (s.length > 24 ? '\u2026' : '') : 'none'; }

  async function run(kind, text) {
    q('out').value = 'Working\u2026';
    let prompt = 'Summarize the following text in 4-6 bullet points.';
    if (kind === 'translate') prompt = 'Translate the following text into English. Keep it concise.';
    if (kind === 'ask') prompt = 'Answer the following question about the page text, clearly and briefly.';
    const r = await api.runtime.sendMessage({ type: 'ai', prompt, text });
    show(r.ok ? r.text : r.error || 'Request failed.');
  }

  panel.addEventListener('click', async (e) => {
    const kind = e.target.getAttribute && e.target.getAttribute('data-rp');
    if (!kind) return;
    if (kind === 'close') { panel.style.display = 'none'; return; }
    if (kind === 'summary') { await run('summary', getSel() || getPageText()); return; }
    if (kind === 'translate') { await run('translate', getSel() || getPageText()); return; }
    if (kind === 'ask' || kind === 'go') { await run('ask', getPageText() + '\nQuestion: ' + (q('question').value || '')); return; }
    if (kind === 'saveword') {
      const w = getSel();
      const r = await api.runtime.sendMessage({ type: 'addWord', word: w });
      q('out').value = r.ok ? ('Saved to word book: ' + w) : (r.error || 'Nothing selected.');
    }
  });
  panel.querySelector('[data-rp="question"]').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); run('ask', getPageText() + '\nQuestion: ' + q('question').value); } });
  document.addEventListener('selectionchange', () => updateSel());

  // 消息（context menu / popup）触发
  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data || e.data.source !== 'readpilot') return;
    if (e.data.type === 'run') { show(); run(e.data.kind, e.data.text); }
    if (e.data.type === 'open') { show(); }
  });
  // popup 打开面板：监听 runtime 消息（popup → content）
  api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg && msg.type === 'openPanel') { show(); sendResponse && sendResponse({ ok: true }); }
  });
})();
