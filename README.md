# Boss Is Coming

一个面向 TikTok 流量的竖屏 H5 小游戏。当前版本是纯前端静态页面，不依赖后端或外网资源。

## 本地预览

直接用浏览器打开 `index.html` 即可。

## 当前玩法

- 每局 30 秒，玩家在 `Slack` 和 `Work` 之间切换。
- `Slack` 涨分快，但会提升风险，风险越高老板越容易突然出现。
- `Work` 可以降低风险，老板出现时及时装忙会获得更高分。
- 场景中会随机弹出办公室事件，包括 Coffee Boost、Report Pop-up、Client Ping、Deadline Rush。
- 处理 Client Ping 可以获得 Shield，Shield 能挡住一次被抓。
- 结算页会统计分数、最高连击、被抓次数和处理事件数，并能生成英文战绩图。
- `Copy Caption` 会生成适合 TikTok 发布的英文挑战文案；如果页面已经部署到 HTTPS，会自动附上当前链接。

## 文件结构

- `index.html`：英文游戏页面、社交分享 meta、移动端结构
- `styles.css`：竖屏样式、办公室场景、风险反馈和事件卡动画
- `game.js`：倒计时、风险系统、随机事件、老板出现、分数、结算、TikTok caption 和战绩图生成
- `assets/og-image.png`：TikTok/社交链接预览图
- `site.webmanifest`：移动端安装和主题色配置
- `TIKTOK_LAUNCH.md`：TikTok 发布清单、视频钩子和 caption 模板
- `deploy-static.md`：静态托管部署说明

## 上线建议

1. 先部署成 HTTPS 静态站。
2. 在 TikTok bio、link-in-bio 或广告落地页里放游戏链接。
3. 用短视频展示老板突然出现的瞬间，引导用户挑战分数。
4. 如需统计，在 `index.html` 里的 `analyticsEndpoint` 填入你自己的 HTTPS 接收地址。
5. 后续再加排行榜、声音、每日挑战和访问分析。
