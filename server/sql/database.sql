-- ========================================================
-- 喜云家政派单平台 - 数据库表结构
-- 版本: V0.0.3
-- 字符集: utf8mb4
-- ========================================================

CREATE DATABASE IF NOT EXISTS xiyun_jiazheng
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE xiyun_jiazheng;

-- ========================================================
-- 1. 用户表 users
--    存储阿姨端和公司端的所有注册用户
-- ========================================================
DROP TABLE IF EXISTS users;
CREATE TABLE users (
  id              BIGINT        NOT NULL AUTO_INCREMENT,
  phone           VARCHAR(20)   NOT NULL COMMENT '手机号，唯一登录凭证',
  role            ENUM('nanny', 'company') NOT NULL DEFAULT 'nanny' COMMENT '角色：nanny=阿姨端，company=公司端',
  nickname        VARCHAR(50)   NOT NULL DEFAULT '' COMMENT '昵称/公司名',
  avatar_url      VARCHAR(255)  NOT NULL DEFAULT '' COMMENT '头像URL',
  city            VARCHAR(50)   NOT NULL DEFAULT '北京市' COMMENT '所在城市',
  lat             DECIMAL(10, 7) NOT NULL DEFAULT 0 COMMENT '纬度',
  lng             DECIMAL(10, 7) NOT NULL DEFAULT 0 COMMENT '经度',

  -- 阿姨端信誉字段
  credibility_level ENUM('金牌', '银牌', '普通') NOT NULL DEFAULT '普通' COMMENT '信誉等级',
  total_orders    INT           NOT NULL DEFAULT 0 COMMENT '累计完成订单数',
  reject_count    INT           NOT NULL DEFAULT 0 COMMENT '被驳回订单数',
  rating          DECIMAL(3, 2) NOT NULL DEFAULT 0.00 COMMENT '综合评分(0-5)',
  review_count    INT           NOT NULL DEFAULT 0 COMMENT '评价数',
  good_review_rate DECIMAL(5, 2) NOT NULL DEFAULT 0.00 COMMENT '好评率(%)',
  service_years   INT           NOT NULL DEFAULT 0 COMMENT '从业年限',
  intro           TEXT          COMMENT '个人简介',
  tags            JSON          COMMENT '服务标签 ["电动车","厨房"]',
  balance         DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '账户余额(元)',
  total_income    DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '累计收入(元)',
  withdraw_balance DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '可提现余额(元)',

  -- 公司端字段
  company_name    VARCHAR(100)  NOT NULL DEFAULT '' COMMENT '公司全称',
  company_license VARCHAR(500)  NOT NULL DEFAULT '' COMMENT '营业执照URL',
  company_order_count INT      NOT NULL DEFAULT 0 COMMENT '公司累计发单数',

  -- 通用
  token           VARCHAR(255)  NOT NULL DEFAULT '' COMMENT '登录令牌',
  status          TINYINT       NOT NULL DEFAULT 1 COMMENT '状态：1=正常，0=禁用',
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  PRIMARY KEY (id),
  UNIQUE KEY uk_phone (phone),
  KEY idx_role (role),
  KEY idx_city (city),
  KEY idx_credibility (credibility_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';


-- ========================================================
-- 2. 订单表 orders
--    核心业务表，存储所有派单信息
-- ========================================================
DROP TABLE IF EXISTS orders;
CREATE TABLE orders (
  id              BIGINT        NOT NULL AUTO_INCREMENT,
  company_id      BIGINT        NOT NULL COMMENT '发布公司ID (→ users.id)',
  nanny_id        BIGINT                 DEFAULT NULL COMMENT '接单单阿姨ID (→ users.id)',

  -- 服务信息
  service_code    VARCHAR(50)   NOT NULL DEFAULT '' COMMENT '服务类型编码：daily/deep/new_house/glass/appliance',
  service_name    VARCHAR(50)   NOT NULL DEFAULT '' COMMENT '服务类型名称：日常保洁/深度保洁...',
  title           VARCHAR(200)  NOT NULL DEFAULT '' COMMENT '订单标题',
  duration        DECIMAL(4, 1) NOT NULL DEFAULT 0 COMMENT '服务时长(小时)',
  price           DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '订单金额(元)',

  -- 地址信息
  address_short   VARCHAR(100)  NOT NULL DEFAULT '' COMMENT '短地址（列表显示）',
  address_full    VARCHAR(255)  NOT NULL DEFAULT '' COMMENT '完整地址（详情页）',
  address_extra   VARCHAR(255)  NOT NULL DEFAULT '' COMMENT '额外地址提示（地铁/地标）',
  lat             DECIMAL(10, 7) NOT NULL DEFAULT 0 COMMENT '纬度',
  lng             DECIMAL(10, 7) NOT NULL DEFAULT 0 COMMENT '经度',
  distance        DECIMAL(6, 2) NOT NULL DEFAULT 0.00 COMMENT '距离(公里)',

  -- 时间信息
  start_time      DATETIME               COMMENT '上门服务时间',
  published_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',

  -- 状态流转
  status          ENUM('待匹配', '进行中', '待上传', '审核中', '已完成', '驳回重做', '已取消')
                  NOT NULL DEFAULT '待匹配' COMMENT '订单状态',
  reject_reason   VARCHAR(500)           DEFAULT NULL COMMENT '驳回原因',

  -- 附加信息
  requirements    TEXT          COMMENT '服务要求',
  remark          TEXT          COMMENT '备注',
  is_urgent       TINYINT(1)    NOT NULL DEFAULT 0 COMMENT '是否加急：1=加急',
  bonus           DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '加急费(元)',
  photos          JSON          COMMENT '验收照片URL数组 ["url1","url2"]',
  icon_type       VARCHAR(50)   NOT NULL DEFAULT 'cleaning' COMMENT '图标类型：cleaning/deep/newhouse/glass',

  -- 验收
  picture_upload  TINYINT(1)    NOT NULL DEFAULT 0 COMMENT '是否已上传验收照片',
  verified_by     BIGINT                 DEFAULT NULL COMMENT '审核人ID (→ users.id)',
  verified_at     DATETIME               DEFAULT NULL COMMENT '审核时间',

  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  PRIMARY KEY (id),
  KEY idx_company (company_id),
  KEY idx_nanny (nanny_id),
  KEY idx_status (status),
  KEY idx_service (service_code),
  KEY idx_published (published_at),
  KEY idx_composite (status, service_code, published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';


-- ========================================================
-- 3. 抢单记录表 bids
--    记录阿姨对订单发起的抢单请求
--    一条订单可被多个阿姨抢单（暂不做多选竞标，只记录）
-- ========================================================
DROP TABLE IF EXISTS bids;
CREATE TABLE bids (
  id              BIGINT        NOT NULL AUTO_INCREMENT,
  order_id        BIGINT        NOT NULL COMMENT '订单ID (→ orders.id)',
  nanny_id        BIGINT        NOT NULL COMMENT '抢单阿姨ID (→ users.id)',
  bid_price       DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '抢单时价格快照',
  estimated_duration DECIMAL(4, 1) NOT NULL DEFAULT 0 COMMENT '预估时长(小时)',
  status          ENUM('pending', 'accepted', 'rejected')
                  NOT NULL DEFAULT 'pending' COMMENT '状态：pending=待处理，accepted=已接受，rejected=已拒绝',
  accepted_at     DATETIME               DEFAULT NULL COMMENT '接受时间',
  rejected_at     DATETIME               DEFAULT NULL COMMENT '拒绝时间',
  reject_reason   VARCHAR(500)           DEFAULT NULL COMMENT '拒绝原因',
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '抢单时间',
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  PRIMARY KEY (id),
  UNIQUE KEY uk_order_nanny (order_id, nanny_id) COMMENT '同一订单同一阿姨只能抢单一次',
  KEY idx_order (order_id),
  KEY idx_nanny (nanny_id),
  KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='抢单记录表';


-- ========================================================
-- 4. 认证审核表 verifications
--    存储阿姨资质和公司资质的认证审核
-- ========================================================
DROP TABLE IF EXISTS verifications;
CREATE TABLE verifications (
  id              BIGINT        NOT NULL AUTO_INCREMENT,
  user_id         BIGINT        NOT NULL COMMENT '申请人ID (→ users.id)',
  type            ENUM('nanny_qualification', 'company_license', 'order_completion', 'identity')
                  NOT NULL COMMENT '认证类型：nanny_qualification=阿姨资质，company_license=公司执照，order_completion=订单完成证明，identity=实名认证',
  certificate_url VARCHAR(500)  NOT NULL DEFAULT '' COMMENT '证件/照片URL',
  certificate_name VARCHAR(100) NOT NULL DEFAULT '' COMMENT '证件名称',
  status          ENUM('pending', 'approved', 'rejected')
                  NOT NULL DEFAULT 'pending' COMMENT '审核状态：pending=待审核，approved=通过，rejected=驳回',
  reject_reason   VARCHAR(500)           DEFAULT NULL COMMENT '驳回原因',
  verified_by     BIGINT                 DEFAULT NULL COMMENT '审核人ID (→ users.id)',
  verified_at     DATETIME               DEFAULT NULL COMMENT '审核时间',
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '提交时间',
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  PRIMARY KEY (id),
  KEY idx_user (user_id),
  KEY idx_type (type),
  KEY idx_status (status),
  KEY idx_user_type (user_id, type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='认证审核表';


-- ========================================================
-- 初始种子数据（Mock）
-- ========================================================

-- 公司账号
INSERT INTO users (phone, role, nickname, avatar_url, city, lat, lng, company_name, status) VALUES
('4008888888', 'company', '喜云家政', '/avatars/company.png', '昆明市', 25.0389, 102.7183, '喜云家政服务有限公司', 1);

-- 阿姨账号（5位模拟阿姨）
INSERT INTO users (phone, role, nickname, avatar_url, city, lat, lng, credibility_level, total_orders, rating, review_count, service_years, balance) VALUES
('13800000001', 'nanny', '张阿姨', '/avatars/nanny1.png', '昆明市', 24.8977, 102.7163, '金牌', 128, 4.90, 102, 3, 2560.00),
('13800000002', 'nanny', '李阿姨', '/avatars/nanny2.png', '昆明市', 24.9088, 102.7356, '银牌', 86, 4.80, 78, 2, 1280.00),
('13800000003', 'nanny', '王阿姨', '/avatars/nanny3.png', '昆明市', 24.8756, 102.6789, '金牌', 156, 4.95, 138, 5, 3680.00),
('13800000004', 'nanny', '刘阿姨', '/avatars/nanny4.png', '昆明市', 24.8656, 102.6987, '普通', 32, 4.50, 28, 1, 380.00),
('13800000005', 'nanny', '陈阿姨', '/avatars/nanny5.png', '昆明市', 24.8512, 102.8234, '银牌', 64, 4.75, 56, 2, 980.00);

-- 初始订单（20条模拟数据）
INSERT INTO orders (company_id, service_code, service_name, title, duration, price, address_short, address_full, address_extra, lat, lng, distance, start_time, status, requirements, remark, is_urgent, bonus, icon_type, published_at) VALUES
(1, 'daily', '日常保洁', '日常保洁 2-3小时', 2.5, 168.00, '五华区正义坊购物中心', '五华区正义路100号正义坊购物中心A座1502', '近地铁3号线五一路站，步行约400m', 24.8977, 102.7163, 3.2, '2026-07-30 14:00:00', '待匹配', '需自备抹布、需自备清洁剂、有宠物', '家里有两只布偶猫，打扫时请注意关好门窗。', 1, 50.00, 'cleaning', '2026-07-30 09:00:00'),
(1, 'deep', '深度保洁', '深度保洁 4-5小时', 4.5, 388.00, '盘龙区同德昆明广场', '盘龙区北京路98号同德昆明广场B座601', '近地铁2号线白云路站，步行约300m', 24.9088, 102.7356, 5.1, '2026-07-30 09:00:00', '待匹配', '需自备工具、高温消毒', '厨房重点清洁油污，卫生间需除垢消毒。', 0, 0.00, 'deep', '2026-07-30 08:00:00'),
(1, 'new_house', '开荒保洁', '新房开荒保洁 4-5小时', 4.5, 680.00, '西山区南亚风情第壹城', '西山区滇池路569号南亚风情第壹城C座802', '近地铁5号线大坝站，步行约200m', 24.8756, 102.6789, 8.7, '2026-07-31 10:00:00', '待匹配', '需自备工具、装修后保洁', '新装修房屋，主要客厅卧室，面积90平左右。', 0, 0.00, 'newhouse', '2026-07-30 10:00:00'),
(1, 'glass', '玻璃清洗', '玻璃清洗 2小时', 2.0, 258.00, '官渡区昆明国际会展中心', '官渡区世纪大道1688号昆明国际会展中心A馆305', '近地铁1号线福德站，步行约500m', 24.8872, 102.7987, 4.5, '2026-07-30 15:30:00', '进行中', '玻璃清洁', '高层作业，需要有高空作业经验。', 0, 0.00, 'glass', '2026-07-30 07:00:00'),
(1, 'daily', '日常保洁', '日常保洁 3小时', 3.0, 198.00, '五华区昆明百货大楼', '五华区青年路488号昆明百货大楼B座1201', '近地铁2号线穿心鼓楼站，步行约350m', 24.9012, 102.7145, 6.3, '2026-07-31 14:00:00', '待匹配', '需自备抹布', '', 0, 0.00, 'cleaning', '2026-07-30 06:00:00'),
(1, 'deep', '深度保洁', '厨房深度清洁 2小时', 2.0, 288.00, '盘龙区中产风尚中心', '盘龙区穿金路721号中产风尚中心二期D座503', '近地铁3号线北辰站，步行约450m', 24.9456, 102.7321, 12.0, '2026-08-01 09:00:00', '待匹配', '需自备工具', '油烟机需要重点清洁，客户要求较高。', 0, 0.00, 'deep', '2026-07-30 05:00:00'),
(1, 'daily', '日常保洁', '日常保洁 2小时', 2.0, 158.00, '西山区润城二区', '西山区前卫西路300号润城二区16栋201', '近地铁5号线前卫西路站，步行约250m', 24.8656, 102.6987, 7.8, '2026-07-30 10:00:00', '待匹配', '', '', 0, 0.00, 'cleaning', '2026-07-30 04:00:00'),
(1, 'appliance', '家电清洗', '油烟机清洗 1小时', 1.0, 188.00, '官渡区银海领域小区', '官渡区春城路256号银海领域小区12栋302', '近地铁2号线日新路站，步行约300m', 24.8723, 102.7765, 5.6, '2026-07-30 16:00:00', '待匹配', '', '油烟机使用两年未清洗，油污较重。', 0, 0.00, 'cleaning', '2026-07-30 03:00:00'),
(1, 'new_house', '开荒保洁', '别墅开荒保洁 8小时', 8.0, 1280.00, '盘龙区世博生态城', '盘龙区世博路10号世博生态城半山邻里B区8栋', '近地铁5号线世博园站，步行约600m', 24.9789, 102.7654, 15.2, '2026-08-02 08:30:00', '待匹配', '需自备工具、装修后保洁', '复式楼，上下两层，面积280平。', 0, 0.00, 'newhouse', '2026-07-30 02:00:00'),
(1, 'glass', '玻璃清洗', '全屋玻璃清洗 3小时', 3.0, 328.00, '五华区金鼎科技园', '五华区学府路68号金鼎科技园18号综合楼502', '近地铁4号线金鼎山北路站，步行约200m', 24.9212, 102.6876, 4.2, '2026-07-31 11:00:00', '待匹配', '玻璃清洁', '共12扇窗户，包括阳台落地窗。', 0, 0.00, 'glass', '2026-07-30 01:00:00'),
(1, 'daily', '日常保洁', '日常保洁 2-3小时', 2.5, 168.00, '西山区湖畔之梦小区', '西山区广福路488号湖畔之梦小区15栋101', '近地铁5号线大坝站，步行约500m', 24.8567, 102.7012, 9.5, '2026-07-30 14:30:00', '进行中', '有宠物', '家里有一只金毛犬，请注意。', 0, 0.00, 'cleaning', '2026-07-29 22:00:00'),
(1, 'deep', '深度保洁', '深度保洁 3-4小时', 3.5, 358.00, '官渡区世纪城', '官渡区金源大道1号世纪城华春苑20栋1801', '近地铁1号线珥季路站，步行约400m', 24.8512, 102.8234, 11.3, '2026-07-30 10:30:00', '待匹配', '需自备清洁剂、高温消毒', '家里有老人，需要注意消毒。', 0, 0.00, 'deep', '2026-07-29 20:00:00'),
(1, 'daily', '日常保洁', '日常保洁 2小时', 2.0, 158.00, '五华区翠湖公园', '五华区翠湖北路100号翠湖公园附近小区', '近地铁3号线五一路站', 24.8987, 102.7156, 2.8, '2026-07-30 15:00:00', '进行中', '', '急需保洁，客户在家等待', 1, 0.00, 'cleaning', '2026-07-29 18:00:00'),
(1, 'glass', '玻璃清洗', '玻璃清洗 2小时', 2.0, 228.00, '盘龙区金星小区', '盘龙区白云路450号金星小区12栋602', '近地铁2号线白云路站', 24.9123, 102.7345, 4.3, '2026-07-30 16:00:00', '待匹配', '高空作业', '高层玻璃清洗', 1, 30.00, 'glass', '2026-07-29 16:00:00'),
(1, 'deep', '深度保洁', '深度保洁 3小时', 3.0, 288.00, '西山区万达广场', '西山区前兴路688号万达广场B座1803', '近地铁2号线大商汇站', 24.8756, 102.7123, 6.5, '2026-07-30 17:00:00', '待匹配', '高温消毒', '深度清洁', 0, 0.00, 'deep', '2026-07-29 14:00:00'),
(1, 'appliance', '家电清洗', '空调清洗 1小时', 1.0, 128.00, '官渡区新螺蛳湾', '官渡区商英街168号新螺蛳湾商贸城二期', '近地铁1号线南部汽车站', 24.8345, 102.8567, 8.9, '2026-07-31 09:00:00', '待匹配', '', '空调清洗', 0, 0.00, 'cleaning', '2026-07-29 12:00:00'),
(1, 'new_house', '开荒保洁', '新房开荒保洁 6小时', 6.0, 880.00, '五华区泛亚新区', '五华区陈家营路300号泛亚新区万科城', '近地铁4号线大河埂站', 24.9345, 102.6543, 12.5, '2026-07-31 14:00:00', '待匹配', '装修后保洁', '新发布加急单', 1, 100.00, 'newhouse', '2026-07-29 10:00:00'),
(1, 'daily', '日常保洁', '日常保洁 3小时', 3.0, 198.00, '盘龙区北辰财富中心', '盘龙区北京路1010号北辰财富中心D座', '近地铁2号线北辰站', 24.9234, 102.7567, 5.6, '2026-07-30 18:00:00', '已完成', '', '晚间保洁', 0, 0.00, 'cleaning', '2026-07-29 08:00:00'),
(1, 'daily', '日常保洁', '日常保洁 2小时', 2.0, 148.00, '五华区小西门', '五华区东风西路120号小西门商业大厦', '近地铁3号线五一路站', 24.8956, 102.7189, 3.5, '2026-07-30 14:30:00', '审核中', '', '急需保洁', 1, 20.00, 'cleaning', '2026-07-29 06:00:00'),
(1, 'deep', '深度保洁', '深度保洁 4小时', 4.0, 428.00, '西山区滇池度假区', '西山区滇池路1288号滇池度假区海埂大坝旁', '近地铁5号线大坝站', 24.8456, 102.6876, 9.8, '2026-08-01 10:00:00', '待匹配', '高温消毒', '深度保洁', 0, 0.00, 'deep', '2026-07-29 00:00:00');

-- 初始抢单记录
INSERT INTO bids (order_id, nanny_id, bid_price, estimated_duration, status, created_at) VALUES
(4, 2, 258.00, 2.0, 'accepted', '2026-07-30 08:00:00'),
(11, 1, 168.00, 2.5, 'accepted', '2026-07-30 08:30:00'),
(13, 3, 158.00, 2.0, 'accepted', '2026-07-30 09:00:00'),
(18, 1, 198.00, 3.0, 'accepted', '2026-07-29 10:00:00'),
(19, 4, 148.00, 2.0, 'pending', '2026-07-29 12:00:00');

-- 更新订单的 nanny_id（已被接受的抢单）
UPDATE orders SET nanny_id = 2 WHERE id = 4;
UPDATE orders SET nanny_id = 1 WHERE id = 11;
UPDATE orders SET nanny_id = 3 WHERE id = 13;
UPDATE orders SET nanny_id = 1 WHERE id = 18;
