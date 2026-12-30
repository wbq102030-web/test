# 焦虑人格测试

20 道四选一情境题，覆盖职业错配、AI 追赶、努力回报和结果比较，生成八种应对画像之一。测试用于自我观察，未经临床验证。

直接打开 `index.html` 即可体验。答完后可以选择男性、女性或随机呈现的角色画像。选择只影响插画，不影响计分，也不会上传或保存身份信息。

结果页包含人格解读、优势与盲点、行动建议，并可生成分享图或无字壁纸。页面适配手机，文字区域使用深色底以保持清晰。

## 内容与计分

题目位于 `index.html` 的 `rows`，人格文案位于 `types`，选项编码位于 `mapped`。每个选择给主要倾向加 3 分，给相关倾向加 1 分。各倾向按该项理论最高分换算为 0–100 分，结果以八轴多边形展示。最高分作为主画像，同分时参考原始分与最近的选择。

倾向词与计分规则位于 `src/response-profile.js`，运行 `python scripts/sync-profile.py` 同步到页面。

深度分析和练习可编辑 `src/experience-details.js`，运行 `python scripts/sync-details.py` 同步到页面。

## 画像与背景

16 张竖版画像和背景位于 `assets/immersive/`。总览位于 `assets/immersive-preview.png`。画像分辨率为 720 × 1280，分享图导出为 1080 × 1920。

`scripts/generate_immersive.py` 使用本地 1.1Z Image Turbo 工作流的模型与采样设置，通过 ComfyUI 核心节点生成缺失图片。需要 ComfyUI 在 8188 端口运行及 Pillow。运行 `python scripts/embed-immersive.py` 将图片内嵌到网页，运行 `python scripts/immersive_sheet.py` 更新总览。

## 发布

`npm run build` 生成 `dist/index.html`。也可运行 `node scripts/build-single.js` 或 `node scripts/build-deploy.js`。图片已内嵌，发布文件可独立运行。

`src/`、`data/` 中部分文件和旧版脚本保留为历史版本。
