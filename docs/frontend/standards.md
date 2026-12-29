# 前端规范
使用 TypeScript strict。页面区分加载、空数据和错误状态。通过共享 API Client 请求数据，端侧适配保留在应用内。共享包通过 workspace 协议引用。

## 组件与主题

Web 使用 shadcn/ui 组件，优先复用 `apps/admin/src/components/ui` 中的组件。主题语义色维护在 Web 样式入口。微信小程序使用 Taroify 组件，按需引入对应样式，主题通过 ConfigProvider 配置。跨端保持主色、状态色和文字层级一致，布局根据屏幕和操作方式调整。

新增页面应覆盖加载、空数据和错误状态。小程序改动需编译微信版本，并在微信开发者工具检查导航、样式和安全区域。详细决策见 ADR 0003。
