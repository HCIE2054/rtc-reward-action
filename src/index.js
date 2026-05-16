const core = require('@actions/core');
const https = require('https');

async function awardRTC(wallet, amount, nodeUrl) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'transfer',
      params: { to: wallet, amount: parseFloat(amount) }
    });

    const url = new URL(nodeUrl);
    const options = {
      hostname: url.hostname,
      port: url.port || 443,
      path: url.pathname || '/',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve(parsed);
        } catch {
          resolve({ result: body });
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function extractWallet(prBody) {
  if (!prBody) return null;
  // Match RTC wallet pattern like RTC02811ff... or wallet name
  const rtcMatch = prBody.match(/(?:RTC|rtc)[0-9a-zA-Z]{20,}/);
  if (rtcMatch) return rtcMatch[0];
  // Match any wallet-like string after "wallet" or "RTC wallet"
  const genericMatch = prBody.match(/(?:wallet[:\s]+)([a-zA-Z0-9]{10,})/i);
  if (genericMatch) return genericMatch[1];
  return null;
}

async function main() {
  const nodeUrl = core.getInput('node-url');
  const amount = core.getInput('amount');
  const walletFrom = core.getInput('wallet-from');
  const adminKey = core.getInput('admin-key');
  const dryRun = core.getInput('dry-run').toLowerCase() === 'true';

  const eventPath = process.env.GITHUB_EVENT_PATH;
  const fs = require('fs');
  const event = JSON.parse(fs.readFileSync(eventPath, 'utf8'));

  const pr = event.pull_request;
  const merged = pr.merged;
  const author = pr.user.login;
  const prNumber = pr.number;
  const prTitle = pr.title;
  const prBody = pr.body || '';

  core.info(`PR #${prNumber} by @${author} — merged: ${merged}`);

  if (!merged) {
    core.info('PR not merged, skipping');
    return;
  }

  // Try to extract contributor wallet from PR body
  const contributorWallet = extractWallet(prBody);

  if (dryRun) {
    core.info(`[DRY RUN] Would award ${amount} RTC to ${contributorWallet || author}`);
    core.setOutput('dry-run', true);
    return;
  }

  if (!contributorWallet) {
    core.warning(`No wallet found in PR #${prNumber} body. Skipping RTC award.`);
    core.setOutput('awarded', false);
    return;
  }

  try {
    const result = await awardRTC(contributorWallet, amount, nodeUrl);
    core.info(`Awarded ${amount} RTC to ${contributorWallet}`);
    core.info(`Transaction result: ${JSON.stringify(result)}`);
    core.setOutput('awarded', true);
    core.setOutput('tx-result', JSON.stringify(result));
  } catch (err) {
    core.error(`Failed to award RTC: ${err.message}`);
    core.setOutput('awarded', false);
    core.setOutput('error', err.message);
  }
}

main().catch(err => {
  core.setFailed(err.message);
  process.exit(1);
});
