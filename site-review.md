# 作品集评审 — 2026-10-26

**评审对象：** `/Users/jacky/Documents/DIY/website` 的当前工作区（未提交改动也计入）
**评审范围：** 首页 7 个区块、站点菜单、3 个可玩游戏、5 个项目 case study、`/original/` 非回归检查
**构建/测试基线：** `npm test` **172/172 pass**；`npm run build` 成功
**浏览器：** Google Chrome **155.0.8059.85 headless**；1440×900 / 768×1024 / 390×844；另查 reduced-motion 与 no-JS
**截图：** `review-shots/`，共 80 张（37 MB）；每个问题下方都给到文件名
**本轮没有修改任何业务代码、没有 commit、没有 push、没有部署。**

> **文件名说明：** 根目录已有 `HANDOFF.md`。本机是大小写不敏感的 APFS，`handoff.md` 与 `HANDOFF.md` 是同一个 inode，直接创建会覆盖 102 KB 的现有交接日志。为了不违反“不要覆盖根目录的 HANDOFF.md”，本次交接卡写为 **[handoff-review.md](handoff-review.md)**，内容就是用户要求的 task cards。

> **复核提醒：** 用户说 `review-shots/` 已在 `.gitignore`，但当前 `.gitignore` **没有** `/review-shots/`。这 80 张截图现在是 untracked；提交前请先加一行，否则会误提交 37 MB 的评审素材。

---

## 1. 一句话总评

**视觉上已经是一个可信、辨识度很高的 Persona 4 作品集；但作为求职页面，它先让人记住黄色电视和缎带，再让人记住“我是谁、做过什么、能证明什么”。把首屏的定位和项目证据提前、把移动端交互收紧，收益会远大于再加一层 CRT。**

更具体地说：Persona 的“样”已经立住了，三个 demo 也真的能玩；现在最该补的是招聘方在 10 秒内需要的那条证据链，以及移动端“这个页面是给手机用的”这层照顾。

---

## 2. 做得好的 3 点

### 2.1 它不是“套了黄色滤镜的普通作品集”，而是有明确的 Persona 视觉语法

- Hero 的天空/黄场/圆环/花朵/CRT 横向扫描线是一套完整的 P4G 海报构图，不是素材拼贴。
- 菜单用垂直彩色缎带做转场，游戏页用 CRT 电视柜，项目卡用 `FILE 01` + 倾斜贴纸，Experience 用 P4G save/load 盘面，404 用对话面板。
- 这些元素在 `/original/` 中都不存在，说明它们是 Persona 层新增的，而不是原设计换色。
- 支撑文件：`templates/persona/render.mjs`、`assets/themes/persona/style.css`、`assets/themes/persona/hero-poster.css`、`assets/themes/persona/tv-frame.css`、`assets/themes/persona/experience-save-menu.css`。

**结论：这是“刻意设计过的 Persona 同人界面”，不是“AI 生成的黄蓝网页”。**

### 2.2 三个 demo 是真能玩的，不是视频或假按钮；状态也完整

我实际完成了：

- Laser：点击 `START GAME` → 进入 `ready`；键盘 `ArrowDown` 把选中镜片从 `1 / 13` 改到 `2 / 13`；触摸 `Next mirror` 改到 `3 / 13`；暂停后出现 `RESUME`。
- Donkey Kong：点击 Start 进入 `Running`；`Paused` 状态和 `Game paused.` 消息正常；触摸 Jump 不报错。
- IMU Sandbox：点击 `START SANDBOX` → WebGL 渲染器启动；触摸 `Wind` 后 `aria-pressed="true"`，读数切成 `Wind`；Pause 后 overlay 出现，`data-simulation-paused="true"`。
- 三个游戏都覆盖了 `start → playing → paused → resume`。
- 故意屏蔽 Laser 的模块请求后，失败态能显示 `RELOAD TO RETRY` + `The game could not load. Reload the page to try again.`，不是静默失败。

**结论：demo 的完成度足以支撑“前端能力”这条主张，尤其 TV frame + 键盘/触屏双路径 + 失败态。**

### 2.3 Case study 的证据强度和移动端阅读性都不错

