// popup.js — ReadPilot popup：入口 + Free/Pro 状态 + 生词本
const api = (typeof browser !== 'undefined') ? browser : chrome;

async function getActiveTab() {
  const tabs = await api.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}
function send(tab, msg) { return api.tabs.sendMessage(tab.id, msg).catch(() => ({})); }

async function refresh() {
  const pro = await api.runtime.sendMessage({ type: 'getPro' });
  const daily = await api.runtime.sendMessage({ type: 'getDaily' });
  const words = await api.runtime.sendMessage({ type: 'getWords' });
  document.getElementById('plan').textContent = pro.isPro ? '\u2014 Pro' : '\u2014 Free';
  document.getElementById('daily').textContent = pro.isPro
    ? 'Unlimited AI (Pro).'
    : 'AI left today: ' + Math.max(0, 3 - (daily.count || 0)) + ' of 3.';
  const box = document.getElementById('words');
  if (words && words.words && words.words.length) {
    box.innerHTML = words.words.map((w) => '<span class="chip">' + w.word.replace(/[<>&"']/g, '') + '</span>').join(' ');
    document.getElementById('btn-export').disabled = false;
  } else {
    box.innerHTML = '<span class="muted">Empty.</span>';
    document.getElementById('btn-export').disabled = true;
  }
}

async function openPanel(kind, text) {
  const tab = await getActiveTab();
  if (!tab || !tab.id) return;
  await send(tab, { type: 'openPanel' });
  if (kind) {
    await api.scripting.executeScript({ target: { tabId: tab.id }, func: (k, t) => {
      window.postMessage({ source: 'readpilot', type: 'run', kind: k, text: t }, '*');
    }, args: [kind, text || ''] }).catch(() => {});
  }
}

document.getElementById('btn-summary').addEventListener('click', async () => {
  const tab = await getActiveTab();
  if (!tab || !tab.id) return;
  const r = await api.scripting.executeScript({ target: { tabId: tab.id }, func: () => document.body ? document.body.innerText.slice(0, 8000) : '' }).catch(() => []);
  openPanel('summary', (r && r[0] && r[0].result) || '');
  window.close();
});
document.getElementById('btn-translate').addEventListener('click', async () => {
  const tab = await getActiveTab();
  if (!tab || !tab.id) return;
  const r = await api.scripting.executeScript({ target: { tabId: tab.id }, func: () => window.getSelection ? window.getSelection().toString() : '' }).catch(() => []);
  openPanel('translate', (r && r[0] && r[0].result) || '');
  window.close();
});
document.getElementById('btn-ask').addEventListener('click', async () => { await openPanel('ask'); window.close(); });
document.getElementById('btn-open').addEventListener('click', async () => { await openPanel(); window.close(); });
document.getElementById('btn-options').addEventListener('click', () => api.runtime.openOptionsPage());
document.getElementById('btn-export').addEventListener('click', async () => { await api.runtime.sendMessage({ type: 'exportWords' }); });
document.getElementById('btn-upgrade').addEventListener('click', () => api.runtime.sendMessage({ type: 'openCheckout' }));

refresh();
