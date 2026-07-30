# 喜云家政派单平台 — 项目规则与协作规范

> **AI 协作必读**：每次开始任务前，请完整阅读本文件以理解项目背景、架构、规范和当前状态。

---

## 一、项目概述

| 项目 | 说明 |
|------|------|
| 名称 | 喜云家政派单平台 |
| 类型 | 微信小程序（原生开发，非 Taro/uni-app） |
| 角色 | 双角色系统：**阿姨端**（家政服务人员接单）+ **公司端**（家政公司派单管理） |
| 语言 | WXML + WXSS + JavaScript（ES5 风格，不用 TypeScript） |
| AppID | wx1553e432359520a6 |
| 版本 | V0.0.3 |
| 远程仓库 | `https://github.com/peizhizhaous-commits/XiYunJiaZheng.git` |
| 分支策略 | `dev` 为主开发分支，标签格式 `V0.0.x` |

---

## 二、目录结构

```
2609_XiYunJiaZheng/
├── app.js / app.json / app.wxss       # 小程序入口与全局配置
├── pages/                             # 视图层
│   ├── common/role-select/            # 公共：角色选择页
│   ├── nanny/                         # 阿姨端（首页/工作台/个人中心/订单详情）
│   └── company/                       # 公司端（首页/工作台/个人中心/订单审核）
├── components/                        # 可复用组件
│   ├── company-tabbar/                # 公司端自定义底部导航（★ 关键）
│   ├── order-card/ task-card/ ...     # 业务组件
│   └── avatar/ empty-state/ ...       # 通用组件
├── custom-tab-bar/                    # 阿姨端原生 TabBar 配置
├── services/                          # 业务服务层（order-service / user-service）
├── store/                             # 状态管理（store / nanny-store / company-store）
├── api/                               # API 封装（request / order-api / user-api）
├── models/                            # 数据模型（order / user / constants）
├── utils/                             # 工具函数与 Mock 数据
├── styles/                            # 全局样式变量与 mixins
└── images/                            # 静态资源（TabBar 图标等）
```

### 关键文件说明

| 文件 | 作用 | 修改注意 |
|------|------|----------|
| `app.json` | 注册页面路由、TabBar 配置 | 新增页面必须在此注册；TabBar 仅配置阿姨端 |
| `app.wxss` | 全局样式（CSS 变量、reset） | 颜色/间距统一从 `styles/variables.wxss` 引入 |
| `styles/variables.wxss` | 设计 Token（颜色/圆角/阴影/字号） | 所有样式使用 CSS 变量，不要硬编码 |
| `utils/mock.js` | Mock 数据（服务配置/订单列表） | 与 `models/` 字段保持一致 |
| `components/company-tabbar/` | 公司端底部导航组件 | 公司端所有页面底部必须嵌入此组件 |

---

## 三、架构分层

```
用户操作 → Page（视图层）
    ↓
Service（逻辑层：order-service / user-service）
    ↓
Store（状态层：nanny-store / company-store）
    ↓
API（数据层：order-api / user-api）
    ↓
Mock / 后端接口
```

**数据流向**：Page → Service → Store → API → Mock/后端 → Store → Page.setData → 视图更新

---

## 四、设计系统（Design Tokens）

### 主色板

| Token | 色值 | 用途 |
|-------|------|------|
| `--color-primary` | `#0077CC` | 主按钮、链接、选中态 |
| `--color-primary-light` | `#3399DD` | 渐变、hover 态 |
| `--color-primary-dark` | `#005FA3` | 强调文字 |
| `--color-primary-bg` | `#E8F2F8` | 浅色背景标签 |
| `--color-secondary` | `#88AACC` | 辅助元素 |

### 功能色

| Token | 色值 | 用途 |
|-------|------|------|
| `--color-success` | `#059669` | 成功/完成状态 |
| `--color-warning` | `#D97706` | 警告/审核中 |
| `--color-error` | `#E74C3C` | 错误/驳回 |