- RF 和 APS380 都有 `Role / Team / Timeline / Tools / My contribution / Result`，不是“我参与了一个项目”的空话。
- RF 的 `18 dB`、`≈100 kHz`、`33.75 dB conversion loss`；APS380 的 `10 Hz`、`≈100 ms`、`30–60 cm`、`150–200 ms/frame` 都是可被面试追问的具体数字。
- 390px 下正文为 **16px / 28px line-height**，配图有 alt、caption 和 `loading="lazy"`；没发现横向溢出。
- 标题层级：每个页面一个 `h1`，正文 `h2`，无跳级；AX tree 中没有未命名控件，也没有缺 alt 的内容图。
- 截图：[rf-receiver-390-full.png](review-shots/rf-receiver-390-full.png)、[aps380-390-full.png](review-shots/aps380-390-full.png)。

**结论：项目文章本身已经比多数本科生作品集更可信；问题在“怎么被看见”，不在“写得真不真”。**

---

## 3. 招聘方视角：10 秒测试

当前首屏实际读到的顺序是：

1. **Jiawei (Jacky) Ye** — 记住了名字。
2. **Hardware & Software Engineer** — 泛化职业名；和页面 title 里的 “Computer Engineering Student” 不一致。
3. **Get in touch / View resume / Explore projects** — 行动路径清楚。
4. **JY 大字 + 日期 HUD + 黄色圆环** — 视觉记忆点强。
5. **没有**：U of T、Class of 2028、Toronto/Shanghai、可合法工作的身份/PEY 状态、3 个 playable demos、任何项目名或数字。

到第一个项目卡出现之前，桌面端滚动了约 **6.1k px（≈6.8 个视口）**；手机端约 **5.5k px（≈6.5 个视口）**。虽然 Hero 有 `Explore projects` 锚点，但“不点击、只扫一眼”的招聘方拿不到任何项目证据。

**这条不是“设计不好看”，而是 10 秒内没有完成“本科生 + 能做什么 + 强在哪”的闭环。**

---

## 4. Persona 4G / 4R 还原度：哪些成立，哪些只是“像”，哪些跑偏

| 区块 | 判断 | 依据 | 建议 |
|---|---|---|---|
| Hero | **成立，强** | 黄/青天空、白色描边、圆环、花朵、CRT 纹理、JY 大字；P4G 海报式构图 | 保留。只补一条招聘信息，不要拆构图 |
| 菜单 | **成立，强** | 垂直彩色缎带、选中的字放大、描述 line、Esc 开合 | 保留；移动端把 34px 行高抬到 44px |
| Education | **成立，强** | P4R Special 式衬线背景字、青色下划线、琥珀框、Dean's Honour List chip | 保留；目前是全站最完整的 P4R 区块之一 |
| Experience | **强，但产品上误伤** | save/load 盘面、公司 disc mark、选中黑带；但 6 条经历只展开 1 条，且写着 `TO BE CONTINUED...` | 保留机制，增加“可见的角色索引/计数”，不要拆掉 save 菜单 |
| Projects | **成立，强** | `FILE 01`、倾斜 chip、Play 贴纸、黑底信息板、Config 风筛选 | 保留；项目证据需要更早出现 |
| Skills | **只是“像”** | 6 个等宽黑卡片 + 线性图标 + 双列 chip，像通用 dark dashboard；P4 参考里的核心是横向 row / selected band / 右对齐 value | 若要继续加码：改成 Config 式横向 row，选中行反白，不要 6 张同权卡 |
| Contact | **跑偏明显** | 黄底 + 重复 pill 纹理 + 4 个圆形 icon 列表；除了颜色和字体，几乎没有 P4 的版式语法 | 用 dialogue box / name plate / TV 下方信息条重做，而不是继续加 icon |
| Case study | **有意降噪，可接受** | 长文阅读优先，图片圆角 + 正常 caption；比页面其他区块“安静” | 保持可读性；把圆角收小、caption 用 wide italic，能更贴 P4 而不牺牲阅读 |
| 404 | **成立，强** | 对话面板、橙色 `404` 页签、`Return home` chip | 保留 |

**P4R 的占比：** 约 85% 是 P4G 的黄/青/电视/缎带；P4R 的衬线大字、CRT 角色页、Circuit card 主要集中在 About/Education。Skills 和 Contact 仍像“P4G 配色的通用组件”，这是最明显的风格断层。

---

## 5. 问题清单

### 5.1 P0 — 阻断/严重

**没有发现 P0。**

所有主路由可访问；三个 demo 都能启动、暂停、恢复；没有 console error、失败请求或横向溢出；`/original/` 未被修改。

---

### 5.2 P1 — 明显影响体验 / 招聘方判断

