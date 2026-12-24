# npm-tools

### 描述

发布npm包的一些工具脚本

### 安装

```shell
npm i --save @kne/npm-tools
```

### 概述

@kne/npm-tools 是一个 npm 包管理工具集，提供了一系列用于 npm 包发布、版本管理、项目初始化和部署的命令行工具。

### 主要特性

- **版本管理**：支持获取最新版本、自动递增主版本号/次版本号/修订号
- **项目初始化**：提供多种项目模板，支持 Node.js、前端、微信小程序等多种类型项目快速创建
- **包下载部署**：支持从 npm 下载指定包，支持 manifest 部署、package 部署、project 部署
- **Prompts 部署**：支持按类型批量部署 prompts 包，自动拉取并整合 MD 文档
- **入口文件生成**：自动生成带有运行时配置的入口 HTML 文件
- **Manifest 生成**：自动生成项目清单文件和远程组件配置
- **应用打包**：`packApp` 检查全栈 / 后端业务应用的部署包结构（含 `server/env.schema.json`）后打 zip，可直接上传到应用中心

### 使用场景

- npm 包开发者进行版本管理和发布
- 快速初始化标准化的项目模板
- 部署远程组件和微前端应用
- 打包并上传应用中心部署包，配合 developer-document MCP 登记版本与部署
- 批量管理和部署 AI Prompts 文档
- 生成项目构建产物清单


### 示例

### API

### 命令行接口

#### 版本管理命令

| 命令 | 参数 | 说明 |
|------|------|------|
| `latestVersion` | `<package-name>` | 获取指定包的最新版本号 |
| `nextMajorVersion` | - | 递增主版本号（如 1.0.0 → 2.0.0） |
| `nextMinorVersion` | - | 递增次版本号（如 1.0.0 → 1.1.0） |
| `nextPatchVersion` | - | 递增修订号（如 1.0.0 → 1.0.1） |

#### 包信息命令

| 命令 | 参数 | 说明 |
|------|------|------|
| `packageInfo` | `<key>` | 获取当前项目 package.json 中的字段值 |

**packageInfo 特殊字段说明：**

| 字段名 | 说明 |
|--------|------|
| `name` | 包名（不含 scope） |
| `packageName` | 完整包名（含 scope） |
| `packageScope` | scope 名称 |

#### 下载与部署命令

| 命令 | 参数 | 说明 |
|------|------|------|
| `download` | `<npm-package-name>` | 下载指定的 npm 包 |
| `deploy` | - | 执行 manifest 部署 |
| `deployPackage` | - | 执行 package 部署 |
| `deployProject` | - | 执行 project 部署 |
| `deployPrompts` | `[type]` | 部署 prompts 文档 |
| `localeToI18n` / `locale-to-i18n` | `[--root] [--out] [--include-server] [--dry-run]` | 将项目及依赖包（含 `@kne/react-intl` 且有 `dist/locale`）的语言包导出为 IntlAdmin `.i18n` |
| `initDevDocumentMcp` | `[--target] [--sync-url] [--mcp-url] [--token] [--skip-sync] [--skip-skills] [--skills-only] [--skills-dir] [--dry-run]` | 初始化 developer-document MCP，按目标安装技能 / 规则，并自动同步待上传数据 |
| `installSkills` | `[--target] [--sync-url] [--token] [--type] [--name] [--category] [--dry-run]` | 单独重装技能 / 规则（不写 MCP 配置） |
| `generateOpenApiSignature` | `[--app-id] [--app-secret] [--expire-seconds]` | 生成 developer-document Open API 签名参数（输出 JSON） |
| `packApp` | `[--dir] [--out] [--name] [--version] [--upload] [--api-url] [--token]` | 检查并打包应用中心部署包（zip），可上传到 developer-document 并输出 `fileId` |
| `init` | `<project> [template] [--<prompt>=<value>] [-y]` | 使用模板初始化项目；传入任意 `--<prompt>` 或 `-y` 时跳过交互 |

#### init

通过模板初始化新项目，支持命令行直接传入模板 prompt 以跳过交互（含模板 `prompts.json` 中的自定义 prompt）。

