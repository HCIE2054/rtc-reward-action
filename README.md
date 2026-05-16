# RTC Reward Action

Award RTC tokens automatically when pull requests are merged. Any open source project can add this to reward contributors with crypto.

## Usage

```yaml
name: RTC Rewards
on:
  pull_request:
    types: [closed]

jobs:
  reward:
    if: github.event.pull_request.merged == true
    runs-on: ubuntu-latest
    steps:
      - uses: HCIE2054/rtc-reward-action@v1
        with:
          node-url: https://50.28.86.131
          amount: 5
          wallet-from: your-project-fund
          admin-key: ${{ secrets.RTC_ADMIN_KEY }}
```

## How It Works

1. Add this action to your repo
2. Contributors include their RTC wallet address in the PR body (format: `RTCxxxxxxxx...`)
3. When you merge a PR, the action automatically transfers RTC to the contributor

## Configuration

| Input | Required | Default | Description |
|-------|----------|---------|-------------|
| `node-url` | No | `https://50.28.86.131` | RTC node endpoint |
| `amount` | No | `5` | RTC amount per merged PR |
| `wallet-from` | Yes | - | Sender wallet name |
| `admin-key` | Yes | - | Admin key for signing |
| `dry-run` | No | `false` | Test without real transactions |

## Contributor Setup

Contributors add their wallet address in the PR description:

```
## RTC Wallet
RTC02811ff5e2bb4bb4b95eee44c5429cd9525496e7
```

## Features

- Configurable RTC amount per merge
- Reads contributor wallet from PR body
- Dry-run mode for testing
- Posts result as GitHub Action output

## Publish to GitHub Marketplace

This action is published on GitHub Marketplace. Install it with one click:

1. Go to your repository
2. Click **Actions** → **New workflow**
3. Search for "RTC Reward Action"
4. Configure and commit

## License

MIT
