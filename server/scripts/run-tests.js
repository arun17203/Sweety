import { spawnSync } from 'child_process';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const testEnvResult = dotenv.config({
  path: path.resolve(__dirname, '../.env.test'),
});

const result = spawnSync(
  process.execPath,
  ['--experimental-vm-modules', 'node_modules/jest/bin/jest.js', '--runInBand', ...process.argv.slice(2)],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      ...(testEnvResult.parsed || {}),
      NODE_ENV: 'test',
    },
  }
);

process.exit(result.status ?? 1);
