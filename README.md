# 公主连结攻略站

基于 VitePress 的中文静态攻略站，包含首页、角色图鉴、培养推荐、我的 Box、卡关解法和活动日历六个板块。数据由 `scripts/sync-data.mjs` 从公开数据源同步生成，站点本身不依赖运行时网络请求。

## 本地开发

```bash
npm install
npm run dev
```

构建静态产物：

```bash
npm run build
```

输出位于 `docs/.vitepress/dist/`。

## 部署到 GitHub Pages

仓库已内置 `.github/workflows/deploy.yml`，推送到 `master` 会自动构建并部署。站点地址为 `https://moxuan1105.github.io/pcr-guide/`。

工作流用环境变量 `SITE_BASE=/pcr-guide/` 构建，保证头像、静态资源和页面跳转都带仓库路径前缀；同时生成目录式 `index.html` 以适配 `cleanUrls`。本地 `npm run dev` 不需要设置该变量。

### 首次部署前必须手动启用 Pages（只需一次）

Push 代码前，先在 GitHub 仓库 **Settings → Pages → Build and deployment** 中，把 **Source** 从默认的 `Deploy from a branch` 改为 **GitHub Actions** 并保存。这一步会真正创建 Pages 站点。之后所有推送和合并都会自动触发部署，无需再做。

**为什么必须手动**：GitHub 故意不允许 CI 的 `GITHUB_TOKEN` 自行创建 Pages 站点，以防止自动化滥用。这是所有使用 `actions/deploy-pages` 的项目首次部署都要做的一步，不是本站的 bug。工作流里的 `configure-pages` 只能检查站点是否已存在，没有权限新建它。

如果跳过这一步直接跑 Actions，会在 `Run actions/configure-pages@v5` 阶段失败，典型报错有两种：

```
# Source 还没设为 GitHub Actions 时
Error: Get Pages site failed. ... Not Found

# 试图用 enablement: true 让工作流自动创建时（同样行不通）
Warning: Get Pages site failed. ... Not Found
Error: Create Pages site failed. ... Resource not accessible by integration
```

两种报错的根因相同：Pages 站点尚不存在，且工作流无权创建。解决办法都是上面那一步手动设置。设置后回到 Actions 页，对失败的运行点 **Re-run all jobs** 即可。

`configure-pages` 不要加 `enablement: true`，它对 public 仓库也会因 token 权限不足而失败，保持默认即可。

## 数据来源

| 板块 | 地区 | 来源 | 说明 |
| --- | --- | --- | --- |
| 角色图鉴 | 国服 | [公主连结WIKI](https://wiki.biligame.com/pcr/角色图鉴) | 从角色图鉴页解析全部 357 名角色，含站位、星级、攻击类型、公会、限定、六星、专武、属性、碎片来源；头像下载到本地 |
| 活动日历 | 日服 | [GameWith 活动一览](https://gamewith.jp/pricone-re/article/show/93857) | 从页面 `data-calendar` 属性解析当前活动，日服时间（UTC+9）。该页当前仅 1 条活动；日文名保留原文并做常用词翻译 |
| 培养推荐 | 通用 | 本站编辑口径 | 无公开结构化数据源，按站位与限定类型生成的示例推荐，口径见页面说明 |
| 活动日历（旧源已弃用） | 日台服 | 蘭德索爾圖書館 `event.json` | 实测最新数据停在 2024-11，已停更两年，不再作为同步源 |
| 我的 Box / 阵容 | 国服 | 本地维护 `data/raw/teams.json` | 勾选已有角色存 localStorage，给出「通用热门」与「按 Box 适配」两种 JJC 阵容推荐；pcrdfans 查询 API 需授权，故采用经典阵容模板 + 本地适配算法 |
| 卡关解法 | 国服 | 本地维护 `data/raw/solutions.json` | 5 类卡关场景（物理/法术敌、高物防、Boss 生存、通用推图），按场景的角色池与 Box 自动配队，标出缺失角色与替代候选 |

数据体系参考 [pcr.satroki.tech/about](https://pcr.satroki.tech/about) 公主连结 Box 的资料分类。该站 about 页列出的来源与本站立项一致：国服官方号与 wiki.biligame.com/pcr、蘭德索爾圖書館等；其数据同步接口需登录，未作为抓取源。

原始基线在 `data/raw/`，同步后写入 `docs/.vitepress/data/`。角色头像保存在 `docs/public/avatars/cn/`。

## 更新数据

```bash
npm run sync
```

脚本会拉取国服角色图鉴（wiki.biligame.com）与日服活动（GameWith）；网络失败时自动回退到仓库内的基线数据，保证构建可复现。同步会自动把新角色的头像下载到本地，已存在的头像会跳过。

## 数据范围说明

- 角色为 wiki.biligame.com/pcr 当前收录的 357 名角色，字段来自图鉴页；技能详情仅在旧数据中能匹配到名字时展示（约 71 名），其余提供 Wiki 详情链接。
- 活动为 GameWith 日服数据，当前仅能稳定解析到 1 条当前活动；国服暂无稳定公开 API，未纳入活动日历。
- 培养推荐是编辑口径的示例数据，请以官方公告和实际游戏内容为准。
- 阵容推荐是经典阵容模板，按通用使用率或你的 Box 适配度排序，仅为配队参考，不代表当前版本强度榜。角色名匹配图鉴中的基础形态（不含异色/限定版本）。
- 卡关解法按场景角色池和 Box 自动配队，优先级体现为角色在池中的顺序，缺角色时给出候选；是思路参考，不是具体关卡的最优解。
