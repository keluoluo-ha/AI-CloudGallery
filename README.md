# AI Cloud Gallery · 跨境电商素材中台

面向跨境电商运营团队的商品图片管理与生产平台。围绕店铺、SKU 和目标平台管理素材，支持 AI 异步生成、人工审核、规格校验、缺口分析和 ZIP 交付。

仓库 [AI-CloudGallery](https://github.com/keluoluo-ha/AI-CloudGallery.git)

## 核心功能

- **店铺与权限**：复用空间模型管理个人和团队店铺，按角色控制素材查看、上传、编辑及成员管理。
- **商品与素材**：维护店铺 SKU，绑定原图、素材类型、平台及来源图片，支持上传、搜索和协同编辑。
- **AI 生成**：通过阿里云图像处理接口提交抠图、白底图和场景图任务，使用 RabbitMQ 异步消费并查询状态。
- **平台校验**：内置 Amazon、Shopee、TikTok Shop、Temu 的项目规格规则，检查尺寸、比例、格式和文件大小。
- **审核与分析**：AI 产物进入待审核状态。仅审核通过且满足规格的素材计入齐备率，缺口看板支持选择原图补图。
- **平台交付**：按店铺和平台导出合格素材 ZIP，文件按 SKU、平台、类型和序号命名。

## 系统架构

```mermaid
flowchart TB
  U[运营人员 / 审核人员 / 店铺管理员] --> UI[Vue 3 前端]
  UI -->|HTTP / REST| API[Spring Boot API]
  UI <-->|WebSocket| WS[协同编辑]
  API --> AUTH[Sa-Token / 店铺权限]
  AUTH --> BIZ[商品与素材服务]
  BIZ --> RULE[规格校验 / 审核 / 缺口分析]
  RULE --> ZIP[ZIP 交付]
  BIZ --> ORM[MyBatis-Plus / ShardingSphere]
  RULE --> ORM
  ORM --> DB[(MySQL)]
  API --> CACHE[(Redis / 会话与缓存)]
  API --> LOCAL[Caffeine 本地缓存]
  WS --> DIS[Disruptor]
  BIZ --> COS[(腾讯云 COS)]
  ZIP --> COS
  API --> TASK[AI 任务服务]
  TASK --> ORM
  TASK --> MQ[RabbitMQ]
  MQ --> WORK[AI 任务消费者]
  WORK --> AI[阿里云图像处理]
  WORK --> BIZ
  API --> VIEW[浏览量消息]
  VIEW --> MQ
  MQ --> COUNT[浏览量消费者]
  COUNT --> CACHE
```

## 商品素材业务流程

```mermaid
flowchart TD
  A[创建店铺与 SKU] --> B[上传并绑定原图]
  B --> C[选择目标平台]
  C --> D[计算规格合格且审核通过的素材缺口]
  D --> E{存在缺口?}
  E -->|是| F[选择原图和素材类型]
  F --> G[提交 AI 任务]
  G --> H[RabbitMQ 消费 / 云端生成]
  H --> I{生成成功?}
  I -->|否| J[查看失败原因并重试]
  J --> G
  I -->|是| K[素材进入待审核]
  K --> L{人工审核}
  L -->|驳回| F
  L -->|通过| M[校验平台规格]
  M --> D
  E -->|否| N[按平台导出 ZIP]
```

## 技术栈

```mermaid
flowchart LR
  subgraph Frontend[前端]
    V[Vue 3 / TypeScript]
    UI[Ant Design Vue]
    BUILD[Vite / Axios / Pinia / Vue Router]
    CHART[ECharts]
  end
  subgraph Backend[后端]
    J[Java 11 / Spring Boot 2.7]
    P[MyBatis-Plus / ShardingSphere]
    S[Sa-Token / Spring Session]
    W[WebSocket / Disruptor]
    DOC[Knife4j]
  end
  subgraph Infra[数据与集成]
    DB[(MySQL)]
    R[(Redis)]
    C[Caffeine]
    M[RabbitMQ]
    O[腾讯云 COS]
    A[阿里云 AI]
  end
  Frontend --> Backend
  P --> DB
  S --> R
  J --> C
  J --> M
  J --> O
  M --> A
```

## 目录结构

```text
当前仓库/                       Java 后端
  src/main/java/.../
    controller/                 REST 接口
    service/                    商品、素材、审核、交付及 AI 业务
    consumer/                   RabbitMQ 消费者
    auth/                       店铺权限
    manager/                    上传、分片及协同管理
    model/                      实体、DTO、枚举与 VO
  src/main/resources/
    application.yml             服务配置
    db/                         电商与 AI 任务增量 SQL
  src/test/                     后端测试
../picture-frontend/            Vue 前端（独立工作目录，需单独获取）
  src/pages/                    工作台、店铺与分析页面
  src/components/               缺口看板、生成弹窗等
  src/api/                      API 封装
../改造说明.md                  本地改造设计记录
../T8-验收报告.md               本地历史联调记录
../t8_acceptance.py             本地历史验收脚本
```

## 本地运行

### 依赖

准备 JDK 11、Maven、Node.js、MySQL、Redis、RabbitMQ。真实图片上传和 AI 生成还需要腾讯云 COS 与阿里云 AI 的有效配置。

### 数据库

创建 `yu_picture` 数据库，先导入图库基础表结构，再执行 `src/main/resources/db/01_ecommerce_schema.sql` 和 `02_ai_task_schema.sql`。增量 SQL 依赖已有的 picture 等基础表。已有数据库执行前请备份并核对字段及分表结构。

### 后端

通过环境变量配置数据库密码和云服务凭据。配置项以 `application.yml` 为准，包括 `DB_PASSWORD`、`SECRETID`、`SECRETKEY`、`REGION`、`COS_BUCKET`、`COS_HOST`、`API_KEY`。根据环境调整 Redis 和 RabbitMQ 连接配置。不要提交密钥。

```bash
cd .
mvn spring-boot:run
```

默认 API 地址为 `http://localhost:8123/api`。

### 前端

```bash
cd picture-frontend
npm ci
npm run dev
```

打开 Vite 输出的地址。开发代理指向 `http://localhost:8123`。

```bash
npm run type-check
npm run build-only
```

当前完整构建的类型检查仍有历史错误。Vite 打包可单独执行，发布前需处理类型错误。

## 使用流程

1. 登录并创建或进入店铺。
2. 创建 SKU，上传商品原图并绑定商品。
3. 在素材缺口看板选择平台和素材类型，确认原图后提交 AI 任务。
4. 在素材详情中审核生成结果。
5. 查看齐备率，在店铺页选择平台导出 ZIP。

## 验证

```bash
cd .
mvn -Dtest=DeliveryServiceTest test
```

交付规则测试覆盖审核状态、尺寸、格式、TikTok 竖图及 ZIP 命名。真实 COS、消息队列和 AI 调用需要配置服务后进行端到端验证。历史验收记录位于本地工作区的 T8-验收报告.md。

## 规则说明

平台规则集中在后端枚举中，需根据实际运营地区、类目及平台最新要求维护。白底、拼图和文字等视觉要求由审核人员确认。历史 WebP 图片不会自动转换为 JPG，需重新生成或上传符合规格的素材后交付。
