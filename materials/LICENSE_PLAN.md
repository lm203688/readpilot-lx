# ReadPilot Pro · License 接线说明（Paddle Billing，$12.99 买断）

> 状态：**已接线**（W61 模式）。Paddle 产品已建，priceId `pri_01m9s32fv3p9dby0533aw4qd02`；扩展内「Upgrade to Pro」打开共享结账页，激活=粘贴 key → `snapmark-license.../verify` → `storage.local rp_pro`。

## 定价
- Pro = $12.99 one-time（买断），无订阅、无续费。
- Free = 每日 3 次 AI；Pro = 无限 AI + 生词本无限 + 导出。

## 已接线（W61 模式）
1. `background.js`：`getPro()` 读 `storage.local rp_pro/rp_pro_key`（不再恒 false）；`openCheckout` → `tabs.create(BUYOUT_LINK)`；`activateLicense` → POST `/verify` → 成功写 `rp_pro=true`。
2. `popup.html`：`#btn-upgrade` 已启用（无 disabled/title），点击 → openCheckout。
3. `options.html`：Pro license 卡片（Buy / license key / Activate + status）。
4. 共享结账页：`https://snapmark-t3-checkout.pages.dev/?priceId=pri_01m9s32fv3p9dby0533aw4qd02`。

## 注意
- 不做凭证类动作；平台费用/审核以官方为准；本机连不上 `*.workers.dev`，激活校验需用户侧实测。
