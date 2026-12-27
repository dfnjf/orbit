# Orbit — 产品预订落地页（GitHub Pages + Supabase）

一个可以直接放到 GitHub Pages 的产品官网预热页：访客留下邮箱完成预订，**邮箱只写入你自己的 Supabase 数据库，只有你能看到**；页面还支持中英切换、实时显示「已有 N 人预订」。

> 现在的产品名 "Orbit" 和所有文案都是占位内容，改成你的产品只需要编辑 `assets/js/i18n.js`（见文末「改成你的产品」）。
>
> **当前状态**：本仓库已接好 Supabase（`assets/js/config.js` 已填好项目地址、Publishable key 和仓库链接），代码已推送到 `https://github.com/dfnjf/orbit`，GitHub Pages 已开启（`main` / `(root)`），并绑定了自定义域名 **https://5h.ccwu.cc/**（仓库根目录 `CNAME`，已开启 Enforce HTTPS；`https://dfnjf.github.io/orbit/` 会自动 301 跳转到该域名）。下面第 1～3 步是给重新搭建或换项目时参考的完整流程。

---

## 它是怎么工作的

GitHub Pages 只能托管静态文件，不能存数据。所以收集邮箱靠的是 Supabase（免费云数据库）：

```
访客浏览器（静态页表单）
      │  POST /rest/v1/waitlist        ← 只允许写入
      ▼
Supabase 数据库  public.waitlist        ← 只有登录控制台的你能看到
      ▲
      │  在 Table Editor 里查看 / 导出 CSV
      └── 你（站长）
```

安全靠的是数据库规则，而不是藏起来的 key：

- 网页里的 `supabaseAnonKey` 是公开的，设计如此——它只有 `waitlist` 表的 **insert 权限**；
- 表开启了 RLS（行级安全），且没有任何 `select` 策略，所以匿名访客**读不到任何一行邮箱**；
- 页面上的「已有 N 人预订」来自一个只返回数字的数据库函数 `waitlist_count()`，不暴露邮箱。

## 文件结构

```
.
├── index.html              # 页面（结构 + 中英文案占位）
├── CNAME                   # 自定义域名 5h.ccwu.cc（由 GitHub Pages 写入）
├── assets/
│   ├── css/style.css       # 极简科技风样式，主题色集中在 :root 的 --accent
│   └── js/
│       ├── config.js       # ★ 你唯一需要改的配置：Supabase 地址、key、GitHub 链接
│       ├── i18n.js         # 中英文案（产品名、卖点、FAQ 都在这里改）
│       └── app.js          # 语言切换、表单提交、预订人数
├── supabase/schema.sql     # ★ 在 Supabase SQL Editor 里运行一次
└── README.md
```

---

## 上线步骤（约 15 分钟）

### 第 1 步：创建 Supabase 项目

1. 打开 <https://supabase.com>，用 GitHub 账号登录（免费档即可）。
2. **New project**：起个项目名，数据库密码点 Generate 生成并保存好，Region 选离你的用户近的（如 `Southeast Asia (Singapore)` 或 `Northeast Asia (Tokyo)`）。
3. 等 1～2 分钟项目初始化完成。

### 第 2 步：建表并开启权限

1. 左侧菜单 **SQL Editor** → **New query**。
2. 把 `supabase/schema.sql` 的全部内容粘贴进去 → 点 **Run**。
3. 看到 `Success. No rows returned` 即可。它会创建 `waitlist` 表、RLS 策略、去重约束和 `waitlist_count()` 函数，可重复运行。

### 第 3 步：把两个配置项填进 `assets/js/config.js`

在 Supabase 控制台 **Project Settings → API Keys**（旧版在 **API**）里找到：

| 控制台里的名字                                                         | 填到哪里              |
| --------------------------------------------------------------- | ----------------- |
| Project URL，形如 `https://abcdefghijkl.supabase.co`               | `supabaseUrl`     |
| `anon` `public` key，或新版 `Publishable key`（`sb_publishable_` 开头） | `supabaseAnonKey` |

```js
window.SITE_CONFIG = {
  supabaseUrl: "https://abcdefghijkl.supabase.co",
  supabaseAnonKey: "sb_publishable_xxxxxxxxxxxxxxxx",
  githubUrl: "https://github.com/你的用户名/仓库名"
};
```

> 安全提醒：`anon` / `Publishable key` 放在网页里是正常且安全的；**`service_role` / `Secret key` 绝对不能出现在这里或提交到仓库**。

### 第 4 步：本地预览并测试

直接双击 `index.html` 即可；或在本目录运行 `python -m http.server 8000`，打开 <http://localhost:8000>。

测试清单：

