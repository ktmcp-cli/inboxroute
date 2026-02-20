# AGENT.md — Mailsquad CLI for AI Agents

This document explains how to use the Mailsquad CLI as an AI agent.

## Overview

The `mailsquad` CLI provides email marketing campaign management via the Mailsquad API. Use it for creating campaigns, managing contacts, sending emails, and tracking statistics.

## Prerequisites

```bash
mailsquad config set --api-key <key>
```

## All Commands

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

mailsquad campaigns get <id>                # Get details
mailsquad campaigns get <id> --json

mailsquad campaigns create \
  --name "Newsletter" \
  --subject "Update" \
  --html "<h1>Content</h1>" \
  --from "news@company.com"

mailsquad campaigns send <id>               # Send now
mailsquad campaigns send <id> --schedule "2024-01-15T10:00:00Z"
```

### Contacts

```bash
mailsquad contacts list                     # List contacts
mailsquad contacts list --list <list-id>    # Filter by list
mailsquad contacts list --json

mailsquad contacts add \
  --email user@example.com \
  --name "John Doe" \
  --list <list-id>
```

### Stats

```bash
mailsquad stats                             # Overall statistics
mailsquad stats <campaign-id>               # Campaign-specific stats
mailsquad stats --json
```

## Tips for Agents

1. Always use `--json` when parsing results programmatically
2. Use `mailsquad campaigns list --json` to get all campaigns
3. Campaign IDs are required for `get`, `send`, and `stats` operations
4. Check campaign status before sending (should be 'draft' or 'scheduled')
5. Stats include: sent, delivered, opens, clicks, bounces, open_rate, click_rate
6. Use `--schedule` option to schedule campaigns for later