| 选项 | 说明 |
|------|------|
| `--<prompt>=<value>` / `--<prompt> <value>` | 注入 prompt 值，如 `--packageName=@kne/demo --description="描述"`；短横线 / 下划线自动转 camelCase |
| `-y`, `--yes` | 所有未传的 prompt 使用默认值，不询问 |
| `-h`, `--help` | 打印 init 帮助 |

传入任意 `--<prompt>` 或 `-y` 即进入非交互模式；不传 template 时默认使用 `@kne-template/node`。

```bash
npx @kne/npm-tools init remote-ssr @kne-template/node --packageName=@kne/remote-ssr --description="SSR 渲染器"
npx @kne/npm-tools init demo --yes
```

#### packApp

在全栈 / 后端业务应用根目录执行：先检查包结构，**全部通过才打包**；检查失败时一次列出所有问题并以非 0 退出。

| 检查项 | 要求 |
|------|------|
| 根目录 | `package.json` 存在且为合法 JSON |
| 前端产物 | `build/` 含 `index.html`、`entry.html`、`entry-prod.html` 之一（先执行前端构建） |
| 服务端 | `server/package.json`、`server/index.js` 存在；`server/package.json` 不含 `file:` / `link:` 本地依赖 |
| 环境变量声明 | `server/env.schema.json` 存在、为合法 JSON：`type` 为 `object`、`properties` 为对象且每项为对象、`type` 为合法 JSON 类型、`required` 只能引用已声明的键 |
| SQL 迁移 | `server/sql/*.sql` 文件名只含 `[A-Za-z0-9_-.]` |
| 菜单声明（可选） | 存在 `server/menus.json` 时检查：合法 JSON、`schemaVersion` 为 1、`integration` 为 `remote` / `iframe` / `blank`；remote 模式 `remote.name` 等于应用 name（`--name` 或 package name）、`src/components/{preset}`（默认 `ComponentPreset`）与每个叶子菜单的 `component` 目录存在；`permission` 必须在 `server/libs/permissions.js` 声明的权限树里；`key` 匹配 `[a-z0-9-]` 且同级唯一、最多两级；iframe / blank 叶子需 `path`。没有声明任何菜单只给警告 |

zip 根目录直接包含 `package.json`、`build/`、`server/`；排除 `node_modules`、`.git`、`.DS_Store`、`.env*`、`server/build`、`*.log`、本地 sqlite 库（`*.db` / `*.sqlite`）。

| 选项 | 说明 |
|------|------|
| `--dir` | 项目根目录，默认当前目录 |
| `--out` | 输出 zip 路径，默认 `<系统临时目录>/kne-app-package/<name>-<version>.zip` |
| `--name` | 应用中心中的应用 name，默认取根 `package.json` 的 `name`（去掉 scope、转小写） |
| `--version` | 版本号，默认取根 `package.json` 的 `version` |
| `--upload` | 打包后以长期令牌 `POST <apiUrl>/app-package/upload`（multipart：`name`、`version`、`file`），输出 `fileId` |
| `--api-url` | 覆盖 `~/.kne_document/config.json` 的 `remote.apiUrl` / `remote.syncUrl` |
| `--token` | 覆盖 `~/.kne_document/config.json` 的 `remote.token` |

上传需应用已在应用中心创建，且令牌所属用户为管理员。拿到 `fileId` 后，用 developer-document MCP `upload_app_version`（`name`、`version`、`fileId`）登记版本，再 `deploy_app` 部署。

```bash
# 只检查并打包
npx @kne/npm-tools packApp

# 打包并上传（先执行过 initDevDocumentMcp）
npx @kne/npm-tools packApp --upload --name my-app
```

#### generateOpenApiSignature

生成 CI 调用 developer-document Open API 所需的签名与请求头（算法与 `@kne/fastify-signature/generateSignature` 一致）。

