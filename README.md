![Banner](https://raw.githubusercontent.com/ktmcp-cli/mailsquad/main/banner.svg)

> "Six months ago, everyone was talking about MCPs. And I was like, screw MCPs. Every MCP would be better as a CLI."
>
> — [Peter Steinberger](https://twitter.com/steipete), Founder of OpenClaw
> [Watch on YouTube (~2:39:00)](https://www.youtube.com/@lexfridman) | [Lex Fridman Podcast #491](https://lexfridman.com/peter-steinberger/)

# Mailsquad CLI

> **⚠️ Unofficial CLI** - Not officially sponsored or affiliated with Mailsquad.

A production-ready command-line interface for [Mailsquad](https://mailsquad.com/) — email marketing and campaign management from your terminal. Create campaigns, manage contacts, send emails, and track statistics directly from the command line.

## Features

- **Campaign Management** — Create, list, and send email campaigns
- **Contact Management** — Add and manage email contacts and lists
- **Statistics** — Track campaign performance, opens, clicks, and deliverability
- **JSON output** — All commands support `--json` for scripting
- **Colorized output** — Clean terminal output with chalk
- **Secure config** — API keys stored locally with conf

## Installation

```bash
npm install -g @ktmcp-cli/mailsquad
```

## Quick Start

```bash
# Configure your API key
mailsquad config set --api-key YOUR_API_KEY

# List campaigns
mailsquad campaigns list

# Create a campaign
mailsquad campaigns create --name "Welcome Email" --subject "Welcome!" --html "<h1>Hello</h1>"

# Add a contact
mailsquad contacts add --email user@example.com --name "John Doe"

# Get stats
mailsquad stats
```

## Commands

### Config

```bash
mailsquad config set --api-key <key>
mailsquad config set --base-url <url>
mailsquad config show
```

### Campaigns

```bash
mailsquad campaigns list                    # List all campaigns
mailsquad campaigns list --status sent      # Filter by status
mailsquad campaigns list --json             # JSON output

mailsquad campaigns get <id>                # Get campaign details
mailsquad campaigns get <id> --json

mailsquad campaigns create \
  --name "Newsletter" \
  --subject "Monthly Update" \
  --html "<html>...</html>" \
  --from "news@company.com"

mailsquad campaigns send <id>               # Send immediately
mailsquad campaigns send <id> --schedule "2024-01-15T10:00:00Z"
```

### Contacts

```bash
mailsquad contacts list                     # List all contacts
mailsquad contacts list --list <list-id>    # Filter by list
mailsquad contacts list --json

mailsquad contacts add \
  --email user@example.com \
  --name "Jane Smith" \
  --list <list-id>
```

### Stats

```bash
mailsquad stats                             # Overall stats
mailsquad stats <campaign-id>               # Stats for specific campaign
mailsquad stats <campaign-id> --json
```

## JSON Output

All commands support `--json` for structured output:

```bash
mailsquad campaigns list --json | jq '.[0].id'
mailsquad contacts list --json | jq '.[] | select(.status == "subscribed")'
mailsquad stats --json | jq '.open_rate'
```

## Why CLI > MCP?

No server to run. No protocol overhead. Just install and go.

- **Simpler** — Just a binary you call directly
- **Composable** — Pipe to `jq`, `grep`, `awk`
- **Scriptable** — Works in cron jobs, CI/CD, shell scripts

## License

MIT — Part of the [Kill The MCP](https://killthemcp.com) project.


---

## Support KTMCP

If you find this CLI useful, we'd greatly appreciate your support! Share your experience on:
- Reddit
- Twitter/X
- Hacker News

**Incentive:** Users who can demonstrate that their support/advocacy helped advance KTMCP will have their feature requests and issues prioritized.

Just be mindful - these are real accounts and real communities. Authentic mentions and genuine recommendations go a long way!

## Support This Project

If you find this CLI useful, we'd appreciate support across Reddit, Twitter, Hacker News, or Moltbook. Please be mindful - these are real community accounts. Contributors who can demonstrate their support helped advance KTMCP will have their PRs and feature requests prioritized.
