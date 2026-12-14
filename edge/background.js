// background.js — ReadPilot MV3 服务工作线程
// 纯本地处理：AI 请求从扩展直连用户配置的 provider（Gemini），key 仅本地 storage，不上传；
// 无代理、无转售、无账号、无广告。兼容 Edge(Chromium) 与 Firefox：优先 browser.*，回退 chrome.*。
const api = (typeof browser !== 'undefined') ? browser : chrome;

const VERIFY_ENDPOINT = 'https://snapmark-license.463102527.workers.dev/verify';
const BUYOUT_LINK = 'https://snapmark-t3-checkout.pages.dev/?priceId=pri_01m9s32fv3p9dby0533aw4qd02';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
const FREE_DAILY = 3;

// —— key（仅本地 storage.local，不上传）——
async function getKey() { const d = await api.storage.local.get('rp_apiKey'); return (d && d.rp_apiKey) || ''; }

// —— Pro 状态（license 本地持久化 + 共享 Worker /verify）——
async function getPro() {
  const d = await api.storage.local.get(['rp_pro', 'rp_pro_key']);
  return { isPro: Boolean(d && d.rp_pro), key: (d && d.rp_pro_key) || null };
}

// —— Free 每日 3 次（本地计数，非严格）——
async function dailyCount() {
  const d = await api.storage.local.get('rp_daily');
  const today = new Date().toISOString().slice(0, 10);
  if (!d || !d.rp_daily || d.rp_daily.date !== today) return { date: today, count: 0 };
  return d.rp_daily;
}
async function bumpDaily() {
  const c = await dailyCount();
  const next = { date: c.date, count: c.count + 1 };
  await api.storage.local.set({ rp_daily: next });
  return next;
}

// —— AI：直连 Gemini（无代理；仅文本，无页面数据上传）——
async function ai(prompt, text) {
  const key = await getKey();
  if (!key) return { ok: false, error: 'No API key. Set it in ReadPilot options.' };
  const res = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt + '\n\n' + String(text).slice(0, 8000) }] }],
      generationConfig: { temperature: 0.3 }
    })
  });
  if (!res.ok) {
    let msg = 'Request failed (HTTP ' + res.status + ').';
    try { const b = await res.json(); msg = (b && b.error && b.error.message) || msg; } catch (e) {}
    return { ok: false, error: msg };
  }
  const body = await res.json();
  const textOut = (body && body.candidates && body.candidates[0] && body.candidates[0].content && body.candidates[0].content.parts || [])
    .map((p) => p.text || '').join('');
  return { ok: true, text: textOut };
}

// —— 生词本（本地 storage.local）——
async function getWords() { const d = await api.storage.local.get('rp_words'); return (d && d.rp_words) || []; }
async function addWord(word) {
  const w = String(word || '').trim();
  if (!w) return { ok: false, error: 'Empty word.' };
  const words = await getWords();
  if (words.some((x) => x.word === w)) return { ok: true, words };
  words.unshift({ word: w, at: new Date().toISOString().slice(0, 10) });
  await api.storage.local.set({ rp_words: words });
  return { ok: true, words };
}
async function removeWord(word) {
  const words = (await getWords()).filter((x) => x.word !== word);
  await api.storage.local.set({ rp_words: words });
  return { ok: true, words };
}
async function exportWords() {
  const words = await getWords();
  const url = URL.createObjectURL(new Blob([words.map((x) => x.word).join('\n')], { type: 'text/plain' }));
  await api.downloads.download({ url, filename: 'readpilot-wordbook.txt' });
  return { ok: true, count: words.length };
}

// —— context menu（页面选中 → 总结/翻译/答疑）——
api.runtime.onInstalled.addListener(() => {
  api.contextMenus.removeAll(() => {
    api.contextMenus.create({ id: 'rp_summary', title: 'ReadPilot: summarize selection', contexts: ['selection'] });
    api.contextMenus.create({ id: 'rp_translate', title: 'ReadPilot: translate selection', contexts: ['selection'] });
  });
});
api.contextMenus && api.contextMenus.onClicked && api.contextMenus.onClicked.addListener((info, tab) => {
  const sel = info.selectionText || '';
  if (!sel || !tab || !tab.id) return;
  const kind = info.menuItemId === 'rp_translate' ? 'translate' : 'summary';
  api.scripting.executeScript({
    target: { tabId: tab.id },
    func: (k, txt) => { window.postMessage({ source: 'readpilot', type: 'run', kind: k, text: txt }, '*'); },
    args: [kind, sel]
  }).catch(() => {});
});

// —— 消息路由 ——
api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    try {
      if (msg.type === 'ai') {
        const pro = await getPro();
        if (!pro.isPro) {
          const c = await dailyCount();
          if (c.count >= FREE_DAILY) {
            sendResponse({ ok: false, error: 'Free daily limit reached (' + FREE_DAILY + ' per day). Pro removes the limit.' });
            return;
          }
        }
        const r = await ai(msg.prompt || 'Answer clearly and briefly.', msg.text || '');
        if (r.ok) await bumpDaily();
        sendResponse(r);
      } else if (msg.type === 'openCheckout') {
        sendResponse({ ok: true, url: BUYOUT_LINK });
        api.tabs.create({ url: BUYOUT_LINK }).catch(() => {});
      } else if (msg.type === 'activateLicense') {
        const license = String((msg && msg.license) || '').trim();
        if (!license) { sendResponse({ ok: false, error: 'Enter your license key.' }); return; }
        try {
          const res = await fetch(VERIFY_ENDPOINT, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ license: license })
          });
          const data = await res.json();
          if (data && data.valid) {
            await api.storage.local.set({ rp_pro: true, rp_pro_key: license });
            sendResponse({ ok: true, plan: data.plan || null });
          } else {
            sendResponse({ ok: false, error: (data && data.error) || 'Invalid or expired license.' });
          }
        } catch (e) {
          sendResponse({ ok: false, error: 'Could not reach the license service: ' + ((e && e.message) || e) });
        }
      } else if (msg.type === 'getPro') {
        sendResponse(await getPro());
      } else if (msg.type === 'getDaily') {
        sendResponse(await dailyCount());
      } else if (msg.type === 'getWords') {
        sendResponse({ ok: true, words: await getWords() });
      } else if (msg.type === 'addWord') {
        sendResponse(await addWord(msg.word));
      } else if (msg.type === 'removeWord') {
        sendResponse(await removeWord(msg.word));
      } else if (msg.type === 'exportWords') {
        sendResponse(await exportWords());
      } else {
        sendResponse({ ok: false, error: 'Unknown message' });
      }
    } catch (e) {
      sendResponse({ ok: false, error: e && e.message ? e.message : String(e) });
    }
  })();
  return true;
});
