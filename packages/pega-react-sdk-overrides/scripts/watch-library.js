const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const chokidar = require('chokidar');

const srcDir = path.resolve(__dirname, '../src');
const outDir = path.resolve(__dirname, '../lib');
const rootDir = path.resolve(__dirname, '../../..');
const tsconfigPath = path.resolve(__dirname, '../tsconfig.json');
const tscPath = path.resolve(rootDir, 'node_modules/typescript/bin/tsc');

const watcher = chokidar.watch(srcDir, {
  ignoreInitial: true,
  usePolling: true,
  interval: 1000,
  awaitWriteFinish: {
    stabilityThreshold: 200,
    pollInterval: 100
  }
});

let buildTimer;
let buildProcess;
let buildQueued = false;
let shuttingDown = false;

function outputPathFor(sourcePath) {
  return path.join(outDir, path.relative(srcDir, sourcePath));
}

function copyStylesheet(sourcePath) {
  const outputPath = outputPathFor(sourcePath);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.copyFileSync(sourcePath, outputPath);
}

function removeTypeScriptOutput(sourcePath) {
  const outputBase = outputPathFor(sourcePath).replace(/\.(?:tsx|ts)$/, '');
  fs.rmSync(`${outputBase}.js`, { force: true });
  fs.rmSync(`${outputBase}.d.ts`, { force: true });
}

function scheduleTypeScriptBuild() {
  clearTimeout(buildTimer);
  buildTimer = setTimeout(() => {
    if (buildProcess) {
      buildQueued = true;
      return;
    }

    console.log('Rebuilding shared library...');
    buildProcess = spawn(process.execPath, [tscPath, '-p', tsconfigPath], {
      cwd: rootDir,
      stdio: 'inherit'
    });

    buildProcess.on('error', error => {
      console.error('Could not start shared library rebuild:', error);
      buildProcess = undefined;
    });

    buildProcess.on('exit', (code, signal) => {
      buildProcess = undefined;
      if (shuttingDown) return;

      if (code === 0) {
        console.log('Shared library rebuild complete.');
      } else {
        console.error(`Shared library rebuild failed${signal ? ` (${signal})` : ` with exit code ${code}`}.`);
      }

      if (buildQueued) {
        buildQueued = false;
        scheduleTypeScriptBuild();
      }
    });
  }, 200);
}

watcher.on('all', (event, sourcePath) => {
  if (sourcePath.endsWith('.css')) {
    if (event === 'unlink') {
      fs.rmSync(outputPathFor(sourcePath), { force: true });
    } else if (event === 'add' || event === 'change') {
      copyStylesheet(sourcePath);
    }
    return;
  }

  if (!/\.(?:ts|tsx)$/.test(sourcePath) || sourcePath.endsWith('.d.ts')) return;

  if (event === 'unlink') {
    removeTypeScriptOutput(sourcePath);
  }
  if (event === 'add' || event === 'change' || event === 'unlink') {
    scheduleTypeScriptBuild();
  }
});

function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  process.exitCode = signal === 'SIGINT' ? 130 : 143;
  clearTimeout(buildTimer);
  watcher.close().then(() => {
    if (buildProcess) buildProcess.kill(signal);
  });
}

watcher.on('error', error => {
  console.error('Shared library source watch failed:', error);
  process.exitCode = 1;
  shutdown('SIGTERM');
});

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
