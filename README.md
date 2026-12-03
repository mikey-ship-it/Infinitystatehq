# Infinity State HQ

Mikey's AI team for Infinity State, set up for Claude Code.

- `CLAUDE.md` tells every session who Mikey is, the rules, and where things live in Notion.
- `.claude/skills/` holds each agent's skill.
- `.claude/commands/` holds the shortcuts: `/zeus`, `/victoria`, `/apollo`, `/athena`, `/hermes`, `/mercury`, `/sophia`, `/mnemosyne`.
- `.claude/settings.json` blocks any tool that would send an email or message. Drafts only.

Notion stays the brain. Every change here is saved in the history, so anything can be rolled back.

## The HQ website (`site/`)

`site/` is HQ as a website for Vercel:
- `index.html` is the dashboard.
- `middleware.js` locks every page behind your password (`HQ_PASSWORD`). Log in once per device and it stays logged in for a year. Go to `/logout` to log out.
- `manifest.webmanifest` and `icons/` let you save HQ as an app: on iPhone, Share > Add to Home Screen; on a computer, Chrome's install button in the address bar (or Safari > File > Add to Dock).
- `api/notion.js` reads your Clients and Invoices from Notion live (`NOTION_TOKEN`).

To put it online: in Vercel, import this project, set **Root Directory** to `site`, add `HQ_PASSWORD` and `NOTION_TOKEN` under Environment Variables, then Deploy.
