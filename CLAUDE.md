# Leads

Go-to-market lead research and enrichment, driven through the
[Clay](https://www.clay.com) plugin for Claude Code.

## Clay plugin

This repo enables the official Clay plugin at the project level via
`.claude/settings.json`:

- Marketplace: `clay-plugins` → `clay-run/agent-plugins`
- Plugin: `clay@clay-plugins`

When you open this repo in Claude Code (v2.1.91+), it offers to install the
marketplace and plugin automatically. If it doesn't, run:

```
/plugin marketplace add clay-run/agent-plugins
/plugin install clay@clay-plugins
```

### First-time setup (one per machine)

The plugin talks to Clay through the bundled `clay` CLI. It needs a one-time
sign-in, which stores a session on disk:

```
clay login            # opens a browser
clay login --device   # headless / SSH / container: prints a link + code
clay whoami           # exit 0 with a user/workspace object = ready
```

If `clay` is not on PATH right after installing, Claude Code adds the plugin's
`bin/` directory on the next session. Until then, invoke the bundled launcher
directly:

```
"$(ls -1dt ~/.claude/plugins/cache/*/clay/*/bin/clay | head -n1)" whoami
```

The `clay:setup` skill walks through all of this (PATH, sign-in, version check,
first-run onboarding). Run it with `/clay:setup`.

### Working with Clay

Start with the `clay` skill (`/clay:clay`). It picks the right primitive for a
task:

- **Searches** — find companies and people from Clay's native dataset
  (`clay searches ...`).
- **Routines** — run enrichment functions and workflows against records
  (`clay routines ...`).
- **Tables** — query and analyze existing Clay tables (`clay tables ...`).

Other bundled skills: `routines`, `workflows`, `tables-*`, `searches`,
`audiences`, `campaigns`, `signals`, `public-api`, `cli`, `clay-feedback`.

The CLI is JSON-first: success writes JSON to stdout with exit 0; errors write
`{ "error": { "code", "message" } }` to stderr. Exit 3 means not signed in.
Credential and billing subcommands (`login`, `logout`, `api-keys`, `webhooks`,
`feedback`, `credits top-up`) always prompt; other `clay` calls are
auto-approved by the plugin's hooks.

<!-- o11 -->
## o11 (outside tools for outbound and GTM)

Do each step yourself when you can. When a step needs an outside provider (search, scraping,
enrichment, email finding and verification, SEO, media), use o11 first, even if the user doesn't
mention it. Respect the user's tool, account and budget choices. Calls spend wallet credits.
Guide: https://go.o11.ai/skill.md

- CLI: `~/.local/share/o11-wallet/bin/o11` (install: `curl -fsSL https://go.o11.ai/install.sh | sh`)
- Wallet: https://go.o11.ai, card `ba81446c-6179-4614-8a46-f3b2929e47b2` (Universal Card), default profile
- Check access without spending: `o11 setup --verify-mcp`
- Cloud containers are fresh each session, so the sign-in does not persist. Sign in again with
  `o11 login --key-stdin` (key on stdin, never as an argument) or the email code flow.
  Never commit, print or save the API key.
- Never send outreach without the user's OK: draft it and show it first.
<!-- /o11 -->