| # | 位置 | 现象 | 为什么是问题 | 改法 | 截图 |
|---|---|---|---|---|---|
| P1-1 | Hero：`_data/content.yml` 的 `hero.role`（L80）与 `.hero-reference-copy` | 首屏写 **Hardware & Software Engineer**；页面 title/About 写 **Computer Engineering Student**；没有学校、毕业年份、地点、求职方向 | 本科生 vs 职业工程师的定位模糊；中国/加拿大招聘方都要快速判断“学生/应届/可实习/在哪个城市”；和 target AI/software 岗位也不完全对齐 | 改成 `Computer Engineering @ U of T · Embedded + AI Software`；加一条 12–14px 的 meta：`Class of 2028 · Toronto / Shanghai · 3 playable demos`；保留三个 CTA。不要用“Engineer”盖掉学生身份 | [home-1440-hero.png](review-shots/home-1440-hero.png)、[home-390-hero.png](review-shots/home-390-hero.png) |
| P1-2 | 首页顺序：`#home → #about → #education → #skills → #experience → #projects` | 第一个项目卡在 1440 约 **6.1k px**、390 约 **5.5k px** 处才出现；首屏没有任何项目名、数字或 demo 证据 | “作品集”的核心证据出现得太晚；不点 `Explore projects` 的招聘方只看到介绍和经历，看不到最强的三个 demo | 在 Hero CTA 下加一条“3 playable demos / 62k QA episodes / 18 dB RF”的证据条；或把 `#projects` 移到 `#about` 之后。两者选一，不要同时加两层 | [home-1440-experience.png](review-shots/home-1440-experience.png)、[home-1440-projects.png](review-shots/home-1440-projects.png) |
| P1-3 | `#experience`：`.experience-save-option[aria-selected="true"]` 与 `_data/content.yml` 的 `continued_label`（L164） | 6 条经历中只有 1 条完整展开；其余在上下三角后面；顶部写着 `TO BE CONTINUED...`；390px 下选中条只显示第一条 summary | 招聘方不一定会按上下键；`TO BE CONTINUED...` 会被读成“未完成”；最强经历（Neoteai）有内容，但 Tencent/BesTV 被藏起来了 | 保留 save 菜单，增加一个始终可见的 compact index：`Neoteai · Tencent 2025 · BesTV · Tencent 2024 · Bilibili · Damrey`；把 `continued_label` 改成 `5 ROLES · USE ↑↓` 或 `MORE ROLES ↑↓`。不需要拆掉选中黑带 | [home-1440-experience.png](review-shots/home-1440-experience.png)、[home-390-experience.png](review-shots/home-390-experience.png) |
| P1-4 | `assets/themes/persona/game-start.js` L13–L28；IMU 的 `.imu-demo-section` | **CLS 0.3394**（1440 与 768 都复现）；layout shift 发生在首屏后约 62ms，TV 壳/暂停按钮插入后整段内容下移 | 0.339 是“poor”级 CLS；用户会看到页面跳一下，Core Web Vitals 也会记一笔 | 把 `.persona-tv` 壳/暂停按钮在构建时服务端渲染，JS 只加 Start overlay；若短期不能改结构，先给 `.imu-demo-section` 一个与最终高度一致的 min-height（1440 实测约 720px）并用 `contain: layout` 验证 | [imu-sandbox-1440-start.png](review-shots/imu-sandbox-1440-start.png) |
| P1-5 | 手机端游戏页：`.game-keyboard-help`（`templates/persona/render.mjs` L17–L20 生成） | 390px 下默认打开，显示 `↑↓ Select / ←→ Rotate / Space Pause / R Reset`；没有触摸说明；占了约 150–175px | 手机用户没有这些键；提示与实际可点的圆钮不对应，还把游戏/状态挤出首屏 | 在 `(hover: none) and (pointer: coarse)` 下隐藏 keyboard-only 行，显示 touch legend，例如 `Tap ↑ ↓ to choose · ↺ ↻ to rotate · round buttons to pause/reset`；或在 touch 设备上默认收起 | [laser-390-playing.png](review-shots/laser-390-playing.png)、[donkey-kong-390-playing.png](review-shots/donkey-kong-390-playing.png) |
| P1-6 | 多个可点目标 | `.project-demo-link` 高 **39.9px**；`.source-link` 高 **25.5px**；case study 协作者链接高 **20.3px**；`.contact-link-row` 高 **41.8px**；移动菜单链接高 **34.1px**；HUD `Esc Menu` 高 **40.4px** | 手机上主 CTA、源码、协作者、菜单都偏小；部分低于 WCAG 2.5.8 的 24×24 最低值，也低于 44px 最佳实践。此前 SITE-REVIEW 的 I4 仍是 Open | 统一 `min-height: 44px` + `display:inline-flex; align-items:center`；移动菜单 `padding-block:.5rem`；不要只放大图标不放大 hit area | [menu-390.png](review-shots/menu-390.png)、[home-390-projects.png](review-shots/home-390-projects.png)、[rf-receiver-390-full.png](review-shots/rf-receiver-390-full.png) |
| P1-7 | Case study 图片：`_layouts/project_case_study.html` L14；RF/APS 文章图 | 390px 首屏 RF 冷加载 **818 KB**；hero 文件是 **1600×1200 / 243 KB**，显示约 358px 宽；页面没有任何 `srcset`；APS 也在 607 KB | 手机下载了桌面尺寸的图片；案例页是招聘方最可能停留的长文，首屏却背着 800 KB | 给 hero 和正文图生成 `480/800/1200/1600` 的 `srcset`，`sizes="(min-width:900px) 1180px, calc(100vw - 32px)"`；hero 移动端切 800 或 1200；下方图片保持 `loading="lazy"`。Build 已会打 hash，扩展同一套资源管线即可 | [rf-receiver-390-full.png](review-shots/rf-receiver-390-full.png)、[aps380-390-full.png](review-shots/aps380-390-full.png) |

