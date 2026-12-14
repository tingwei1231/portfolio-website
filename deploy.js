import { execFileSync, execSync } from 'child_process';
import { resolve } from 'path';

// Deploy target: GitHub pages
const repoUrl = 'https://github.com/tingwei1231/portfolio-website.git';

try {
  console.log('🚀 開始部署到 GitHub Pages...');
  
  // 1. Build the project
  execSync('npm run build', { stdio: 'inherit' });
  
  // 2. Navigate to dist and initialize isolated git repo
  const distPath = resolve('./dist');
  const runDeployGit = (...args) => {
    // Trust only this build directory for the duration of the Git command.
    const safeDirectory = distPath.replaceAll('\\', '/');
    execFileSync('git', ['-c', `safe.directory=${safeDirectory}`, ...args], {
      cwd: distPath,
      stdio: 'inherit'
    });
  };
  
  // Create a .nojekyll file to bypass GitHub Pages Jekyll processing for Vite
  execSync('node -e "require(\'fs\').writeFileSync(\'.nojekyll\', \'\')"', { cwd: distPath });
  
  runDeployGit('init');
  
  runDeployGit('add', '-A');
  runDeployGit('commit', '--allow-empty', '-m', 'Auto-deploy via deploy.js');
  
  // Force push to gh-pages branch remotely
  console.log('⬆️ 推送最新版本到 gh-pages 分支...');
  runDeployGit('push', '-f', repoUrl, 'HEAD:refs/heads/gh-pages');
  
  console.log('✅ 部署成功！您的網站已更新。');
} catch (error) {
  console.error('❌ 部署失敗：', error.message);
  process.exit(1);
}
