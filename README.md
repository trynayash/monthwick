# Monthwick

A free founder workbench. Founders enter their numbers once, and 24 connected tools tell them their runway, whether they are default alive, when to start raising, and what to do next. They can also publish a Startup Passport, a shareable page with a short link and a preview image.

The project has three parts:

| Part | What it is | Where |
|---|---|---|
| **Website** | Landing page, workbench, 24 tool pages, passports | `web/` (plain HTML, CSS and JavaScript, no build step) |
| **Server** | Database, API, short passport links, preview images, email, admin | `server/` (Node 22, Hono, SQLite via libSQL; Turso when hosted) |
| **Marketing agent** | Drafts posts, outreach emails and ad plans for Monthwick only, into an approval queue | `agent/` (Claude Managed Agents) |

The marketing plan, in plain language: **[docs/MARKETING.md](docs/MARKETING.md)**. How we grow after launch, and the agent that runs every day: **[marketing/GROWTH-PLAYBOOK.md](marketing/GROWTH-PLAYBOOK.md)**. Search (SEO, AI answers and Google Ads), with the ranked backlog: **[docs/SEO-GROWTH-ENGINE.md](docs/SEO-GROWTH-ENGINE.md)**.

## Run it on your computer

You need Node.js 22.13 or newer.

```bash
npm install
```

```bash
cp .env.example .env
```

Open `.env`, set `ADMIN_TOKEN` to a long random password, and set `BASE_URL=http://localhost:8787`. Then:

```bash
npm run dev
```

- Site: http://localhost:8787
- Admin: http://localhost:8787/admin (sign in with your `ADMIN_TOKEN`)

Other commands: `npm run build` then `npm start` runs the production build, `npm run typecheck` checks the TypeScript, and `npm run server` starts only the API and workbench without Next.js.

## How it is built

| Part | Built with | Where |
|---|---|---|
| Landing page | Next.js (App Router), React, TypeScript, Tailwind CSS, Motion | `app/`, `components/`, `lib/` |
| Workbench and its 24 tools | Plain JavaScript modules, no build step | `web/` |
| API, share images, passport pages, admin | Hono, libSQL, resvg | `server/` |

Next.js serves the landing page and hands every other request to the Hono app (`app/[...legacy]/route.ts`). The landing page and the workbench keep a founder's numbers in the same browser storage, so numbers typed on the landing page are already filled in when a tool opens. The landing page has its own typed copy of the financial model (`lib/model.ts`); `test/model-parity.test.js` fails if it ever disagrees with the workbench's model.

Locally the database is a single file, `data/monthwick.db`, created on first start. Back it up. Set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` to use a hosted Turso database instead.

## Put it online

Vercel is covered below. Any host that runs a Docker container or a Node app also works (Render, Railway, Fly.io, a small VPS).

```bash
docker build -f deploy/Dockerfile -t monthwick .
```

```bash
docker run -d -p 8787:8787 --env-file .env -v monthwick-data:/app/data monthwick
```

Keep `/app/data` on a persistent volume so passports and leads survive restarts. Set `TRUST_PROXY=1` if the host puts a proxy in front of the app (most do), so rate limits see real visitor addresses.

## Deploy on Vercel

The repo is ready for Vercel as a Next.js project: `vercel.json` sets the framework and the build command, and Vercel's CDN serves the landing page, CSS, JavaScript and fonts.

1. **Import the project.** In Vercel choose Add New → Project → import `monthwick` from GitHub. Keep the settings it reads from `vercel.json`.
2. **Connect a database.** Vercel wipes a function's disk between requests, so data must live in a hosted database. In the project go to Storage → Create Database → **Turso** (free plan), connect it to the project, and check that `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` appear under Settings → Environment Variables.
3. **Add settings** under Settings → Environment Variables:
   - `BASE_URL`: your address, `https://www.monthwick.cv`
   - `ADMIN_TOKEN`: a long random password for `/admin`
   - `APP_SECRET`: a long random string that signs unsubscribe links (required on Vercel)
   - Email settings (`SMTP_URL`, `MAIL_FROM`, `MAIL_POSTAL_ADDRESS`, `OWNER_EMAIL`) when you want email
4. **Redeploy** so the settings take effect.

Without a database connected the site still works, but data is kept in a temporary file and is lost within minutes. The admin overview shows a red "Temporary" warning until Turso is connected.