#### P1-1 建议 diff（最小改动）

```diff
 hero:
   name: "Jiawei (Jacky) Ye"
-  role: "Hardware & Software Engineer"
+  role: "Computer Engineering @ U of T · Embedded + AI Software"
```
再加一行首屏 meta（需要新增 DOM，属于 30 分钟级别的小改）：
```html
<p class="hero-meta">Class of 2028 · Toronto / Shanghai · 3 playable demos</p>
```
样式上不要用新的黄色/白色；用现有 `--palette-olive` 或 `--palette-black`，保持 day/night 色板不变。

#### P1-3 的约束

`TO BE CONTINUED...` 本身是 P4G save 菜单的刻意梗，**不要把它当普通文案删掉**。要改的是“只有一条可见”的信息架构：保留梗，补一个 compact index 或 role count。若只做 30 分钟，先把 `continued_label` 改成 `5 ROLES · ↑↓`，并在 Experience 标题旁加一行 `6 entries · 2022–2026`。

#### P1-6 的 CSS 示例

```css
body.persona-design #projects .project-content .project-demo-link,
body.persona-design #projects .project-content .source-link,
body.persona-design #contact .contact-link-row,
body.persona-design .case-study-collaborators a {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
}

@media (max-width: 899px) {
  body.persona-design #site-navigation a {
    min-height: 44px;
    padding-block: 0.5rem;
  }
  body.persona-design .persona-hud .hud-menu-toggle {
    min-height: 44px;
  }
}
```

注意：`.source-link` 目前是行内文字，改成 `inline-flex` 后可能影响同一行的 baseline；改完要重拍 `home-390-projects.png` 和 `rf-receiver-390-full.png`。

#### P1-7 的资源管线建议

RF 已经有 `pcb_manufacturing-1200.webp`（106 KB）；至少可以立即在 390px 用 1200 版本，而不是 1600 版本。更完整的做法是在 `tools/preview-build.mjs` 里为 case study 的 `hero_image` 和正文 `<img>` 生成 480/800/1200 三档，输出 `srcset`。预计新增构建步骤 4–6h，不引入运行时依赖。

---

### 5.3 P2 — 锦上添花 / 内容与工程债