| 选项 | 说明 |
|------|------|
| `--app-id` | Open API App ID；缺省读 `DEVELOPER_DOCUMENT_OPENAPI_APP_ID` / `OPENAPI_APP_ID` |
| `--app-secret` | Open API App Secret；缺省读 `DEVELOPER_DOCUMENT_OPENAPI_APP_SECRET` / `OPENAPI_APP_SECRET` |
| `--expire-seconds` | 签名有效期秒数，默认 `180` |

```shell
npx @kne/npm-tools generateOpenApiSignature \
  --app-id "$OPENAPI_APP_ID" \
  --app-secret "$OPENAPI_APP_SECRET"
```

输出 JSON 含 `appId`、`timestamp`、`expire`、`signature` 及可直接用于请求的 `headers`（`x-openapi-*`）。

#### initDevDocumentMcp

写入本地 kne_document 连接配置，并按目标客户端合并 MCP 服务（`developer-document`）。

| 选项 | 说明 |
|------|------|
| `--target` | MCP 安装目标：`cursor`（合并到 `~/.cursor/mcp.json`）、`workbuddy`（合并到 `~/.workbuddy/mcp.json`，`type: "http"`）；省略时交互选择 |
| `--sync-url` | worklog / experience 同步 API 根地址（REST 上传），也是技能清单的取数地址 |
| `--mcp-url` | HTTP MCP 端点完整地址；省略时为 `<sync-url>/mcp` |
| `--token` | 登录 token（MCP 配置写 `Authorization: Bearer`；REST 同步用 `x-user-token`） |
| `--skip-sync` | 跳过初始化后的本地 worklog / experience 同步 |
| `--skip-skills` | 跳过技能 / 规则安装 |
| `--skills-only` | 只重装技能 / 规则，不写 config 与 MCP 配置 |
| `--skills-dir` | 覆盖默认的技能落盘目录 |
| `--dry-run` | 仅预览待同步文件与技能落盘，不实际写入 |

`--api-url` 仍可作为 `--sync-url` 的兼容别名。

```shell
npx @kne/npm-tools initDevDocumentMcp \
  --target cursor \
  --sync-url <developer-document-api-v1-base> \
  --mcp-url <developer-document-mcp-endpoint> \
  --token "<登录 token>"
```

初始化完成后会自动检查 `~/.kne_document/worklog` 与 `experience` 下是否有待同步 JSON；若有则按 `sync-registry.json` 规则上传。

初始化还会调用 `GET <sync-url>/skill/export?target=<target>` 取安装清单并落盘：

- `cursor`：规则 → `~/.cursor/rules/<name>.mdc`，技能 → `~/.cursor/skills/<name>/SKILL.md`
- `workbuddy`：全部 → `~/.workbuddy/skills/<name>/SKILL.md`；`alwaysApply=true` 的规则额外把「摘要 + 全文路径」写进用户级 `MEMORY.md` 的托管区块（`<!-- BEGIN managed:developer-document:skills -->`），保证每会话必加载
- 路径白名单校验、写前 `.bak.<时间戳>` 备份、`contentHash` 幂等；`MEMORY.md` 区块外内容逐字节不变，标记重复或路径越界会拒绝写入
- `MEMORY.md` 由 CLI 自动定位：唯一 `~/.workbuddy/user-*-personal/` 账号目录时直接使用，**文件不存在则新建**（内容仅托管区块）；多账号目录时只认已存在且唯一命中的文件；账号目录缺失或多账号歧义才告警跳过，技能文件照常安装
- 结果记录在 `~/.kne_document/skill-install-manifest.json`；技能安装失败只告警，不回滚 MCP 配置

规则写入 `MEMORY.md` 后需**新建会话**才会生效。单独重装可用 `npx @kne/npm-tools installSkills --target workbuddy --sync-url <api-v1-base> --token "<token>"`。

#### localeToI18n

扫描并合并两类语言包，按邻近 `withLocale` / `dist` 入口中的 `namespace`（缺省 `global`）生成 `.i18n`：

1. 项目源码：`**/locale/{zh-CN,en-US,...}.{js,json}`
2. `package.json` 依赖：依赖包自身含 `@kne/react-intl`，且 `dist` 下存在 `locale` 目录

规则：

