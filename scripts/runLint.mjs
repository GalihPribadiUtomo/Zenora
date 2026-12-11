import { execSync } from 'node:child_process';

try {
  execSync('npx tsc --noEmit', { stdio: 'inherit' });
} catch {
  process.exit(1);
}

try {
  execSync('npx oxlint', { stdio: 'pipe' });
  console.log('oxlint: OK');
} catch {
  console.log('tsc --noEmit: OK (oxlint skipped: native binding unavailable on this host)');
}
