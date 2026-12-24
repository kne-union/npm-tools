const toCamelCase = key => key.replace(/[-_]([a-zA-Z0-9])/g, (_, char) => char.toUpperCase());

// 解析 init 命令参数：位置参数 [project, template]，其余 --key=value / --key value / --yes
const parseInitArgs = (argv = []) => {
  const positional = [];
  const answers = {};
  let yes = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--yes' || arg === '-y') {
      yes = true;
      continue;
    }
    if (arg.startsWith('--')) {
      const eqIndex = arg.indexOf('=');
      let key;
      let value;
      if (eqIndex > -1) {
        key = arg.slice(2, eqIndex);
        value = arg.slice(eqIndex + 1);
      } else {
        key = arg.slice(2);
        value = argv[++i];
      }
      if (!key) {
        throw new Error('选项名不能为空');
      }
      if (value === undefined) {
        throw new Error(`选项 --${key} 缺少值`);
      }
      answers[toCamelCase(key)] = value;
      continue;
    }
    if (arg.startsWith('-')) {
      throw new Error(`未知选项: ${arg}`);
    }
    positional.push(arg);
  }

  return {
    projectName: positional[0],
    template: positional[1],
    answers,
    yes
  };
};

module.exports = { parseInitArgs, toCamelCase };
