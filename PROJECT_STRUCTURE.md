# 喜云家政派单平台 - 项目文件说明

> V0.0.1 版本 | 阿姨端基本雏形

---

## 一、项目概述

这是一个微信小程序项目，用于家政服务派单平台。平台包含两个角色：
- **阿姨端**：家政服务人员接单、查看订单详情、管理个人信息
- **公司端**：家政公司发布订单、管理订单状态、查看统计数据

---

## 二、核心架构设计

### 2.1 分层架构

```
┌─────────────────────────────────────────────────────────┐
│                     视图层 (Pages)                      │
│  pages/nanny/     pages/company/     pages/common/     │
├─────────────────────────────────────────────────────────┤
│                     组件层 (Components)                 │
│  components/* (可复用UI组件)                            │
├─────────────────────────────────────────────────────────┤
│                     服务层 (Services)                   │
│  services/order-service.js    services/user-service.js │
├─────────────────────────────────────────────────────────┤
│                     数据层 (Store)                      │
│  store/nanny-store.js    store/company-store.js        │
├─────────────────────────────────────────────────────────┤
│                     模型层 (Models)                     │
│  models/order.js    models/user.js    models/constants.js│
├─────────────────────────────────────────────────────────┤
│                     API层 (API)                         │
│  api/order-api.js    api/user-api.js    api/request.js  │
├─────────────────────────────────────────────────────────┤
│                     工具层 (Utils)                      │
│  utils/mock.js (模拟数据)                               │
└─────────────────────────────────────────────────────────┘
```

### 2.2 数据流向

```
用户操作 → Page → Service → Store → Mock/API → 数据返回 → Store → Page → UI更新
```

---

## 三、文件详细说明

### 3.1 根目录文件

| 文件 | 功能说明 | 协作要点 |
|------|----------|----------|
| `app.js` | 小程序入口文件 | 定义全局数据 `globalData`，处理启动逻辑，检查版本更新 |
| `app.json` | 小程序配置文件 | 注册页面路由、TabBar配置、窗口样式、页面顺序 |
| `app.wxss` | 全局样式文件 | 定义全局样式变量、基础样式、字体设置 |
| `project.config.json` | 项目配置文件 | 微信开发者工具配置、编译配置 |
| `project.private.config.json` | 私有配置文件 | 个人开发配置（不提交版本控制） |
| `sitemap.json` | 站点地图 | 微信搜索优化配置 |

### 3.2 页面层 (pages/)

#### 3.2.1 公共页面 (pages/common/)

| 文件 | 功能说明 | 协作要点 |
|------|----------|----------|
| `role-select/` | 身份选择页面 | 用户首次进入时选择「阿姨」或「公司」角色，跳转到对应首页 |

#### 3.2.2 阿姨端页面 (pages/nanny/)

| 文件 | 功能说明 | 协作要点 |
|------|----------|----------|
| `index/` | 抢单大厅首页 | 两列瀑布流订单列表，按距离排序，分类筛选，点击进入详情页 |
| `order-detail/` | 订单详情页 | 展示完整订单信息，服务类型标签动态颜色，二次确认抢单 |
| `workspace/` | 工作台页面 | 查看已接订单、进行中订单、已完成订单 |
| `profile/` | 个人中心页面 | 阿姨个人信息、认证状态、设置退出 |

#### 3.2.3 公司端页面 (pages/company/)

| 文件 | 功能说明 | 协作要点 |
|------|----------|----------|
| `index/` | 公司首页 | 发布订单入口、订单统计、快捷操作 |
| `workspace/` | 公司工作台 | 管理订单列表、派单操作、订单状态跟踪 |
| `profile/` | 公司个人中心 | 公司信息管理、账户设置 |

### 3.3 组件层 (components/)

| 组件 | 功能说明 | 使用场景 |
|------|----------|----------|
| `avatar/` | 用户头像组件 | 个人中心、订单卡片、公司信息 |
| `category-bar/` | 分类标签栏 | 首页分类筛选 |
| `empty-state/` | 空状态组件 | 列表无数据时展示 |
| `logout-btn/` | 退出登录按钮 | 个人中心退出功能 |
| `menu-list/` | 菜单列表组件 | 个人中心菜单 |
| `mini-card/` | 迷你卡片组件 | 订单概览 |
| `order-card/` | 订单卡片组件 | 订单列表项 |
| `section-header/` | 区块标题组件 | 页面区块标题 |
| `stats-panel/` | 统计面板组件 | 首页数据统计 |
| `task-card/` | 任务卡片组件 | 工作台任务列表 |

### 3.4 服务层 (services/)

| 文件 | 功能说明 | 数据来源 |
|------|----------|----------|
| `order-service.js` | 订单业务逻辑 | 处理订单列表拆分（瀑布流）、订单数据加工 |
| `user-service.js` | 用户业务逻辑 | 用户登录、身份验证、信息获取 |

### 3.5 数据层 (store/)

| 文件 | 功能说明 | 存储方式 |
|------|----------|----------|
| `store.js` | 基础存储封装 | 基于 `wx.setStorageSync` 的键值存储 |
| `nanny-store.js` | 阿姨端数据存储 | 订单列表、用户信息、浏览记录 |
| `company-store.js` | 公司端数据存储 | 发布订单、订单管理数据 |

