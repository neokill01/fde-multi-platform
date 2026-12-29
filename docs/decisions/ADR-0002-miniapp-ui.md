# ADR 0002 小程序组件库与主题

状态：已由 ADR 0003 替代。以下保留历史选型记录。

## 决策
小程序选择 **NutUI React Taro**，包名为 `@nutui/nutui-react-taro`。以固定版本 `4.0.0` 作为接入验证起点。当前工程为 Taro 4.1.9、React 18.3.1，包声明的 React peer 范围包含 React 18。

本决策覆盖微信小程序。Web 管理后台保留独立组件选型边界，后续可针对表格、表单和布局评估 Ant Design React。两端共享设计规范和语义色，不共享平台 UI 组件。

## 候选比较
| 组件库 | 适配与主题 | 判断 |
| --- | --- | --- |
| NutUI React Taro | 官方 React 小程序包，包含搜索、列表、导航、弹层、空状态和主题样式 | 与当前技术栈匹配，优先采用 |
| Taro UI | Taro 组件库，支持主题，项目近期恢复维护并推进 Taro 4 兼容验证 | 可作为备选，当前需关注版本兼容 |
| TDesign | 有微信原生小程序库和独立 React Web 库，提供企业设计体系 | 原生小程序组件接入 Taro 需要额外适配验证 |
| Ant Design | React Web 管理后台组件和 Design Token 较完整 | 适合 Web；Web 组件不能直接编译为微信小程序组件 |

## 视觉方向
采用清晰的企业工作台风格。建议主色 #175CD3，背景 #F5F7FA，正文 #172B4D，弱化文字 #667085。成功、警告和错误采用独立语义色。统一间距、圆角、字号及状态标签，页面采用适度留白和卡片分组。上述颜色为设计起点，接入时检查对比度。

小程序使用 NutUI 的按钮、搜索、列表、标签和空状态等组件，结合 Taro 基础组件完成工作台和组织树布局。避免在页面中散落主题色。主题覆盖集中维护，并核对组件样式优先级和微信端支持情况。

## 接入验证
1. 固定依赖版本，检查锁文件与安装脚本。该版本包含可选统计依赖及 postinstall 脚本，接入前确认安装策略阻止不需要的统计脚本执行。
2. 先实现工作台和人员列表，验证主题覆盖在微信端实际生效。核对样式引入方式、包体积及按需引用效果。
3. 执行 lint、typecheck、test、build。在微信开发者工具验证登录、导航、搜索、详情、空状态和网络错误。
4. 通过验证后推广至其他页面，记录实际版本、主题变量和验证结果。

本次仅完成选型和包元数据核对，尚未安装或验证组件库在本工程中的编译与渲染。

## 参考
- [NutUI React 官方仓库](https://github.com/jdf2e/nutui-react)
- [NutUI React Taro 包](https://www.npmjs.com/package/@nutui/nutui-react-taro)
- [Taro UI 官方仓库](https://github.com/jd-opensource/taro-ui)
- [TDesign 组件库体系](https://tencent.github.io/tdesign/README_zh-CN.html)
- [Ant Design 主题文档](https://ant.design/docs/react/customize-theme/)
- [NutUI 主题配置问题记录](https://github.com/jdf2e/nutui-react/issues/3153)