| # | 位置 | 现象 | 为什么是问题 | 改法 | 截图 |
|---|---|---|---|---|---|
| P2-1 | Contact：`_data/content.yml` L409–L412；`#contact .contact-link-row` | 邮箱是 `jiawei.ye@mail.utoronto.ca`（毕业后会失效）；LinkedIn 显示为泛化的 “LinkedIn profile”；没有 Toronto/Shanghai、工作许可/PEY 状态 | 联系方式是招聘方的最后一步；大学邮箱过期会直接丢机会；加拿大雇主还需要知道工作资格/地点 | 换成长期邮箱（或 alias）；显示 `linkedin.com/in/jiawei-ye`；加一行 `Toronto, ON · open to 2027 PEY / new-grad roles`。内容由 owner 确认，不要自行编造身份 | [home-390-contact.png](review-shots/home-390-contact.png) |
| P2-2 | 站点结构：`sitemap.xml` 只有 6 个 URL；无 `/projects/` / `/blog/` / `/writing/` | 5 个 case study 只能从首页卡片进入；没有文章索引、日期、阅读时长或 RSS | “文章”能力存在，但没有被组织成可浏览的内容板块；招聘方想“多看两篇”时只能回首页重滚 | 优先加 `/projects/` 索引（复用现有数据，比新建 blog 更顺）；若要长期写作再加 `/writing/` + RSS。见下面“缺失的文章板块” | [rf-receiver-1440-hero.png](review-shots/rf-receiver-1440-hero.png) |
| P2-3 | `#skills` 与 `#contact` | Skills 是 6 张等权黑卡 + 图标 + chip；Contact 是黄底 + 4 个圆 icon 列表 | 这两段最像“通用组件套了 Persona 色”，与 Hero/Education/Experience 的作者感不匹配 | Skills 改成 Config 式横向 row（左 label / 右 value / 选中反白 / lime 标记）；Contact 用 dialogue box 或 TV 下信息条。保留现有色板 | [home-1440-skills.png](review-shots/home-1440-skills.png)、[home-1440-contact.png](review-shots/home-1440-contact.png) |
| P2-4 | HUD 与 IMU 小字：`.persona-hud` 10px；IMU `Gravity −Z` 9.92px；`0.16g` 10.4px；`Menu` 10px | 功能性文字低于 11–12px；在手机上依赖放大 | 可读性差，尤其是 IMU 的重力读数；它不是纯装饰 | 功能性文字最低 12px；装饰性小字可保留。同步检查 `key-instructions.css`、`project-pages.css`、`tv-frame.css`，不要用 `transform: scale` 假放大 | [imu-sandbox-390-playing.png](review-shots/imu-sandbox-390-playing.png)、[laser-390-playing.png](review-shots/laser-390-playing.png) |
| P2-5 | no-JS：`#site-navigation` 仍 `hidden inert`；菜单按钮可见但无 JS 无响应 | 禁用 JS 时全站导航不可用；虽然可以滚动阅读，但没有章节跳转 | 静态站应当让内容在 no-JS 下仍可导航；游戏可以明确提示需要 JS | 不用 JS 默认隐藏 nav；改为 JS 添加 `data-js` 后再收起；或提供 `<noscript>` 里的简化 nav。游戏页加 “This demo needs JavaScript” 的 noscript 说明 | [home-1440-no-js.png](review-shots/home-1440-no-js.png) |
| P2-6 | 焦点样式：`.site-identity:focus-visible`、`#site-navigation a` | 焦点 outline 是黄色，落在黄色背景上接近不可见；菜单项没有 outline，只靠字号/位移表示选中 | 键盘用户可能看不到当前焦点；此前 H2 “focus ring” 被 owner Skipped，但菜单新增后仍值得修 | 用 `outline: 3px solid var(--palette-black)` + `box-shadow: 0 0 0 6px var(--palette-white)`；不要依赖缩放 | [menu-1440-focus.png](review-shots/menu-1440-focus.png)、[menu-390-focus.png](review-shots/menu-390-focus.png) |
| P2-7 | Case study meta：`_layouts/project_case_study.html` L28 | `Built with` 下面列的是 **Michael Wei / Enpei Gu**（人），上面又有 `Team 3 engineers` | 语义重复且标签错误；读者会以为 `Built with` 是工具或平台 | 改成 `Teammates` 或 `Collaborators`；如果保留人名，补 LinkedIn handle/角色 | [rf-receiver-390-full.png](review-shots/rf-receiver-390-full.png) |
| P2-8 | `/404.html`：canonical 指向 `/404.html`；无 `noindex`；`og:type` 为 article | 404 不是可索引页面；canonical 指向一个错误页没有意义 | SEO 噪音；分享 404 时 type 也不对 | 404 frontmatter 加 `robots: noindex, follow`；移除 canonical 或指向 `/`；`og:type` 改 `website` | [404-1440.png](review-shots/404-1440.png) |
| P2-9 | 结构化数据 / 分享图 | 没有 JSON-LD `Person` / `CreativeWork`；游戏页 OG 仍用统一 `share-card.png`，没有项目预览图 | 搜索富结果和 LinkedIn/Slack 预览会弱一些；不是阻断项 | 加 `Person` + `CreativeWork` JSON-LD；为 5 个项目生成 1200×630 OG 图（可复用 preview poster）；不引入运行时依赖 | [home-1440-hero.png](review-shots/home-1440-hero.png) |