### 3.6 模型层 (models/)

| 文件 | 功能说明 | 核心字段 |
|------|----------|----------|
| `order.js` | 订单数据模型 | `id`, `serviceCode`, `serviceName`, `price`, `distance`, `addressShort`, `addressFull`, `publishedAt`, `requirements` |
| `user.js` | 用户数据模型 | `id`, `name`, `role`, `phone`, `status`, `avatar` |
| `constants.js` | 常量定义 | `CATEGORIES`（服务分类列表） |

### 3.7 API层 (api/)

| 文件 | 功能说明 | 调用方式 |
|------|----------|----------|
| `request.js` | 请求封装 | 统一的HTTP请求工具，处理错误、超时 |
| `order-api.js` | 订单接口 | 获取订单列表、订单详情、抢单、取消订单 |
| `user-api.js` | 用户接口 | 用户登录、注册、信息更新、退出 |

### 3.8 工具层 (utils/)

| 文件 | 功能说明 | 数据结构 |
|------|----------|----------|
| `mock.js` | 模拟数据 | `serviceConfig`（服务类型配置表）、`companyInfo`（公司信息）、`taskList`（订单列表）、`categories`（分类列表） |

### 3.9 样式层 (styles/)

| 文件 | 功能说明 | 内容 |
|------|----------|----------|
| `variables.wxss` | 样式变量 | 颜色变量、字体大小、间距常量 |
| `mixins.wxss` | 样式混入 | 常用样式组合、flex布局、文本截断 |

### 3.10 资源文件 (images/)

| 文件 | 功能说明 |
|------|----------|
| `tab_home.png/active` | TabBar首页图标 |
| `tab_work.png/active` | TabBar工作台图标 |
| `tab_profile.png/active` | TabBar我的图标 |
| `svg/` | SVG格式图标（备用） |

---

## 四、关键业务流程

### 4.1 订单浏览流程

```
首页加载 → nanny-store.loadOrders() → mock.taskList → 
processOrders()（添加标签颜色、时间格式化）→ 
按距离排序 → 瀑布流拆分 → 渲染订单卡片
```

### 4.2 订单详情流程

```
点击订单卡片 → wx.navigateTo → order-detail页面 → 
orderService.getDetail(id) → 获取订单完整信息 → 
展示服务类型标签、地址、时间、内容、要求
```

### 4.3 抢单流程

```
点击「立即抢单」→ 弹出二次确认弹窗 → 
确认后调用订单API锁定订单 → 跳转工作台
```

### 4.4 服务类型配置流程

```
后端 service_config 表 → mock.serviceConfig → 
前端读取 serviceCode → 获取 tagBgColor/tagTextColor → 
动态渲染标签样式
```

---

## 五、核心设计要点

### 5.1 服务类型标签动态颜色

服务类型颜色从配置表动态获取，避免前端硬编码：

| serviceCode | serviceName | tagBgColor | tagTextColor |
|-------------|-------------|------------|--------------|
| `daily` | 日常保洁 | #E6F7FF | #1677FF |
| `deep` | 深度保洁 | #FFF7E6 | #FA8C16 |
| `new_house` | 开荒保洁 | #F9F0FF | #722ED1 |
| `glass` | 玻璃清洗 | #E6FFFB | #13C2C2 |
| `appliance` | 家电清洗 | #FFF1F0 | #FF4D4F |

### 5.2 地址数据分段

- **浏览页**：使用 `addressShort`（如"五华区正义路"）
- **详情页**：使用 `addressFull`（完整地址）+ `addressExtra`（地铁提示等）

### 5.3 发布时间高亮机制

- 发布时间 < 5分钟：显示蓝色"刚刚发布"标签
- 发布时间 >= 5分钟：显示"X分钟前发布"或"X小时前发布"

---

## 六、页面跳转关系

```
role-select (身份选择)
    ├── nanny/index (阿姨首页)
    │       └── nanny/order-detail (订单详情)
    ├── nanny/workspace (阿姨工作台)
    ├── nanny/profile (阿姨个人中心)
    ├── company/index (公司首页)
    ├── company/workspace (公司工作台)
    └── company/profile (公司个人中心)
```

---

## 七、版本历史

| 版本 | 日期 | 说明 |
|------|------|------|
| V0.0.1 | 2026-07-26 | 阿姨端基本雏形，抢单大厅+订单详情页 |

---

## 八、开发注意事项

1. **数据一致性**：`mock.js` 中的数据结构需与 `models/order.js` 保持一致
2. **样式规范**：使用 `styles/variables.wxss` 中的变量，避免硬编码颜色值
3. **组件复用**：优先使用 `components/` 中的组件，避免重复开发
4. **状态管理**：页面数据通过 `store/` 层存储，避免直接操作 `wx.setStorage`
5. **接口隔离**：API调用统一通过 `api/` 层，便于后续对接真实后端
6. **导航配置**：页面路由需在 `app.json` 的 `pages` 数组中注册