### 中性色

| Token | 色值 | 用途 |
|-------|------|------|
| `--color-text-primary` | `#1A2B3C` | 标题/正文 |
| `--color-text-secondary` | `#5A7A94` | 副标题/描述 |
| `--color-text-tertiary` | `#8FA8BC` | 次要文字/时间 |
| `--color-bg-page` | `#F5F8FA` | 页面背景 |
| `--color-bg-card` | `#FFFFFF` | 卡片背景 |
| `--color-border` | `#ECF0F4` | 边框/分割线 |

### 圆角 & 阴影

| Token | 值 | 用途 |
|-------|-----|------|
| `--radius-sm` | `8rpx` | 小按钮/标签 |
| `--radius-md` | `12rpx` | 输入框 |
| `--radius-lg` | `16rpx` | 卡片 |
| `--radius-xl` | `20rpx` | 大卡片/弹窗 |
| `--shadow-sm` | `0 2rpx 8rpx rgba(0,119,204,0.06)` | 小阴影 |
| `--shadow-md` | `0 4rpx 16rpx rgba(0,119,204,0.08)` | 卡片阴影 |

### 间距（8px 基准）

`8 / 12 / 16 / 24 / 32 rpx` → 对应 `--spacing-xs` ~ `--spacing-xl`

### 字体大小

`20 / 22 / 24 / 28 / 32 / 36 / 40 rpx` → 对应 `--font-xs` ~ `--font-3xl`

---

## 五、编码规范

### 5.1 语言与语法
- 使用 **JavaScript（ES5 风格）**：`var` 替代 `let/const`，`function()` 替代箭头函数
- 字符串用单引号 `'`
- 缩进 2 空格，不使用 Tab
- 每行结尾无多余空格，文件结尾保留 1 个空行

### 5.2 页面结构
```javascript
Page({
  data: { /* 所有响应式数据 */ },
  onLoad: function(options) { /* 页面加载 */ },
  onShow: function() { /* 页面显示 */ },
  // 业务方法
  onPublish: function() { ... },
  onLoadMore: function() { ... }
})
```

### 5.3 样式规范
- **必须** 使用 `styles/variables.wxss` 中定义的 CSS 变量
- 卡片统一使用：`background: #FFFFFF; border-radius: 16rpx; box-shadow: var(--shadow-md);`
- 文字颜色按层级使用：primary → secondary → tertiary
- 不要在 WXSS 中硬编码颜色值（除了临时调试）

### 5.4 组件规范
- 所有可复用 UI 抽取到 `components/` 目录
- 每个组件包含 4 个文件：`.js / .json / .wxml / .wxss`
- `.json` 中声明 `component: true`
- 公司端页面**必须**在 `.json` 中注册 `company-tabbar` 组件

### 5.5 数据层规范
- Mock 数据统一在 `utils/mock.js` 管理
- 字段定义参考 `models/order.js` 和 `models/user.js`
- API 调用统一通过 `api/` 层，使用 `USE_MOCK` 开关切换

---

## 六、公司端与阿姨端的架构差异

### 阿姨端
- 使用 `app.json` 原生 TabBar 配置
- 路径：`pages/nanny/index/index` / `workspace` / `profile`
- 图标：`images/tab_home.png` 等

### 公司端
- **无原生 TabBar**（`app.json` 中 tabBar 仅指向阿姨端页面）
- 使用**自定义组件** `components/company-tabbar/` 实现底部导航
- 切换方式：`wx.redirectTo` 跳转页面
- 每个公司端页面底部需嵌入：
  ```xml
  <company-tabbar selected="index"></company-tabbar>
  ```
- 页面路径：`pages/company/index/index` / `workspace` / `profile`

---

## 七、核心业务数据结构

