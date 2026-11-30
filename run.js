const { spawn } = require('child_process');
const path = require('path');

const tsxCli = path.join(__dirname, 'node_modules', 'tsx', 'dist', 'cli.mjs');
const indexTs = path.join(__dirname, 'src', 'index.ts');

const child = spawn(process.execPath, [tsxCli, indexTs], {
  stdio: 'inherit',
  cwd: __dirname
});

child.on('exit', (code) => {
  process.exit(code || 0);
});
