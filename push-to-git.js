const { execSync } = require('child_process');
const path = require('path');

const projectPath = __dirname;

try {
  console.log('Initializing git repository...');
  try {
    execSync('git rev-parse --git-dir', { cwd: projectPath, stdio: 'ignore' });
    console.log('Git repository already initialized');
  } catch {
    execSync('git init', { cwd: projectPath, stdio: 'inherit' });
    console.log('Git repository initialized');
  }

  console.log('Adding all files...');
  execSync('git add .', { cwd: projectPath, stdio: 'inherit' });

  console.log('Committing changes...');
  try {
    execSync('git commit -m "first commit"', { cwd: projectPath, stdio: 'inherit' });
  } catch (error) {
    if (error.message.includes('nothing to commit')) {
      console.log('No changes to commit');
    } else {
      throw error;
    }
  }

  console.log('Setting branch to main...');
  execSync('git branch -M main', { cwd: projectPath, stdio: 'inherit' });

  console.log('Configuring remote...');
  try {
    execSync('git remote remove origin', { cwd: projectPath, stdio: 'ignore' });
  } catch {
    // Remote doesn't exist, that's fine
  }
  execSync('git remote add origin https://github.com/Faraazrehan2002/fmohammed-1b290gd25-b0lc-42ed-720d-699800a3e3.git', { 
    cwd: projectPath, 
    stdio: 'inherit' 
  });

  console.log('Pushing to GitHub...');
  execSync('git push -u origin main', { cwd: projectPath, stdio: 'inherit' });

  console.log('✅ Successfully pushed to GitHub!');
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
