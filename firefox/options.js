// options.js — ReadPilot 设置：BYOK（key 仅本地 storage，不上传）+ 连通测试
const api = (typeof browser !== 'undefined') ? browser : chrome;

async function load() {
  const d = await api.storage.local.get('rp_apiKey');
  document.getElementById('key').value = (d && d.rp_apiKey) || '';
}
document.getElementById('save').addEventListener('click', async () => {
  const v = document.getElementById('key').value.trim();
  await api.storage.local.set({ rp_apiKey: v });
  const s = document.getElementById('status');
  s.textContent = v ? 'Saved. The key stays on your device.' : 'Key cleared.';
  s.className = 'ok';
});
document.getElementById('test').addEventListener('click', async () => {
  const key = document.getElementById('key').value.trim();
  const s = document.getElementById('status');
  if (!key) { s.textContent = 'Enter an API key first.'; s.className = 'err'; return; }
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'ping' }] }], generationConfig: { maxOutputTokens: 1 } })
    });
    if (res.ok) { s.textContent = 'Connected \u2014 key is valid.'; s.className = 'ok'; }
    else { s.textContent = 'Key rejected (HTTP ' + res.status + ').'; s.className = 'err'; }
  } catch (e) {
    s.textContent = 'Network error \u2014 check your connection.'; s.className = 'err';
  }
});
load();

// ---- Pro license: one-time purchase + shared license Worker ----
const buyBtn = document.getElementById('buy');
const activateBtn = document.getElementById('activate');
const licenseInput = document.getElementById('license');
const licenseStatus = document.getElementById('license-status');

buyBtn.addEventListener('click', () => api.runtime.sendMessage({ type: 'openCheckout' }));
activateBtn.addEventListener('click', async () => {
  const key = (licenseInput.value || '').trim();
  licenseStatus.textContent = 'Checking…';
  const r = await api.runtime.sendMessage({ type: 'activateLicense', license: key });
  licenseStatus.textContent = r && r.ok
    ? ('\u2705 Pro is active. Plan: ' + (r.plan || 'lifetime'))
    : ('\u274C ' + ((r && r.error) || 'Activation failed.'));
});
api.runtime.sendMessage({ type: 'getPro' }).then((p) => {
  if (p && p.isPro) {
    licenseStatus.textContent = '\u2705 Pro is active.';
    activateBtn.disabled = true;
  }
});
