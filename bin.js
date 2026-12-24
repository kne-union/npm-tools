#!/usr/bin/env node

const npmTool = require('./index');
const fs = require('fs-extra');
const path = require('path');
const downloadNpmPackage = require('@kne/fetch-npm-package');
const {select} = require('@inquirer/prompts');
const {parseInitArgs} = require('./lib/parseInitArgs');
const args = process.argv.slice(2);

const printHelp = () => {
    console.log(`Usage:
  npx @kne/npm-tools <command> [options]

Commands:
  packageInfo <name>              获取 npm 包信息
  latestVersion <name>            获取 npm 包最新版本号
  nextMajorVersion                将当前项目 version 升 major 并写回 package.json
  nextMinorVersion                将当前项目 version 升 minor 并写回 package.json
  nextPatchVersion                将当前项目 version 升 patch 并写回 package.json
  download <name[@version]>       下载指定 npm 包
  deploy                          执行 manifest 部署
  deployPackage                   执行 package 部署
  deployProject                   执行 project 部署
  deployPrompts [target]          执行 prompts 部署
  localeToI18n [options]          导出 locale 为 .i18n（详见该命令 -h）
  entryHtml                       生成入口 HTML
  manifest                        生成 manifest
  init <project> [template] [options]  使用模板初始化项目（详见 init --help）
  initDevDocumentMcp [options]    初始化 developer-document MCP 与 ~/.kne_document/config.json，并安装技能/规则
  installSkills [options]          单独重装技能 / 规则（不写 MCP 配置）
  generateOpenApiSignature [opts] 生成 Open API 签名并写入环境变量
  packApp [options]               检查并打包应用中心部署包，可 --upload 上传（详见该命令 -h）

Options:
  -h, --help                      打印帮助说明
`);
};

const printInitHelp = () => {
    console.log(`Usage:
  npx @kne/npm-tools init <project> [template] [options]

Options:
  --<prompt>=<value>              按模板 prompts 注入变量，如 --packageName=@kne/demo --description="描述"
  --<prompt> <value>              同上，空格分隔写法；支持 --package-name 转 camelCase
  -y, --yes                       全部使用默认值，不询问任何 prompt
  -h, --help                      打印本帮助说明

说明：
  传入任意 --<prompt> 或 -y 即进入非交互模式，未提供的 prompt 使用模板默认值；
  不传 template 时，非交互模式默认使用 @kne-template/node。

Examples:
  npx @kne/npm-tools init remote-ssr @kne-template/node --packageName=@kne/remote-ssr --description="SSR 渲染器"
  npx @kne/npm-tools init demo --yes
`);
};

const isInitHelp = args[0] === 'init' && (args.includes('--help') || args.includes('-h'));

const isLocaleToI18n = args[0] === 'localeToI18n' || args[0] === 'locale-to-i18n';
const isInitDevDocumentMcp = args[0] === 'initDevDocumentMcp';
const isInstallSkills = args[0] === 'installSkills';
const isGenerateOpenApiSignature = args[0] === 'generateOpenApiSignature';
const isPackApp = args[0] === 'packApp';
if (isInitHelp) {
    printInitHelp();
    process.exit(0);
}
if (!isLocaleToI18n && !isInitDevDocumentMcp && !isInstallSkills && !isGenerateOpenApiSignature && !isPackApp && (args.includes('--help') || args.includes('-h'))) {
    printHelp();
    process.exit(0);
}

const script = args[0];

const QUIET_STDOUT_COMMANDS = new Set(['generateOpenApiSignature', 'packageInfo', 'latestVersion']);
if (!QUIET_STDOUT_COMMANDS.has(script)) {
  console.log(`执行命令:${script || 'entryHtml'}`);
}

const writeToPackageJson = async (func) => {
    const packageJsonPath = path.resolve(process.cwd(), 'package.json');
    let packageJson = await fs.readJson(packageJsonPath);
    try {
        const version = await func();
        packageJson = Object.assign({}, packageJson, version && {version});
    } catch (err) {
        console.error(err.message || '发生内部错误');
    }
    console.log(packageJson.version);
    await fs.writeJson(packageJsonPath, packageJson);
};


