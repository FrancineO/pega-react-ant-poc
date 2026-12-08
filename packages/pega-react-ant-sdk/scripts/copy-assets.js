// tsc does not emit CSS; copy every stylesheet from src/ to lib/ preserving the folder structure.
const fs = require('fs');
const path = require('path');

const srcDir = path.resolve(__dirname, '../src');
const outDir = path.resolve(__dirname, '../lib');

function copyCss(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(entry => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      copyCss(fullPath);
    } else if (entry.name.endsWith('.css')) {
      const target = path.join(outDir, path.relative(srcDir, fullPath));
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(fullPath, target);
    }
  });
}

copyCss(srcDir);