- [ ] 选择预订型号并输入自己的邮箱，点「立即预订」→ 提示预订成功
- [ ] 打开 Supabase **Table Editor → waitlist** → 能看到刚提交的邮箱、型号和 `created_at`
- [ ] 同一个邮箱再提交一次 → 提示「这个邮箱已经预订过了」
- [ ] 刷新页面 → 出现「已有 N 人预订」
- [ ] 右上角 `EN / 中文` 切换，所有文案跟着变
- [ ] 验证匿名读不到邮箱：在浏览器地址栏直接打开  
  `https://你的项目.supabase.co/rest/v1/waitlist?select=email`（带上 `apikey` 请求头访问）  
  应返回权限错误，而不是邮箱列表

### 第 5 步：推到 GitHub 并开启 Pages

```bash
git init
git add .
git commit -m "feat: product waitlist landing page"
git branch -M main
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

然后到仓库页面：**Settings → Pages → Build and deployment → Source 选 `Deploy from a branch` → Branch 选 `main` / `(root)` → Save**。

等 1～2 分钟，访问 `https://你的用户名.github.io/仓库名/`。把这个地址填进 `config.js` 的 `githubUrl` 对应的仓库链接即可。

> 仓库需要是 **Public** 才能用免费的 GitHub Pages。页面源码本身就是公开的，这没问题——key 本来就是公开的，邮箱在 Supabase 里。

### 第 6 步：查看预订邮箱（你的后台）

登录 Supabase 控制台 → **Table Editor → waitlist**：

- 表格按时间倒序查看全部预订邮箱，`model` 列即访客选择的预订型号；
- 右上角可 **Export → CSV** 导出；
- 或者在 **SQL Editor** 里执行：

```sql
select email, model, locale, created_at
from public.waitlist
order by created_at desc;
```

**不要**把邮箱列表截图或贴到公开场合；需要给同事看时用 Supabase 的邀请成员功能，而不是公开表格。

---

## 改成你的产品

| 想改什么              | 改哪里                                                                                                             |
| ----------------- | --------------------------------------------------------------------------------------------------------------- |
| 产品名               | `assets/js/i18n.js` 里全局搜索 `Orbit` 替换；`index.html` 的 `<title>`、`og:title`、`aria-label`、`noscript` 里的 Orbit 也一并替换 |
| 标题、副标题、卖点、路线图、FAQ | `assets/js/i18n.js` 的 `zh` 和 `en` 两份（key 要一致）                                                                   |
| 页面结构 / 增加截图区      | `index.html`，样式在 `assets/css/style.css`                                                                         |
| 主题色               | `assets/css/style.css` 顶部 `:root` 的 `--accent`、`--accent-2`（以及几处 `rgba(167,139,250,…)` 的光晕/描边色，可一并替换）           |
| 浏览器标签图标           | `index.html` `<head>` 里的 `rel="icon"`（现在是内联 SVG）                                                                |
| 收集字段（比如加「公司名」）    | 在 `supabase/schema.sql` 给表加列并 `grant insert (...)`，再在 `index.html` 表单和 `app.js` 的 `submitEmail` 里加上             |
| 预订型号选项           | `index.html` 里 `<select id="model">` 的 `<option>`（显示值与提交值都在这里）；增删型号时同步修改 `supabase/schema.sql` 的 `waitlist_model_valid` 约束，并在 Supabase 里重新执行那两条 `alter table` |

---

## 可选增强（按需再做）

- **每次有人预订就邮件/群消息通知你**：Supabase 控制台 → **Database → Webhooks**，给 `waitlist` 表的 `INSERT` 事件建一个 webhook，指向你的通知服务（飞书/钉钉/企业微信机器人中转、或 Resend 等邮件服务的入站地址）。不配也能用，只是要自己去控制台看。
- **防刷**：目前已内置隐藏蜜罐字段、邮箱格式校验、唯一约束。如果被恶意刷量，再在表单前加 Cloudflare Turnstile 人机验证（需要配合 Supabase Edge Function 校验 token）。
- **自定义域名**：本仓库已绑定 `5h.ccwu.cc`（Settings → Pages → Custom domain 填域名，仓库根目录生成 `CNAME`；在 DNSHE 控制台把 `5h.ccwu.cc` CNAME 到 `dfnjf.github.io`，DNS 校验通过后勾选 Enforce HTTPS）。以后换域名同理，并同步修改 `index.html` 里的 `canonical` 与 `og:url`。
- **国内访问**：GitHub Pages 在境内访问不稳定。如果主要面向国内用户，可以把同一份静态文件同步部署到 Cloudflare Pages 或腾讯云静态网站托管，收集后端仍然是 Supabase，不用改代码。
- **免费额度**：Supabase 免费档的数据库容量、休眠策略等以官网当期说明为准；收集邮箱这种量级通常绰绰有余。
