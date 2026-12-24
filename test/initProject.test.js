const assert = require('node:assert/strict');
const validateName = require('validate-npm-package-name');
const { parseInitArgs } = require('../lib/parseInitArgs');
const { collectTemplateOptions } = require('../lib/collectTemplateOptions');

const basePrompts = [
  {
    name: 'packageName',
    type: 'input',
    options: {
      default: '@kne/demo',
      validate: target => {
        const result = validateName(target);
        return result.validForNewPackages && result.validForOldPackages ? true : result.errors.join(',');
      }
    }
  },
  {
    name: 'description',
    type: 'input',
    options: { message: '请输入包的描述信息' }
  },
  {
    name: 'withLocale',
    type: 'confirm',
    options: { default: false }
  },
  {
    name: 'extra',
    type: 'input',
    when: { name: 'withLocale', equals: true }
  }
];

const createPromptLib = () => {
  const calls = [];
  return {
    calls,
    input: async options => {
      calls.push(options.message);
      return options.default || 'interactive';
    },
    confirm: async options => {
      calls.push(options.message);
      return !!options.default;
    }
  };
};

describe('parseInitArgs', () => {
  it('应解析位置参数与 --key=value / --key value / -y', () => {
    assert.deepEqual(parseInitArgs(['demo', '@kne-template/node@0.1.12', '--packageName=@kne/demo', '--description', 'SSR 渲染器', '-y']), {
      projectName: 'demo',
      template: '@kne-template/node@0.1.12',
      answers: { packageName: '@kne/demo', description: 'SSR 渲染器' },
      yes: true
    });
  });

  it('应将 kebab-case / snake_case 选项名转成 camelCase', () => {
    const { answers } = parseInitArgs(['demo', '--package-name=@kne/demo', '--with_locale=true']);
    assert.deepEqual(answers, { packageName: '@kne/demo', withLocale: 'true' });
  });

  it('缺少值的选项应报错', () => {
    assert.throws(() => parseInitArgs(['demo', '--description']), /缺少值/);
    assert.throws(() => parseInitArgs(['demo', '-x']), /未知选项/);
  });
});

describe('collectTemplateOptions', () => {
  it('传入 answers 时完全跳过交互，并校验 packageName', async () => {
    const promptLib = createPromptLib();
    const result = await collectTemplateOptions(basePrompts, {
      answers: { packageName: '@kne/remote-ssr', description: 'SSR 渲染器' },
      promptLib
    });
    assert.deepEqual(result, { packageName: '@kne/remote-ssr', description: 'SSR 渲染器', withLocale: false });
    assert.equal(promptLib.calls.length, 0);
    await assert.rejects(() => collectTemplateOptions(basePrompts, { answers: { packageName: 'Invalid Name' }, promptLib }), /参数 --packageName 无效/);
  });

  it('nonInteractive 时按类型填充默认值，不触发任何交互', async () => {
    const promptLib = createPromptLib();
    const result = await collectTemplateOptions(basePrompts, { nonInteractive: true, promptLib });
    assert.deepEqual(result, { packageName: '@kne/demo', description: '', withLocale: false });
    assert.equal(promptLib.calls.length, 0);
  });

  it('非交互且 when 条件满足时应带上条件 prompt 的默认值', async () => {
    const promptLib = createPromptLib();
    const result = await collectTemplateOptions(basePrompts, {
      answers: { withLocale: true },
      nonInteractive: true,
      promptLib
    });
    assert.equal(result.extra, '');
    assert.equal(promptLib.calls.length, 0);
  });

  it('未提供 answers 且非交互关闭时保持原有交互行为', async () => {
    const promptLib = createPromptLib();
    const result = await collectTemplateOptions(basePrompts, { promptLib });
    assert.equal(result.packageName, '@kne/demo');
    assert.equal(result.description, 'interactive');
    assert.equal(promptLib.calls.length, 3);
  });
});
