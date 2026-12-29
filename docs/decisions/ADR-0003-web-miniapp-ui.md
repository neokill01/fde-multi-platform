# ADR 0003 双端组件库与主题

## 决策

Web 管理后台采用 shadcn/ui，微信小程序采用 Taroify。此决策替代 ADR 0002 的 NutUI 选型和 ADR 0001 中 Web 使用原生组件的决定。

Web 的组件源码保存在 `apps/admin/src/components/ui`，基于 Radix UI、Tailwind CSS 和 Lucide。配置见 `apps/admin/components.json`，组件来自 shadcn/ui 的 New York 注册表。升级时逐项审查组件源码及依赖。

小程序使用固定版本 `@taroify/core@1.1.0`，配合 Taro 4.1.9 和 React 18。页面按组件引入样式，并通过 ConfigProvider 设置主题。图标使用仓库内的本地图像，避免依赖远程字体。组件样式和微信编译结果需要一并验证。

## 主题与边界

两端采用蓝色主色 `#205FCD`、背景 `#F5F7FB`、正文 `#18263E`、辅助文字 `#64748B`。在职状态使用绿色，停用状态使用中性色。Web 主题维护在 `apps/admin/src/style.css`，小程序主题和布局分别维护在页面的 ConfigProvider 和 `index.less`。

两端共享 API 和业务类型。Web 使用侧边导航、表格及账户菜单，小程序使用底部导航、卡片与列表。跨端保持语义和信息层级一致，各端独立维护交互。

## 参考

- [shadcn/ui Vite 安装说明](https://ui.shadcn.com/docs/installation/vite)
- [Taroify ConfigProvider](https://taroify.com/components/config-provider/)