- 文件名：`{namespace}.{locale}.i18n`
- 正文：`code="value"`（每行一条）
- 单文件：直接写入 `--out` 目录
- 多文件：打包为 `{out}.zip`（如默认 `i18n-export.zip`）
- 同 `namespace+locale+code` 冲突时，**项目源码覆盖依赖包**

```shell
# 在项目根目录
npx @kne/npm-tools localeToI18n

# 指定目录（例：telent-coach）
npx @kne/npm-tools localeToI18n --root /path/to/telent-coach --out /path/to/telent-coach/i18n-export

# 兼容位置参数
npx @kne/npm-tools localeToI18n /path/to/telent-coach ./i18n-export

# 包含 server/ 下 locale
npx @kne/npm-tools localeToI18n --include-server

# 只预览不写文件
npx @kne/npm-tools localeToI18n --dry-run
```

#### deployPrompts 类型参数

| 类型值 | 说明 |
|--------|------|
| `frontend-libs` | 前端库 prompts |
| `frontend-remote-components` | 前端远程组件 prompts |
| `frontend-project` | 前端项目 prompts |
| `node-libs` | Node.js 库 prompts |
| `fastify-libs` | Fastify 库 prompts |
| `fastify-project` | Fastify 项目 prompts |
| `other` | 自定义包名（交互式输入） |

#### 项目初始化命令

| 命令 | 参数 | 说明 |
|------|------|------|
| `init` | `<project-name> [template]` | 初始化项目 |

模板 `prompts.json` 中的每个问题可声明 `when`，根据已回答的问题决定是否继续提问：

```json
{
  "name": "clientLayout",
  "type": "select",
  "when": {
    "name": "includeClient",
    "equals": true
  },
  "options": {
    "message": "Client 使用哪种布局？",
    "default": "system-layout"
  }
}
```

条件支持：

- `"when": "fieldName"`：字段值为真时提问
- `{ "name": "fieldName", "equals": value }`
- `{ "name": "fieldName", "notEquals": value }`
- `{ "name": "fieldName", "includes": [value1, value2] }`
- `{ "all": [...] }` / `{ "any": [...] }`：组合多个条件

条件不满足时会使用问题顶层 `default` 或 `options.default` 作为模板参数（若已配置）。

**可选模板列表：**

| 模板名称 | 包名 | 说明 |
|----------|------|------|
| NodeJS Libs | `@kne-template/node` | Node.js 库模板 |
| Fastify Server Project | `@kne-template/fastify-server` | Fastify 服务端项目 |
| Fastify Libs | `@kne-template/fastify-libs` | Fastify 库模板 |
| Fastify Business Project | `@kne-template/fastify-app` | Fastify 业务项目 |
| Fullstack Biz App | `@kne-template/fullstack-biz-app` | 全栈 BizUnit 业务项目（可选 Tenant/客户端） |
| Frontend Libs | `@kne-template/libs` | 前端库模板 |
| Remote Components | `@kne-template/remote` | 远程组件模板 |
| Business Project | `@kne-template/project` | 业务项目模板 |
| WeChat Miniprogram Libs | `@kne-template/miniprogram-libs` | 微信小程序库模板 |
| WeChat Miniprogram Project | `@kne-template/miniprogram-project` | 微信小程序项目模板 |

#### 其他命令

| 命令 | 参数 | 说明 |
|------|------|------|
| `entryHtml` | - | 生成入口 HTML 文件；远程组件项目同时生成 `remote-module-config*.json` |
| `manifest` | - | 生成 manifest 清单文件 |

#### entryHtml 与 remote-module-config

`entryHtml` 读取 `INDEX_HTML_PATH`（默认 `build/index.html`），按 `DEPLOY_URL`（支持 `{{APP_NAME}}`、`{{VERSION}}`）改写资源地址并注入 `window.runtimePublicUrl` / `window.runtimeApiUrl` / `window.runtimeEnv`，写入 `OUTPUT_HTML_PATH`（默认 `build/index.html`）。

