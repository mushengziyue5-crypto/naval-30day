# Naval 30天知识体系 · 公众号自动发布

每天自动生成 Naval Ravikant 知识卡图片，并发布到微信公众号。

---

## 🚀 一次性部署，永久自动运行

### 第一步：上传到 GitHub

1. 打开 [github.com](https://github.com) 注册/登录账号
2. 点击右上角 **「+」→「New repository」**
3. 仓库名填 `naval-30days`，选 **Private（私有）**，点击创建
4. 把这个项目文件夹上传上去
   - 方法A（推荐）：下载 [GitHub Desktop](https://desktop.github.com/)，拖入文件夹上传
   - 方法B：网页上传（点击「uploading an existing file」）

### 第二步：设置公众号密钥（Secrets）

1. 在 GitHub 仓库页面，点击 **「Settings」→「Secrets and variables」→「Actions」**
2. 点击 **「New repository secret」**，逐个添加以下三项：

| Secret 名称 | 填写内容 |
|------------|---------|
| `WECHAT_APPID` | 公众号的 AppID |
| `WECHAT_APPSECRET` | 公众号的 AppSecret |
| `START_DATE` | 课程开始日期，格式 `2025-06-01` |

> 公众号后台 → 「设置与开发」→「基本配置」可以找到 AppID 和 AppSecret

### 第三步：测试运行

1. 在仓库页面点击 **「Actions」** 标签
2. 左侧选择 **「每日发布 Naval 知识卡」**
3. 点击 **「Run workflow」→「Run workflow」** 手动触发一次
4. 等待 2-3 分钟，看到绿色✅表示成功

### 第四步：等待自动运行

设置完成后，**每天早上 8:00（北京时间）** 自动：
1. 计算今天是课程第几天
2. 生成当天的所有图片
3. 上传到公众号素材库
4. 创建图文并自动发布

---

## 📅 课程内容安排

| 周次 | 主题 | 天数 |
|-----|------|------|
| 第一周 | 💰 财富的本质 | Day 1–7 |
| 第二周 | 🔧 杠杆与技能 | Day 8–14 |
| 第三周 | 🧠 心智与判断力 | Day 15–21 |
| 第四周 | ☯️ 幸福与内心平静 | Day 22–28 |
| 收尾 | 🚀 整合与出发 | Day 29–30 |

---

## 🛠️ 本地测试（可选）

如果想在本地测试生成效果：

```bash
# 安装依赖
npm install
npx playwright install chromium

# 只生成图片，不上传（测试用）
npm run test-day 1    # 生成第1天的图片

# 完整流程（需要先设置环境变量）
export WECHAT_APPID=你的AppID
export WECHAT_APPSECRET=你的AppSecret
export START_DATE=2025-06-01
npm start
```

---

## ❓ 常见问题

**Q：公众号需要什么类型？**
A：订阅号或服务号均可，需要完成微信认证才能使用群发接口。

**Q：图片每天都不一样吗？**
A：是的，按 START_DATE 起每天自动推进一天，Day1→Day2→...→Day30。

**Q：30天后怎么办？**
A：脚本会自动停止，不会重复发送。你可以修改 content.js 添加更多内容。

**Q：能改发布时间吗？**
A：修改 `.github/workflows/daily.yml` 中的 `cron: '0 0 * * *'`。
   格式：`分 时 日 月 周`（UTC时间）。
   例如北京时间20:00发布 = UTC 12:00 = `0 12 * * *`

---

## 📁 项目结构

```
naval-30days/
├── .github/
│   └── workflows/
│       └── daily.yml      ← GitHub Actions 定时任务
├── src/
│   ├── content.js         ← 30天全部内容数据
│   ├── template.js        ← HTML卡片生成器
│   ├── generate.js        ← Playwright截图
│   ├── wechat.js          ← 微信公众号API
│   └── index.js           ← 主入口
├── output/                ← 生成的图片（自动创建）
├── package.json
└── README.md
```
