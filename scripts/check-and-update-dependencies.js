#!/usr/bin/env node

/**
 * check-and-update-dependencies.js
 *
 * Checks for updates to Mermaid.js (and other key dependencies).
 * When an update is detected, updates:
 *   - src/root/app/converter.js (MERMAID_VERSION default)
 *   - tests/unit/converter.test.js
 *   - docker/Dockerfile
 *   - docker/Dockerfile.test
 *
 * Outputs GitHub Actions output parameters:
 *   - updated: 'true' | 'false'
 *   - old_version: string
 *   - new_version: string
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Node.js' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (err) {
          reject(err);
        }
      });
    }).on('error', reject);
  });
}

async function main() {
  console.log('Checking for latest Mermaid.js release on npm...');
  const npmInfo = await fetchJson('https://registry.npmjs.org/mermaid');
  const latestMermaid = npmInfo['dist-tags'] && npmInfo['dist-tags'].latest;

  if (!latestMermaid) {
    throw new Error('Unable to determine latest mermaid version from npm registry');
  }

  const converterPath = path.join(__dirname, '..', 'src', 'root', 'app', 'converter.js');
  const converterContent = fs.readFileSync(converterPath, 'utf8');

  const match = converterContent.match(/process\.env\.MERMAID_VERSION\s*\|\|\s*'([^']+)'/);
  if (!match) {
    throw new Error('Could not find current MERMAID_VERSION default in converter.js');
  }

  const currentMermaid = match[1];
  console.log(`Current bundled/default Mermaid version: ${currentMermaid}`);
  console.log(`Latest available Mermaid version:        ${latestMermaid}`);

  const setOutput = (name, value) => {
    if (process.env.GITHUB_OUTPUT) {
      fs.appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
    }
  };

  if (currentMermaid === latestMermaid) {
    console.log('✅ Mermaid is already at the latest release. No update needed.');
    setOutput('updated', 'false');
    setOutput('current_version', currentMermaid);
    return;
  }

  console.log(`🚀 New Mermaid version available: ${currentMermaid} -> ${latestMermaid}`);

  const filesToUpdate = [
    path.join(__dirname, '..', 'src', 'root', 'app', 'converter.js'),
    path.join(__dirname, '..', 'tests', 'unit', 'converter.test.js'),
    path.join(__dirname, '..', 'docker', 'Dockerfile'),
    path.join(__dirname, '..', 'docker', 'Dockerfile.test')
  ];

  for (const filePath of filesToUpdate) {
    if (fs.existsSync(filePath)) {
      const original = fs.readFileSync(filePath, 'utf8');
      const updated = original.split(currentMermaid).join(latestMermaid);
      fs.writeFileSync(filePath, updated);
      console.log(`Updated ${path.relative(path.join(__dirname, '..'), filePath)}`);
    }
  }

  setOutput('updated', 'true');
  setOutput('old_version', currentMermaid);
  setOutput('new_version', latestMermaid);
  console.log('✅ Updated all references to ' + latestMermaid);
}

main().catch(err => {
  console.error('Error checking/updating dependencies:', err.message);
  process.exit(1);
});
