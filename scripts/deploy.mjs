// Build the site and publish it to the gh-pages branch (GitHub Pages).
//
//   GH_TOKEN=<token> npm run deploy
//
// The `live/` folder on gh-pages (catalogue + photos published from the admin panel) is kept as-is,
// so redeploying the code never wipes the catalogue.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OWNER = process.env.GH_OWNER || 'maniyaprince854-oss';
const REPO = process.env.GH_REPO || 'nova-art-gallery';
const BRANCH = 'gh-pages';
const token = process.env.GH_TOKEN;
if (!token) {
  console.error('Set GH_TOKEN to a GitHub token with repo access.');
  process.exit(1);
}

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');
const remote = `https://x-access-token:${token}@github.com/${OWNER}/${REPO}.git`;
const hide = (s) => String(s).split(token).join('***');

const run = (cmd, args, opts = {}) => {
  try {
    return execFileSync(cmd, args, { stdio: 'pipe', encoding: 'utf8', ...opts });
  } catch (e) {
    throw new Error(hide(`${cmd} ${args.join(' ')} failed:\n${e.stderr || e.message}`));
  }
};
const gitIdentity = (key, fallback) => {
  try { return run('git', ['config', key], { cwd: root }).trim() || fallback; } catch { return fallback; }
};

console.log('Building…');
const base = REPO.toLowerCase() === `${OWNER.toLowerCase()}.github.io` ? '/' : `/${REPO}/`;
run(process.execPath, [path.join(root, 'node_modules/vite/bin/vite.js'), 'build'], { cwd: root, env: { ...process.env, BASE_PATH: base } });
fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html')); // deep links (/products/…) on GitHub Pages
fs.writeFileSync(path.join(dist, '.nojekyll'), '');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-deploy-'));
try {
  console.log(`Fetching ${BRANCH}…`);
  try {
    run('git', ['clone', '--quiet', '--depth', '1', '--branch', BRANCH, remote, tmp]);
  } catch {
    run('git', ['init', '--quiet', '-b', BRANCH, tmp]);
    run('git', ['remote', 'add', 'origin', remote], { cwd: tmp });
  }
  for (const entry of fs.readdirSync(tmp)) {
    if (entry === '.git' || entry === 'live') continue;
    fs.rmSync(path.join(tmp, entry), { recursive: true, force: true });
  }
  fs.cpSync(dist, tmp, { recursive: true });

  run('git', ['add', '-A'], { cwd: tmp });
  if (!run('git', ['status', '--porcelain'], { cwd: tmp }).trim()) {
    console.log('Nothing changed — site already up to date.');
  } else {
    const name = gitIdentity('user.name', OWNER);
    const email = gitIdentity('user.email', `${OWNER}@users.noreply.github.com`);
    run('git', ['-c', `user.name=${name}`, '-c', `user.email=${email}`, 'commit', '--quiet', '-m', `Deploy site ${new Date().toISOString()}`], { cwd: tmp });
    console.log('Pushing…');
    run('git', ['push', '--quiet', 'origin', `HEAD:${BRANCH}`], { cwd: tmp });
  }
  console.log(`Done → https://${OWNER.toLowerCase()}.github.io${base}`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