若同目录 `asset-manifest.json` 中存在 `remoteEntry.js`（即远程组件项目），会在 `OUTPUT_HTML_PATH` 同目录额外生成远程组件调用配置，供宿主项目运行时 `preset({ remotes })` 使用：

| OUTPUT_HTML_PATH | 配置文件 |
|------|------|
| `build/entry-cn-prod.html` | `build/remote-module-config-cn-prod.json` |
| `build/entry.html` / `build/index.html` | `build/remote-module-config.json` |
| 其它（如 `build/main.html`） | `build/remote-module-config-main.json` |

可用 `REMOTE_MODULE_CONFIG_PATH` 指定输出路径。文件内容：

```json
{
  "name": "ai-interview-flowup",
  "url": "https://cdn.leapin-ai.com/leapin-ai-interview-flowup/cn-prod/df09fca",
  "tpl": "{{url}}",
  "version": "0.1.181"
}
```

- `name`：`COMPONENTS_NAME`，缺省取 `package.json` 的 `name`
- `url`：`DEPLOY_URL` 渲染结果（与 `window.runtimePublicUrl` 一致）；`DEPLOY_URL=/` 时为空串，表示与入口站点同源
- `version`：合法的 semver，可直接作为 `defaultVersion`。remote-loader 以 `remote_version`（`-./@` 转 `_`）作为容器全局变量名，因此按 asset-manifest.json 中 remoteEntry 的容器名（如 `ai_interview_flowup_0_1_181.js`）校验：`CURRENT_VERSION` / `package.json` 的 `version` 转换后与容器名一致则直接使用；否则容器名中的 `0_1_181` 还原为 `0.1.181`；容器名与 `name` 不匹配时回退 `CURRENT_VERSION` / `package.json` 的 `version`

本地单元测试：`npm test`（mocha，匹配 `test/**/*.test.js`）。PR 与发布流水线会执行该命令。

---

### 程序化 API

#### 导出方法

| 方法名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| `getLatestVersion(name)` | `name: string` | `Promise<string>` | 获取包最新版本 |
| `getNextMajorVersion()` | - | `Promise<string>` | 获取下一个主版本号 |
| `getNextMinorVersion()` | - | `Promise<string>` | 获取下一个次版本号 |
| `getNextPatchVersion()` | - | `Promise<string>` | 获取下一个修订号 |
| `getPackageInfo(key)` | `key: string` | `Promise<any>` | 获取 package.json 字段 |
| `initProject(name, template, version, options)` | `options: { answers, nonInteractive }` | `Promise<void>` | 初始化项目；传入 answers 或 nonInteractive 时跳过交互 |
| `deployPrompts(type)` | `type: string` | `Promise<void>` | 部署 prompts |
| `generateEntryHtml()` | - | `Promise<void>` | 生成入口 HTML |
| `generateManifest()` | - | `Promise<void>` | 生成 manifest |
| `deployManifest()` | - | `Promise<void>` | 部署 manifest |
| `deployPackage()` | - | `Promise<void>` | 部署 package |
| `deployProject()` | - | `Promise<void>` | 部署 project |
| `getRemoteModuleDocument(remote)` | `remote: { url, remote, tpl?, defaultVersion?, version? }` | `Promise<object>` | 用 remote-loader 解析部署地址并拉取 README.md |
| `getNpmPackageDocument(name)` | `name: string` | `Promise<object>` | 用 load-npm-info 获取 npm 包 README.md |
| `buildDocumentIndex(options)` | `{ id, version?, readme, packageName?, source?, readmeUrl?, outputDir? }` | `Promise<object>` | 切分 README 并写入文档索引目录 |
| `getDocumentIndexDir(override?)` | `override?: string` | `Promise<string>` | 索引根目录（见下） |
| `buildCatalogFromReadme(readme, id)` | - | `{ index, components }` | 仅切分解析，不写盘 |
| `initDevDocumentMcp(argv, options?)` | `argv: string[]`, `options?: { homedir?, prompt?, fetchImpl?, logger? }` | `Promise<object>` | 写入 kne_document 配置、安装 MCP 与技能，并同步待上传数据 |
| `installSkills(options)` | `{ manifest, target, homedir?, dryRun?, skillsDir?, logger? }` | `Promise<object>` | 把安装清单落盘（含 MEMORY.md 托管区块）并返回汇总 |
| `installSkills.runCli(argv, options?)` | `argv: string[]` | `Promise<object>` | 独立命令入口：拉清单 + 落盘 |
| `generateOpenApiSignature(options)` | `{ appId, appSecret, expireInSeconds?, now? }` | `{ appId, timestamp, expire, signature, headers }` | 生成 Open API 签名参数与 `x-openapi-*` 请求头 |
| `packApp(argv, options?)` | `argv: string[]`, `options?: { cwd?, homedir?, fetchImpl?, logger? }` | `Promise<{ name, version, out, size, fileCount, fileId }>` | 检查并打包应用中心部署包，`--upload` 时上传并返回 `fileId` |
| `packApp.checkAppPackage(rootDir)` | `rootDir: string` | `Promise<{ ok, errors, warnings, rootPkg, envSchema, sqlFiles }>` | 只做包结构检查，不打包 |
| `kneDocumentSync.*` | 见 `lib/kneDocumentSync.js` | - | 本地 kne_document 与服务端同步 |

