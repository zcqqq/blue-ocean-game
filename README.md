# 蓝海突围 · Blue Ocean Escape

一个基于**蓝海战略**（Blue Ocean Strategy）的中文网页经营模拟游戏：你接手一家在红海里亏损的小店，用 16 个月时间，通过剔除、减少、增加、创造（ERRC）等蓝海战略工具，把它做成一家"蓝海公司"——或者沉船。

🎮 **在线试玩**：https://blue-ocean-game.zhengchao-qqqqq.workers.dev

输入你自己的创业方向（奶茶店、健身房、剧本杀馆……），Cloudflare Workers AI 会现场生成该行业的巨头、竞品、招牌产品和剧情，并在每次决策后给出"毒舌投资人老周"的实时点评。

## 玩法与蓝海战略工具

- **战略布局图**（Strategy Canvas）：实时价值曲线，看你和巨头的差异化
- **ERRC 坐标格**：每个决策落在 剔除 / 减少 / 增加 / 创造 四象限
- **三层非客户**：中期分支事件，选择从哪一层非客户开辟新需求
- **六条路径**：随机事件对应"六脉神剑"的跨行业/跨买方链思考
- **大众价格走廊**：定价陷阱事件——定价过高会锁死需求，结局估值减半
- 参考了 BOSS、Capsim、Markstrat 等经典 MBA 模拟的机制：红海必败序章、季度董事会考核、竞争者模仿反击、延迟见效的投资

## 项目结构

```
blue-ocean-game.html      游戏本体（单文件 vanilla JS，无依赖）
blue-ocean-deploy/        Cloudflare 部署目录
├── wrangler.jsonc        Worker 配置（静态资源 + Workers AI 绑定）
├── src/index.js          后端：/api/theme（行业设定生成）、/api/quip（老周点评）
└── public/index.html     部署产物（由 blue-ocean-game.html 包装生成）
```

## 部署

需要 Cloudflare 账号（Workers AI 免费额度即可）：

```bash
cd blue-ocean-deploy
npx wrangler deploy
```

修改游戏后，将 `blue-ocean-game.html` 内容包上 `<!doctype html>` 头部写入 `public/index.html` 再部署。

AI 模型：`@cf/qwen/qwen3-30b-a3b-fp8`。

## 来源

内容取材自 MBA《蓝海战略》课程，大胆简化——游戏性优先于知识覆盖度。