#### P2-4 说明

检测器报的 82 条里，大量是 Persona 的刻意条纹、grid、side-tab、all-caps、装饰性 yellow-on-yellow。**这些不算缺陷。** 真正需要处理的是“功能性文字 10px”这一小类：HUD 的 `Esc Menu`、IMU 的 `Gravity −Z` / `0.16g`，以及游戏底部 11.52px 的 implementation note。把功能性下限抬到 12px 即可，不要动装饰字。

#### P2-5 说明

no-JS 截图里页面主体仍然完整，Hero/About/Education 都能读；但导航不可用、日期 HUD 不出现。对于“静态站”来说，可以接受“游戏要 JS”，但不应该接受“章节锚点也要 JS”。

---

## 6. 缺失的文章板块（单独指出）

**确实缺一个“文章索引”。**

现状：

- 5 个 case study 都很完整：`/projects/laser/`、`/projects/donkey-kong/`、`/projects/imu-sandbox/`、`/projects/rf-receiver/`、`/projects/aps380/`。
- 但它们只在首页 `#projects` 卡片里被链接；没有 `/projects/` 总览页，没有 `/writing/`，没有 `/blog/`。
- `sitemap.xml` 只有首页 + 5 个项目页，共 6 个 URL。
- 文章没有发布日期、阅读时长、作者 byline、上一篇/下一篇、RSS。
- 长文页内没有目录（TOC），RF 5,199px / APS 5,989px 的移动端文章只能靠滚动。

**建议优先级：** 先做 `/projects/` 索引，而不是新开一个“blog”。因为它复用现有项目数据和视觉语言，能直接解决“招聘方想多看几篇”的路径问题；如果之后有非项目的写作，再开 `/writing/`。工作量约 1 天；加 TOC 和阅读时长再加 0.5 天。

---

## 7. 30 分钟快赢清单

按投入产出排序；全部是内容/CSS 级，不碰游戏引擎、不碰 `/original/`、不改变 day/night token。

1. **改 Hero 角色行（5 分钟）**
   `Hardware & Software Engineer` → `Computer Engineering @ U of T · Embedded + AI Software`。
   这是全站最高杠杆的一行字。

2. **在 Hero CTA 下加一条证据线（10 分钟）**
   例如 `Class of 2028 · Toronto / Shanghai · 3 playable demos`。
   不需要新增图片；用现有 `--palette-olive` 文字即可。

3. **把 Experience 的 `TO BE CONTINUED...` 改成可读的计数（5 分钟）**
   `TO BE CONTINUED...` → `5 ROLES · USE ↑↓`。
   保留 P4G 梗，但不再像“未完成页面”。

4. **把 case study 的 `Built with` 改成 `Teammates`（2 分钟）**
   位置：`_layouts/project_case_study.html` L28。

5. **LinkedIn 显示名改成 `linkedin.com/in/jiawei-ye`（2 分钟）**
   改 `_data/content.yml` 的 `display_url`；不要只写 “LinkedIn profile”。

6. **404 加 noindex（3 分钟）**
   `404.html` frontmatter 加 `robots: noindex, follow`；canonical 移除或指向 `/`。

7. **加 `/review-shots/` 到 `.gitignore`（1 分钟）**
   当前 37 MB / 80 张图是 untracked；这是提交前的实际风险，不是设计建议。

8. **移动菜单行高至少 44px（5 分钟）**
   先只改 `#site-navigation a { min-height: 44px; padding-block: .5rem; }`，重拍 `menu-390.png`。

> 这 8 项合计约 30–35 分钟；做完后 10 秒测试和移动菜单可用性会明显改善，但没有解决 IMU CLS 和 case study 图片体积。

---

## 8. 需要较大改动的建议（带预估）

