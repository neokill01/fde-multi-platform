# 前端规范
使用 TypeScript strict。页面区分加载、空数据和错误状态。通过共享 API Client 请求数据，端侧适配保留在应用内。共享包通过 workspace 协议引用。

## 组件与主题（现行基线：ADR 0003）

| 端 | 组件库 | 版本 / 配置 | 使用约束 |
|----|--------|------------|---------|
| Web 管理后台 | **shadcn/ui**（New York 注册表，基于 Radix UI、Tailwind CSS、Lucide） | 组件源码位于 `apps/admin/src/components/ui`，配置见 `apps/admin/components.json` | 优先复用现有组件源码，不重复造轮子；升级逐项审查组件源码与依赖 |
| 微信小程序 | **Taroify**（`@taroify/core`） | 固定 `1.1.0`，配合 Taro `4.1.9`、React `18.3.1` | 按组件引入样式，主题通过 `ConfigProvider` 配置；图标使用仓库本地图像，不依赖远程字体 |

主题语义色：Web 维护在 `apps/admin/src/style.css`，小程序维护在页面的 `ConfigProvider` 与 `index.less`。跨端保持主色 `#205FCD`、背景 `#F5F7FB`、正文 `#18263E`、辅助文字 `#64748B` 与状态色一致，布局按屏幕和操作方式分别实现。**两端各只使用一种组件库，禁止混用或引入第二套组件库；变更须新增 ADR 并标注替代关系。**

新增页面应覆盖加载、空数据和错误状态。小程序改动需编译微信版本，并在微信开发者工具检查导航、样式和安全区域。详细决策见 [ADR 0003](../decisions/ADR-0003-web-miniapp-ui.md)。

## shadcn/ui 技能

官方技能安装在 `.agents/skills/shadcn`。Web 开发从 `apps/admin` 读取 `components.json`，运行 `pnpm dlx shadcn@latest info --json` 查看项目配置，使用 `pnpm dlx shadcn@latest docs <组件名>` 查询文档。新增组件前检查已有源码，保留现有 Radix 和 Lucide 配置。

## Taroify API 查询

仓库根目录固定安装 `@taroify/cli@1.1.0`，Codex 技能位于 `.agents/skills/taroify`。安装工作区依赖后可直接查询。若环境提供 `taroify_*` MCP 工具，优先使用该工具。

```sh
pnpm exec taroify search 上传 --format json
pnpm exec taroify info Button --format json
pnpm exec taroify demo Button --full --format json
pnpm exec taroify token Button --format json
```

查询组件及子组件的实际 API 和示例后再修改页面。主题变量以 `token` 返回的公开配置为准。
