// Publish the build with an isolated index, keeping the working branch intact.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cwd = new URL('../', import.meta.url);
const dist = fileURLToPath(new URL('dist/', cwd));
const temp = mkdtempSync(join(tmpdir(), 'racklab-pages-'));
const env = { ...process.env, GIT_INDEX_FILE: join(temp, 'index') };
const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();

try {
  git('fetch', '--no-tags', 'origin', 'refs/heads/gh-pages:refs/remotes/origin/gh-pages');
  const previous = git('rev-parse', 'refs/remotes/origin/gh-pages');
  git('read-tree', previous);
  // Prune outdated hashed assets without deleting site settings such as CNAME.
  git('--work-tree=' + dist, 'add', '-Af', '--', 'index.html', 'assets', '.nojekyll');
  const tree = git('write-tree');
  if (tree === git('rev-parse', previous + '^{tree}')) {
    console.log('GitHub Pages already has this build.');
  } else {
    const commit = git('commit-tree', tree, '-p', previous, '-m', 'Publish RackLab to GitHub Pages');
    git('push', 'origin', commit + ':refs/heads/gh-pages');
    console.log('Published gh-pages commit', commit);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
