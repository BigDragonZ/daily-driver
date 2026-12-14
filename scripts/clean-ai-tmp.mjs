import { existsSync, lstatSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const targetPath = path.resolve(projectRoot, '.ai-tmp');
const rootPath = path.parse(targetPath).root;

// Safety guard: only ever remove the exact `.ai-tmp` entry directly under this project root.
if (
  targetPath === projectRoot ||
  targetPath === rootPath ||
  path.dirname(targetPath) !== projectRoot ||
  path.basename(targetPath) !== '.ai-tmp'
) {
  console.error(`[FAIL] Refusing to clean unexpected path: ${targetPath}`);
  process.exit(1);
}

const stats = lstatSync(targetPath, { throwIfNoEntry: false });
if (!stats) {
  console.log('No .ai-tmp directory present; nothing to clean.');
  process.exit(0);
}

if (stats.isSymbolicLink()) {
  console.error(`[FAIL] Refusing to remove symlink at ${targetPath}; inspect it manually.`);
  process.exit(1);
}

try {
  rmSync(targetPath, { recursive: stats.isDirectory(), force: false });
} catch (error) {
  console.error(`[FAIL] Failed to remove ${targetPath}: ${error.message}`);
  process.exit(1);
}

if (existsSync(targetPath)) {
  console.error(`[FAIL] Temporary path still exists after cleanup: ${targetPath}`);
  process.exit(1);
}

console.log(`Removed temporary directory: ${path.relative(projectRoot, targetPath) || '.ai-tmp'}`);
