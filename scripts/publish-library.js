const { spawnSync } = require('node:child_process');
const readline = require('node:readline');
const path = require('node:path');
const process = require('node:process');

const packageName = 'pega-react-ant-sdk';
const npmCli = process.env.npm_execpath;
const repoRoot = path.resolve(__dirname, '..');
const versionTypes = ['patch', 'minor', 'major'];

function selectVersionType() {
  return new Promise(resolve => {
    let selectedIndex = 0;

    const renderOptions = () => {
      readline.moveCursor(process.stdout, 0, -versionTypes.length);
      readline.clearScreenDown(process.stdout);
      versionTypes.forEach((versionType, index) => {
        process.stdout.write(`${index === selectedIndex ? '>' : ' '} ${versionType}\n`);
      });
    };

    const finish = versionType => {
      process.stdin.off('keypress', onKeypress);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      readline.moveCursor(process.stdout, 0, -versionTypes.length);
      readline.clearScreenDown(process.stdout);
      process.stdout.write(versionType ? `Selected ${versionType}\n` : 'Selection cancelled.\n');
      resolve(versionType);
    };

    const onKeypress = (_character, key) => {
      if ((key.ctrl && key.name === 'c') || key.name === 'escape') {
        finish(null);
      } else if (key.name === 'up' || key.name === 'down') {
        const direction = key.name === 'up' ? -1 : 1;
        selectedIndex = (selectedIndex + direction + versionTypes.length) % versionTypes.length;
        renderOptions();
      } else if (key.name === 'return') {
        finish(versionTypes[selectedIndex]);
      }
    };

    readline.emitKeypressEvents(process.stdin);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdout.write('Choose a version bump (Up/Down, Enter; Esc to cancel):\n');
    versionTypes.forEach((versionType, index) => {
      process.stdout.write(`${index === selectedIndex ? '>' : ' '} ${versionType}\n`);
    });
    process.stdin.on('keypress', onKeypress);
  });
}

function runNpm(args) {
  const result = spawnSync(process.execPath, [npmCli, ...args], {
    cwd: repoRoot,
    stdio: 'inherit'
  });

  if (result.error) {
    console.error(`Unable to run npm ${args[0]}: ${result.error.message}`);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

async function main() {
  if (!npmCli) {
    console.error('Could not locate npm CLI. Run this command through npm.');
    process.exit(1);
  }

  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    console.error('Choose a version bump interactively from a terminal.');
    process.exit(1);
  }

  const versionType = await selectVersionType();
  if (!versionType) {
    process.exit(1);
  }

  runNpm(['run', 'test:lib']);
  runNpm(['version', versionType, `--workspace=${packageName}`, '--no-git-tag-version']);
  runNpm(['publish', '--workspace', packageName, '--registry=https://registry.npmjs.org/']);
}

main().catch(error => {
  console.error(`Publishing failed: ${error.message}`);
  process.exit(1);
});