### 订单（Order）
```javascript
{
  id: 'string',              // 订单ID
  serviceCode: 'daily',      // 服务类型编码
  serviceName: '日常保洁',    // 服务类型名称
  price: 80,                 // 价格
  duration: 2,               // 时长（小时）
  addressShort: '五华区正义路', // 短地址（列表显示）
  addressFull: '完整地址',    // 完整地址
  publishedAt: '2026-07-30 10:00', // 发布时间
  status: '待匹配',           // 状态：待匹配/进行中/待上传/审核中/已完成
  requirements: '要求描述',   // 服务要求
  companyId: '',             // 发布公司ID
  nannyId: '',               // 接单阿姨ID
  photos: [],                // 验收照片
  rejectReason: ''           // 驳回原因
}
```

### 用户（User）
```javascript
{
  id: 'string',
  role: 'nanny' | 'company', // 角色
  nickname: '',
  avatarUrl: '',
  phone: '',
  credibility: {
    level: '金牌' | '银牌' | '普通',
    totalOrders: 0,
    rejectCount: 0
  }
}
```

### 服务类型
```
daily      → 日常保洁  (#E6F7FF / #1677FF)
deep       → 深度保洁  (#FFF7E6 / #FA8C16)
new_house  → 开荒保洁  (#F9F0FF / #722ED1)
glass      → 玻璃清洗  (#E6FFFB / #13C2C2)
appliance  → 家电清洗  (#FFF1F0 / #FF4D4F)
```

---

## 八、当前进度（V0.0.3）

### 已完成
- [x] 阿姨端首页（抢单大厅、瀑布流、分类筛选）
- [x] 阿姨端工作台（进行中/已完成订单）
- [x] 阿姨端个人中心
- [x] 订单详情页（沉浸式设计）
- [x] 公司端首页（发单工作台 + 批量导入）
- [x] 公司端数据看板（核心指标 + 订单状态 + 服务占比 + TOP5）
- [x] 公司端企业中心（菜单管理）
- [x] 公司端底部 TabBar（自定义组件）
- [x] 角色选择页
- [x] 批量订单导入（支持 `服务类型|地址|时间|价格` 格式）
- [x] 订单审核页（order-review）

### 下一步计划
- [ ] **完善匹配关系**（核心业务逻辑：阿姨接单匹配算法）
- [ ] 微信登录授权
- [ ] 数据对接（替换 Mock 为真实接口）
- [ ] 地图与导航集成
- [ ] 消息通知系统

---

## 九、Git 工作流

### 提交规范
```
git add -A
git commit -m "描述信息"
git push origin dev
git tag V0.0.x -m "版本说明"
git push origin V0.0.x
```

### 标签历史
| 标签 | 说明 |
|------|------|
| V0.0.1 | 阿姨端基本雏形 |
| V0.0.3 | 完善阿姨端、公司端页面初步设置 |

---

## 十、开发注意事项

1. **不要修改 `app.json` 中的 tabBar**：它仅为阿姨端配置，公司端使用自定义组件
2. **公司端页面底部**必须嵌入 `<company-tabbar>` 组件
3. **新增公司端页面**：需要在 `app.json` 的 `pages` 数组中注册，并在 `company-tabbar.js` 的 `routes` 中添加对应路径
4. **数据一致性**：`mock.js` 字段需与 `models/` 保持一致
5. **组件优先**：优先使用 `components/` 中的现有组件，避免重复开发
6. **样式统一**：颜色/间距/圆角使用 CSS 变量，不要硬编码
7. **Mock 优先**：所有 API 使用 `USE_MOCK = true` 模式，便于独立调试
8. **AI 修改时**：严格保持现有代码风格和命名规范

---

## 十一、参考文档

- 需求文档：`参考文档/《喜云家政派单平台 - AI开发需求说明书》.md`
- 架构方案：`架构重构方案.md`
- 待办清单：`待办事项清单.md`
- 项目结构：`PROJECT_STRUCTURE.md`

---

**最后更新**：V0.0.3 阶段