| 改动 | 内容 | 预估 | 风险/依赖 |
|---|---|---:|---|
| **A. 游戏 TV 壳服务端化** | 把 `game-start.js` 的 TV/暂停按钮注入改成构建时或 layout 渲染；消除 IMU 0.339 CLS；保留 Start gate 语义 | **1–2 天** | 碰 `templates/persona/render.mjs`、`game-start.js`、`tv-frame.js`、3 个游戏页；必须保持 172 测试；`/original/` 不能变 |
| **B. Case study 响应式图片管线** | 480/800/1200/1600 多档 + `srcset/sizes`；hero 移动端只下 800；下方继续 lazy | **4–6h** | 不引依赖；改构建与 `_layouts/project_case_study.html`；要重拍 390/768/1440 |
| **C. Experience 可见索引** | 保留 save 菜单，加 6 个角色的 compact index 或 role count；移动端至少显示公司 + 职位 + 日期 | **4–6h** | 内容/IA 设计；不要改 `/original/` 的体验列表 |
| **D. 文章索引 `/projects/`** | 复用 5 个 case study 数据，生成总览；补日期、阅读时长、TOC、prev/next | **1–1.5 天** | 新增路由会影响 sitemap；要检查 canonical、OG、测试 |
| **E. Skills / Contact 的 P4 重做** | Skills 改 Config 式横向 row；Contact 改 dialogue/TV 信息条；保留现有色板和字体 | **1–2 天** | 视觉改动大；必须保留 day/night token；`/original/` 不变 |
| **F. 双语/中国招聘版本** | 至少加一段中文摘要/中文简历入口；若要完整双语，做 locale 路由 | **2–3 天** | 内容 owner 参与；会影响 SEO/hreflang；不建议本轮直接做 |
| **G. A11y 收口** | 焦点环、菜单 44px、no-JS nav、HUD 12px 下限、键盘/触屏回归 | **4–6h** | 会碰全局 Persona CSS；必须重跑全部截图和 172 测试 |

**总工作量：** 约 **7–10 个工程日**（不含内容写作）。如果只能做一件事，做 **A（CLS）+ C（Experience）**；如果只能做两件，再加 **B（图片）**。

---

## 9. 这些是“刻意夸张”，不要当缺陷

以下内容在评审中被明确识别为 P4G/P4R 的作者选择，**不应按“常规作品集最佳实践”改掉**：

1. **超大、裁切、斜排的 display type**（About/Education/Projects 的巨型标题）。
   P4 的标题本来就更像图形而不是正文；只要 aria-hidden 的装饰层不进入可访问名称，就不是问题。

2. **满幅高饱和黄/青、黑场、横向 CRT 扫描线**。
   这是品牌，不是“对比度不足”。真正需要看对比度的是正文、按钮和功能性小字。

3. **固定 HUD / 日期 HUD / JY 身份牌覆盖画面**。
   P4 的 UI 就是一层贴在 3D 世界上的电视综艺 overlay；不要求所有内容都避开它。只需保证键盘焦点和主内容可读。

4. **About 的 2,200px（1440）/ 2,867px（768）舞台**。
   这是 owner 明确为后续内容预留的高度（HANDOFF 2026-10-13 E1/E2），**不是“留白没优化”**。要补的是内容，不是把舞台压扁。当前风险是“内容债”：一个段落在 2–3 屏的黄色中显得空。建议补 2–3 个内容块（current work、focus areas、what I'm looking for），不要缩掉构图。

5. **`TO BE CONTINUED...` 与一次只展开一条经历的 save 菜单**。
   这是 P4G 的存档界面梗；**不要删梗**。要修的是 discoverability，不是审美。

6. **倾斜的 Play 贴纸、`FILE 01`、斜切 chip、彩色缎带菜单、page wipe**。
   这些是“故意夸张”的 Persona 语法；不要为了稳重把它们改成常规卡片和普通 fade。

7. **装饰性黄底黄字、About 的淡黄大字、低对比的 CRT 阴影字**。
   它们在 `aria-hidden` 层里，不承载信息；用正文对比度标准去要求它们是误判。

8. **Case study 比首页安静**。
   长文阅读需要降噪；不要为了“统一 Persona”给正文加扫描线/倾斜。可以只把 caption 和图片圆角收一点。

**一句话：** 保留“电视/缎带/贴纸/黄青黑”的夸张；不要让这种夸张吞掉招聘方要读的 3 个事实——你是谁、做过什么、证据在哪。

---

## 10. 验证记录与限制

### 10.1 通过项

| 检查 | 结果 |
|---|---|
| `npm test` | **172/172 pass** |
| `npm run build` | 成功，输出 `_site/` |
| Console errors | 0（首页、5 个项目页、404、original） |
| Failed requests | 0 |
| 横向溢出 | 0（1440 / 768 / 390 全部） |
| 无名称控件 | 0（AX tree 检查） |
| 内容图缺 alt | 0（体验 logo 为空 alt，但与公司名相邻，属装饰） |
| 标题层级 | 每页 1 个 `h1`；`h2 → h3` 无跳级 |
| Reduced motion | 首页静态；日期 HUD 仍可见；无抖动 |
| `/original/` | 未改；1440/390 截图正常 |