#### initDevDocumentMcp

- 写入 `~/.kne_document/config.json`：`remote.syncUrl`、`remote.mcpUrl`、`token`
- `--target cursor`：合并 `developer-document` 到 `~/.cursor/mcp.json` 的 `mcpServers`
- `--target workbuddy`：合并到 `~/.workbuddy/mcp.json`（条目带 `type: "http"`），之后需在 WorkBuddy「连接器 → 自定义连接器」中信任并启用
- Phase 2 按目标安装技能 / 规则（见上文「初始化」），失败只告警不回滚 Phase 1
- 初始化后自动检查本地 worklog / experience 待同步项并上传（可用 `--skip-sync` 跳过）
- 已有配置会保留并合并，不会覆盖其它 MCP 服务

#### 文档索引目录

环境变量 `KNE_DOCUMENT_INDEXED_DIR`；未设置时为 `~/.kne_document_indexed`。目录不存在会自动创建。

落盘结构：`{root}/{id}/{version}/{meta,index,components}.json`（切分逻辑对齐 `fastify-live-components-site` 的 catalog）。

#### 使用示例

```javascript
const npmTool = require('@kne/npm-tools');

// 获取最新版本
const version = await npmTool.getLatestVersion('@kne/mini-core');

// 初始化项目
await npmTool.initProject('my-project', '@kne-template/libs');
await npmTool.initProject('my-project', '@kne-template/node', undefined, {
  answers: {packageName: '@kne/my-project', description: '项目描述'}
});

// 部署 prompts
await npmTool.deployPrompts('frontend-libs');

// 远程组件文档
const remoteDoc = await npmTool.getRemoteModuleDocument({
  url: 'https://cdn.leapin-ai.com',
  tpl: '{{url}}/components/@kne-components/{{remote}}/{{version}}/build',
  remote: 'components-core',
  defaultVersion: '0.5.33'
});
await npmTool.buildDocumentIndex({
  id: remoteDoc.remote,
  version: remoteDoc.version,
  readme: remoteDoc.readme,
  readmeUrl: remoteDoc.readmeUrl,
  source: 'remote'
});

// npm 包文档
const npmDoc = await npmTool.getNpmPackageDocument('@kne/md-doc');
await npmTool.buildDocumentIndex({
  id: npmDoc.packageName,
  version: npmDoc.version,
  packageName: npmDoc.packageName,
  readme: npmDoc.readme,
  source: 'npm'
});
```

---

### deployPrompts 输出结构

```
prompts/
├── prompts.json          # 部署记录（包名: 版本号）
├── prompts-libs/         # 按包名（不含 scope）组织
│   ├── README.md
│   └── *.md
├── prompts-remote-components/
│   ├── README.md
│   └── *.md
└── ...
```

**prompts.json 结构：**

```json
{
  "@kne/prompts-libs": "1.0.0",
  "@kne/prompts-remote-components": "2.1.0"
}
```
