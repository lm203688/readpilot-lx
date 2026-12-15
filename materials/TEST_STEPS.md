# ReadPilot 手动测试步骤（本地，人执行）

> 扩展需本地加载：Edge 访问 edge://extensions → 开发人员模式 → 加载解压缩的扩展 → 选 `edge/`；Firefox 访问 about:debugging → 临时载入附加组件 → 选 `firefox/manifest.json`。

1. 打开任一长文网页（如维基百科）→ 点工具栏 ReadPilot → 弹 popup 显示 Free + AI 剩余 3。
2. 「Summarize page」→ 页内面板打开并显示要点（需 options 里已填有效 Gemini key）。
3. 选中一段文字 → popup「Translate selection」→ 显示译文。
4. 选中一个词 → 面板「+ word」→ word book 出现该词；popup「Export words」下载 readpilot-wordbook.txt。
5. 右键选中文字 → 菜单「ReadPilot: summarize selection」→ 面板出结果。
6. 连用 4 次 AI → 第 4 次报「Free daily limit reached」。
7. options 页：填无效 key → Test 报「Key rejected」；清空 key → 保存 → AI 报「No API key」。
8. 升级按钮显示「Upgrade to Pro ($12.99)」，点击后打开共享结账页（snapmark-t3-checkout.pages.dev，含 priceId pri_01m9s32fv3p9dby0533aw4qd02）；结账后到 options 页粘贴 license key → Activate → 显示「Pro is active」，Free 每日限制解除。
