import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const sourceRoot = path.dirname(fileURLToPath(import.meta.url));
const output = path.resolve(process.argv[2] || path.join(sourceRoot, 'build'));
for (const script of ['build-base.mjs', 'build-examples.mjs']) {
  execFileSync(process.execPath, [path.join(sourceRoot, script), output], { stdio: 'inherit' });
}