switch (script) {
    case 'packageInfo':
        npmTool.getPackageInfo(args[1]).then((info) => console.log(typeof info === 'object' ? JSON.stringify(info) : info)).catch((err) => {
            throw err;
        });
        break;
    case 'latestVersion':
        npmTool.getLatestVersion(args[1]).then((version) => console.log(version)).catch((err) => {
            throw err;
        });
        break;
    case 'nextMajorVersion':
        writeToPackageJson(npmTool.getNextMajorVersion).catch((err) => {
            throw err;
        });
        break;
    case 'nextMinorVersion':
        writeToPackageJson(npmTool.getNextMinorVersion).catch((err) => {
            throw err;
        });
        break;
    case 'nextPatchVersion':
        writeToPackageJson(npmTool.getNextPatchVersion).catch((err) => {
            throw err;
        });
        break;
    case 'download':
        console.log(`开始下载package:${args[1]}`);
        if (!args[1]) {
            throw new Error('参数传递不正确');
        }
        downloadNpmPackage(...args[1].split(/(?<!^)@/)).catch((err) => {
            throw err;
        });
        break;
    case 'deploy':
        console.log('执行manifest部署');
        npmTool.deployManifest().catch((err) => {
            throw err;
        });
        break;
    case 'deployPackage':
        console.log('执行package部署');
        npmTool.deployPackage().catch((err) => {
            throw err;
        });
        break;
  case 'deployProject':
    console.log('执行project部署');
    npmTool.deployProject().catch((err) => {
      throw err;
    });
    break;
  case 'deployPrompts':
    console.log('执行prompts部署');
    npmTool.deployPrompts(args[1]).catch((err) => {
      throw err;
    });
    break;
  case 'localeToI18n':
  case 'locale-to-i18n':
    console.log('导出 locale 为 .i18n');
    npmTool.localeToI18n(args.slice(1)).catch((err) => {
      throw err;
    });
    break;
  case 'initDevDocumentMcp':
    (async () => {
      await npmTool.initDevDocumentMcp(args.slice(1), { prompt: select });
    })().catch(err => {
      console.error(err.message || err);
      process.exit(1);
    });
    break;
  case 'installSkills':
    (async () => {
      await npmTool.installSkills.runCli(args.slice(1));
    })().catch(err => {
      console.error(err.message || err);
      process.exit(1);
    });
    break;
  case 'packApp':
    npmTool.packApp(args.slice(1)).catch(err => {
      console.error(err.message || err);
      process.exit(1);
    });
    break;
  case 'generateOpenApiSignature':
    try {
      npmTool.generateOpenApiSignature.runCli(args.slice(1));
    } catch (err) {
      console.error(err.message || err);
      process.exit(1);
    }
    break;
    case 'entryHtml':
        npmTool.generateEntryHtml().catch((err) => {
            throw err;
        });
        break;
    case 'manifest':
        npmTool.generateManifest().catch((err) => {
            throw err;
        });
        break;
    case 'init':
        (async () => {
            const {projectName, template, answers, yes} = parseInitArgs(args.slice(1));
            if (!projectName) {
                throw new Error('项目名不能缺省');
            }
            const interactive = !yes && !Object.keys(answers).length;
            let templateArgs = template ? template.split(/(?<!^)@/) : [];
            if (!template) {
                templateArgs = interactive ? [await select({
                    message: '请选择模板类型', choices: [{name: 'NodeJS Libs', value: '@kne-template/node'}, {
                        name: 'Fastify Server Project', value: '@kne-template/fastify-server'
                    },{
                        name: 'Fastify Libs', value: '@kne-template/fastify-libs'
                    }, {name: 'Fastify Business Project', value: '@kne-template/fastify-app'}, {
                        name: 'Fullstack Biz App', value: '@kne-template/fullstack-biz-app'
                    }, {
                        name: 'Frontend Libs', value: '@kne-template/libs'
                    }, {name: 'Remote Components', value: '@kne-template/remote'}, {
                        name: 'Business Project', value: '@kne-template/project'
                    }, {
                        name: 'WeChat Miniprogram Libs', value: '@kne-template/miniprogram-libs'
                    }, {
                        name: 'WeChat Miniprogram Project', value: '@kne-template/miniprogram-project'
                    }],
                })] : ['@kne-template/node'];
            }

            await npmTool.initProject(projectName, ...templateArgs, {
                answers,
                nonInteractive: !interactive
            });
        })().catch(err => {
            console.error(err.message || err);
            process.exit(1);
        });
        break;
    default:
        throw new Error(`未知命令: ${script || '(空)'}`);
}
