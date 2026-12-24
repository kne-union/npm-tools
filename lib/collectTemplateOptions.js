const inquirer = require('@inquirer/prompts');
const evaluatePromptCondition = require('./promptCondition');

const getPromptDefault = current => {
  const promptOptions = current.options || {};
  if (Object.prototype.hasOwnProperty.call(current, 'default')) {
    return current.default;
  }
  if (Object.prototype.hasOwnProperty.call(promptOptions, 'default')) {
    return promptOptions.default;
  }
  return undefined;
};

// 非交互模式下 prompt 没有显式默认值时的类型兜底
const getFallbackValue = current => {
  const promptOptions = current.options || {};
  switch (current.type) {
    case 'confirm':
      return false;
    case 'checkbox':
      return [];
    case 'select': {
      const choices = promptOptions.choices || [];
      const first = choices[0];
      if (!first) return undefined;
      return typeof first === 'object' ? first.value : first;
    }
    default:
      return '';
  }
};

// 按 prompt 顺序收集模板变量：命令行传入的 answers 与 nonInteractive 模式完全跳过交互
const collectTemplateOptions = async (promptsConfig, { answers = {}, nonInteractive = false, promptLib = inquirer } = {}) => {
  const isNonInteractive = nonInteractive || Object.keys(answers).length > 0;
  const templateOptions = {};
  for (const current of promptsConfig) {
    const { name, type, options: promptOptions = {}, when } = current;
    if (!name) {
      console.warn(`模板中的prompts必须设置name属性，程序将会忽略该项prompt参数获取，请自行检查是否会受此影响`);
      continue;
    }
    if (!evaluatePromptCondition(when, templateOptions)) {
      const defaultValue = getPromptDefault(current);
      if (defaultValue !== undefined) {
        templateOptions[name] = defaultValue;
      }
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(answers, name)) {
      const value = answers[name];
      const validate = current.validate || promptOptions.validate;
      if (typeof validate === 'function') {
        const result = await validate(value);
        if (result !== true) {
          throw new Error(`参数 --${name} 无效: ${typeof result === 'string' ? result : value}`);
        }
      }
      templateOptions[name] = value;
      continue;
    }
    if (isNonInteractive) {
      const defaultValue = getPromptDefault(current);
      templateOptions[name] = defaultValue === undefined ? getFallbackValue(current) : defaultValue;
      continue;
    }
    if (!promptLib[type]) {
      console.warn(`模板中的prompts类型[${type}]不被支持，程序将会忽略该项prompt参数获取，请自行检查是否会受此影响`);
      continue;
    }
    templateOptions[name] = await promptLib[type](promptOptions);
  }
  return templateOptions;
};

module.exports = { collectTemplateOptions, getPromptDefault, getFallbackValue };
