/**
 * Build the app and publish dist/ to the gh-pages branch (GitHub Pages).
 *   npm run deploy
 * The site is then served at https://<user>.github.io/<repo>/
 */
import { execSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';

const run = (cmd, cwd) => execSync(cmd, { stdio: 'inherit', cwd });
const origin = execSync('git remote get-url origin').toString().trim();
const name = execSync('git config user.name').toString().trim();
const email = execSync('git config user.email').toString().trim();

run('npm run build');
writeFileSync('dist/.nojekyll', ''); // serve files as-is (no Jekyll processing)
rmSync('dist/.git', { recursive: true, force: true }); // fresh history every deploy
run('git init -q -b gh-pages', 'dist');
run(`git -c user.name="${name}" -c user.email="${email}" add -A`, 'dist');
run(`git -c user.name="${name}" -c user.email="${email}" commit -q -m "Deploy Chemistry Solver"`, 'dist');
run(`git push -f ${origin} gh-pages`, 'dist');
console.log('\nPublished to the gh-pages branch.');
