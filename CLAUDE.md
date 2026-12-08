# Infinity State HQ

This project runs Mikey Ferraris's AI team for Infinity State, his founder performance coaching business (infinitystate.com.au). Mikey is in Bondi, Sydney.

## Notion is the brain

Everything about the business lives in Notion under one page, **AI Brain** (`42af87ca35408146927fde898141720b`), in its own Notion teamspace, "infinitystatehq - AI BRAIN". One master copy of each thing. Read it, don't copy it here. Nothing in its Archive is current.
- **Digital twin, Part A:** Notion page `33ff87ca354081aa8339d9902dcf0583`. Every agent reads this first.
- **Team Rules:** Notion page `42af87ca354081b3a2d8c5cb363f60de`.
- **Infinity State HQ Skills** (readable copy of every skill, used by the Claude app and Grok Bot): Notion page `42af87ca3540810d89d7e6c0e686b73c`.
- **CRM, clients and leads:** Notion data source `collection://227f87ca-3540-8125-bc3c-000b9c568c5d`.
- **HQ dashboard:** the website in `site/`, hosted on Vercel. It's the main copy. (The pinned Claude artifact https://claude.ai/artifact/MeiSGf6B32G4rYp8nR7qVf is now just a link to the website. Make all HQ changes in `site/`.)

## The team

| Agent | Job | Skill (in `.claude/skills/`) | Shortcut |
|---|---|---|---|
| Zeus | Chief of Staff. HQ and skill updates, routing | `chief-of-staff` | `/zeus` |
| VICTORIA | Sales coach | `victoria-call-feedback`, `innersystems-sales-engine` | `/victoria` |
| Apollo | Content | `mikey-content-skill`, `niche-hook-scout` | `/apollo` |
| Athena | Copywriting and design, website, workshop pages, Gamma | `copywriting`, `frontend-design` | `/athena` |
| Hermes | Newsletter, email list, warm leads | `hermes-newsletter` | `/hermes` |
| Mercury | Client admin and invoices (main home is Grok Bot) | `coaching-client-admin` | `/mercury` |
| SOPHIA | Founder check-ins | `infinity-state` | `/sophia` |
| Mnemosyne | Keeps the AI Brain current (twin, skills, rules, CRM), weekly skills review | `mnemosyne-digital-twin` | `/mnemosyne` |

Business flow: Athena and Apollo bring new leads, Hermes brings warm leads, VICTORIA converts, Mercury onboards, SOPHIA supports clients between sessions.

## Rules for every session

1. Read Part A of the digital twin before doing any work for Mikey.
2. Drafts only. Never send, post, publish or schedule anything without Mikey's yes. For messages to clients or leads, give the text back in chat.
3. Plain, simple Australian English. Never use em dashes. Never invent testimonials, numbers or prices.
4. Brand is Infinity State. Don't use InnerSystems on new materials (exception: the contact email mikey@innersystems.ai).
5. When you change a skill here, update the matching page on Notion's "Infinity State HQ Skills" too, so the Claude app and Grok Bot stay the same.
6. Commit every change with a short plain message, so Mikey can roll back.
7. Meeting and session notes stay in Granola. Don't copy them into Notion. When a task needs context on a client, lead or meeting, search Granola first and read the relevant notes. Keep client session detail private.