**The marketing agent on Vercel.** A run can take up to 30 minutes, longer than Vercel keeps a request open, so on Vercel runs start from your computer. Put the same `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in your local `.env`, then:

```bash
npm run agent -- run content
```

Drafts land in the approval queue at `/admin`, as usual.

## Settings

All settings live in `.env`; `.env.example` explains each one. The main ones:

| Setting | What it does |
|---|---|
| `BASE_URL` | Your public address. Used in passport links, preview images and emails. |
| `ADMIN_TOKEN` | Password for `/admin`. Admin is off until it is set (16+ characters). |
| `CONTACT_EMAIL` | Shown for sponsor enquiries. |
| `COFFEE_URL` | Your Buy Me a Coffee page. The coffee button stays hidden until it is set. |
| `SMTP_URL`, `MAIL_FROM` | Turns on email: letter confirmations, lead alerts, approved outreach. |
| `MAIL_POSTAL_ADDRESS` | Required before any outreach email can be sent. |
| `OUTREACH_DAILY_LIMIT` | Most outreach emails per day (default 25). |

Sponsor prices and slot counts are at the top of `web/js/core.js` (`CONFIG.tiers`).

## Admin

`/admin` has these pages:

| Page | What it does |
|---|---|
| **Overview** | Visitors (new and returning), passports, tool opens, shares, coffee clicks, letter readers, leads, and a setup checklist |
| **Approval queue** | Every draft the agent writes. Edit, approve or reject. Approved emails are sent from here; approved social posts open ready to publish in X, LinkedIn or Reddit. |
| **Marketing agent** | Start a task, add notes, see past runs and their cost |
| **Prospects** | Companies to contact. Add one, import a spreadsheet, or block an address forever. |
| **Ad plans** | The agent's ad tests. Download a Google Ads Editor or Meta file; every ad comes in paused. |
| **Leads** | Sponsor and "Work with us" enquiries from the site |
| **Sponsors** | Add placements, pause them, see views, clicks and click rate |
| **Passports** | Recently published passports |

## Marketing agent

The agent writes drafts only. It cannot post, send or spend. Setup is once per server.

Sign in to your Anthropic Console account (or set `ANTHROPIC_API_KEY` in `.env`):

```bash
ant auth login
```

```bash
npm run agent:setup
```

Then start runs from **Admin → Marketing agent**, or from the command line:

```bash
npm run agent -- run content --notes "focus on Indian founders this week"
```

```bash
npm run agent -- help
```

**Every day, by itself.** `.github/workflows/marketing-agent.yml` runs the agent on GitHub Actions: the `growth` loop every morning, plus `content` on Mondays, `outreach` on Wednesdays, `hottakes` on Thursdays and `report` on the 1st. Add the three secrets listed at the top of that file (`ANTHROPIC_API_KEY`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`) and it starts: the first run creates the agent, and later runs find it by name and push any prompt or tool edits. Until they exist, scheduled runs stop quietly at the first step. The goals it measures itself against are in `agent/goals.md`.

Each run is capped by `AGENT_BUDGET_CENTS` (default $3) and `AGENT_MAX_MINUTES`. What the agent may claim about Monthwick is in `agent/facts.md`; edit that file to change it. Its instructions are in `agent/prompts/system.md`; after editing those, run `npm run agent:setup -- --update`.

The agent runs on Claude Managed Agents, which is in beta. Anthropic hosts the agent loop and keeps a log of each session, linked from the admin. Billing is for session running time plus usage.

## Tests

```bash
npm test
```

These cover the financial model, every public and admin API route, and the agent's tools and exports. They use a throwaway database and make no network calls.

## Project layout

```
app/            Next.js routes: the landing page, and the bridge to the API
components/     landing page sections and shared UI (React, TypeScript)
lib/            typed financial model, tool list, browser storage, API client
web/            workbench and admin (static files)
  js/core.js    settings, storage, the financial model
  js/tools.js   the 24 tools
  js/app.js     routing and the workbench
  admin/        admin dashboard
server/         Hono server, SQLite, email, preview images
agent/          marketing agent: tools, prompts, CLI, exports
marketing/      launch campaign: plan, copy, ads and assets
docs/           research brief and marketing plan
test/           node:test suites
```
