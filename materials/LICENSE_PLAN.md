# ReadPilot Pro · License 接线说明（Paddle Billing，$12.99 买断）

> 状态：**priceId 未建**（用户 Paddle 尚未建第 13 批 6 款产品）。本版按「coming soon disabled」口径装配（照 W61 前状态）；接线待用户建 Paddle 后按 W61 模式补。

## 定价
- Pro = $12.99 one-time（买断），无订阅、无续费。
- Free = 每日 3 次 AI；Pro = 无限 AI + 生词本无限 + 导出。

## 接线步骤（待 Paddle 建品后）
1. 用户建 Paddle 产品 → 记 `pri_...`（priceId）。
2. 扩展按 W61 模式接：共享结账页 `https://snapmark-t3-checkout.pages.dev/?priceId=<id>` 或 Paddle overlay；激活=粘贴 key → `snapmark-license.../verify` → `storage.local rp_pro_until`。
3. `background.js` 的 `getPro()` 当前恒返回 `{isPro:false}`；接线后改读本地 Pro 状态（照既有扩展模式）。
4. `popup.html` 的 `#btn-upgrade` 去掉 disabled + title；点击 → openCheckout。

## 注意
- 不做凭证类动作；平台费用/审核以官方为准；本机连不上 `*.workers.dev`，激活校验需用户侧实测。