### 10.2 实测数字

| 指标 | 结果 |
|---|---|
| 首页 1440 / 390 冷加载 | **747 KB / 729 KB**（滚到项目卡后 390 约 **1,665 KB**，含 3 个 MP4；IMU preview 单文件 544 KB） |
| RF case study 1440 / 390 | **716 KB / 818 KB**；hero 1600×1200 / 243 KB |
| APS380 1440 / 390 | **619 KB / 607 KB** |
| Laser 点击 Start 额外加载 | **99 KB** |
| Donkey Kong 点击 Start 额外加载 | **22 KB** |
| IMU 点击 Start 额外加载 | **758 KB**（three.core 385 KB + three.module 365 KB + 模块） |
| LCP（localhost） | 首页 296 ms；游戏 56–92 ms；case study 48–80 ms |
| CLS | 首页 0.048；**IMU 0.3394（1440/768）**；其他 0 |
| 首页 CSS | 205 KB raw / **43 KB gzip** |
| 移动菜单链接 | 34.1px 高 |
| 项目 CTA / source / collaborator / contact | 39.9 / 25.5 / 20.3 / 41.8px |

> 传输量是在本地 Python `http.server`（默认不压缩）上测的；生产 GitHub Pages 会对 CSS/JS gzip，CSS 实际约 43 KB。图片和 MP4 的字节数不会因此变小。

### 10.3 没有验证的部分

- **没有**在 Safari、Firefox、Windows 原生浏览器或真机上验证；本报告是 macOS headless Chrome + 模拟触摸。
- **没有**跑 Lighthouse/CrUX 真实网络；LCP 是 localhost 值，不代表 4G。
- **没有**做 200% 浏览器文字缩放的独立复测；`docs/DESIGN.md` 声称做过，但本轮没有重跑。
- **没有**验证 DK 的 Jump 是否在画面上产生可测位移；触摸没有报错，但状态栏不变，不能据此断言“完全验证”。
- **没有**在 `/original/` 上做逐字节 or 像素 diff；只确认没有代码改动，并截了 1440/390。

### 10.4 机械检测器

`impeccable detect` 对 6 个构建页跑了 **82 条 warning**，主要是：

- `cramped-padding` 22 条：Persona 的 edge-to-edge section 本来就没有 inset，多为误报。
- `undersized-ui-text` 16 条：其中 HUD/IMU 的功能性 10px 文字是真问题（见 P2-4）。
- `side-tab` / `repeating-stripes-gradient` / `codex-grid-background` / `all-caps-body` / `dark-glow`：Persona 的刻意视觉，不计为缺陷。
- `low-contrast` 9 条：多数落在 `aria-hidden` 的装饰字或黄色底上的白色装饰；正文对比度未发现真实失败。
- `shape-assembled-illustration`：TV/花朵的 SVG 组合，属设计实现，不是缺陷。

---

## 11. 截图索引

完整截图在 [review-shots/](review-shots/)。关键文件：

- 首页：`home-{1440,768,390}-{hero,about,education,skills,experience,projects,contact}.png`；整页 `home-{1440,768,390}-full.png`
- 菜单：`menu-{1440,768,390}.png`；焦点 `menu-{1440,390}-focus.png`；游戏页 `menu-game-{1440,390}.png`
- Laser：`laser-{1440,768,390}-{start,playing,paused}.png`；失败态 `laser-390-error.png`
- Donkey Kong：`donkey-kong-{1440,768,390}-{start,playing,paused}.png`
- IMU：`imu-sandbox-{1440,768,390}-{start,playing,paused}.png`
- Case study：`rf-receiver-{1440,768,390}-{hero,full}.png`；`aps380-{1440,768,390}-{hero,full}.png`
- 其他：`home-1440-reduced-motion.png`、`home-1440-no-js.png`、`404-1440.png`、`original-{1440,390}-{hero,full}.png`

**注意：** 这些截图**不在** `.gitignore` 中；不要连同提交一起推。

---

## 12. 交接

实现级任务卡见 **[handoff-review.md](handoff-review.md)**（因 APFS 大小写冲突，不能安全地命名为 `handoff.md`）。按 P1 → P2 排序，每张卡包含目标、文件、步骤、验收、风险和工作量。
