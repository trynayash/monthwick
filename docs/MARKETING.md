# How we market Monthwick

*Written 7 December 2026. A plain-language plan for the first 90 days, and how the marketing agent fits in.*

## The short version

Think of Monthwick like a hardware shop that gives away a free measuring tape. The tape is useful, so people keep it, and every time they use it they see our name. Our free tapes are the 24 founder tools. The money comes from two places:

1. **Shelf space.** Banks, payroll, law firms, CRMs and cloud providers pay for a one-line placement inside the tool their buyer already uses. A bank sits under the runway calculator; a law firm sits under the SAFE converter.
2. **Warm walk-ins.** Founders who need help fill in "Work with us", and their numbers come attached, so we know their stage and budget before we reply.

The growth engine is the **Startup Passport**. Every founder who shares one shows investors and friends a "Made free with Monthwick" page. Each share is a free advert seen by exactly the right people.

So marketing has one job: **get founders to use a tool, then publish and share a passport.** Everything below serves that.

## Why the name

**Monthwick.** A startup's runway is a candle: a number of months, burning down. Monthwick shows how much wick is left and what makes it last longer. The logo is the same idea: a wick on a timeline with the flame on top. Use the line in launch posts: *"How many months are left on your wick?"*

The site lives at https://www.monthwick.cv. Claim @monthwick on X, LinkedIn, Instagram and Product Hunt before the launch posts go out. The launch campaign itself (plan, copy, ads and assets) is in [`marketing/`](../marketing/README.md). What we learned from sites that took off overnight, the hot-take rules, the visitor counter, Buy Me a Coffee, and the agent that now runs every day are in the [growth playbook](../marketing/GROWTH-PLAYBOOK.md).

## Who we are for

| Who | What they want | Where they are |
|---|---|---|
| **Founders before or around their first raise** (main audience) | "How long until the money runs out, and when do I have to start raising?" | X, LinkedIn, Indie Hackers, r/startups, r/SaaS, Hacker News, startup WhatsApp and Slack groups, accelerator cohorts |
| **Indian founders** (strong second audience) | The same, in rupees, shown in lakh and crore | LinkedIn, X, Inc42 and YourStory readers, college and incubator groups |
| **Sponsors** (who pays) | Founders who are about to spend money on banking, payroll, legal, cloud or software | Their growth and partnership teams, found on LinkedIn and on their own sites |
| **Accelerators, VCs and communities** (multipliers) | Something useful to hand their founders | Programme managers and community leads |

**What we say in one line:** *"Know the month your cash runs out, and the moves that change it. Free, no sign-up, your numbers stay in your browser."*

**Why people believe it:** it works in ten seconds with no account. Never claim more than that. The agent may only use facts from `agent/facts.md` and real numbers from the platform.

## Before launch (week 0)

- [ ] Put the site on its own domain. Set `BASE_URL` and `CONTACT_EMAIL` in `.env`.
- [ ] Publish **our own** passport and five from friendly founders, so the first visitors see real examples.
- [ ] Record a 20-second screen video: type three numbers and watch "Default dead" turn into "Default alive" as you change growth. This one clip is the launch.
- [ ] Set up email (`SMTP_URL`, `MAIL_FROM`, `MAIL_POSTAL_ADDRESS`) so the weekly letter and sponsor emails work.
- [ ] Add 30–50 sponsor prospects in **Admin → Prospects** (banks, payroll, legal, cloud credits, CRMs, accounting). Import them as a spreadsheet if that's easier.
- [ ] Run the agent once with the **Two-week marketing plan** task, and read what it proposes before anything goes out.

## The 90-day plan

### Days 1–14: launch and get the first 1,000 founders

| Day | Action | Who |
|---|---|---|
| 1 | Post the screen video on X and LinkedIn. Lead with the question, not the product: *"Are you default alive? Most founders find out three months too late."* | You (the agent drafts it) |
| 1–3 | Message 20 founder friends and ask them to share their passport with *"what's your start-raising date?"* | You |
| 3 | Show HN: *"A free runway and default-alive calculator. No sign-up; your numbers stay in your browser."* Be in the comments all day. | You |
| 4–5 | Product Hunt launch on a Tuesday, Wednesday or Thursday. | You |
| 2–14 | One useful post a day on X and three a week on LinkedIn, each built around one tool. | Agent drafts → you approve |
| 7–14 | One post in each of three founder communities, following each community's rules on self-promotion. | Agent drafts → you approve |
| 7 | First weekly letter to everyone who signed up. | Agent drafts → you send |

**Target by day 14:** 1,000 tool opens, 100 published passports, 150 letter subscribers.

### Days 15–45: sell the first sponsors

You don't need big traffic to sell a $149 slot. You need the right traffic and a clear screenshot.

1. Run the agent's **Sponsor and partner outreach** task each week. It reads each prospect's website and writes a short personal email that names the single placement that fits them.
2. Read every email in **Admin → Approval queue**, edit it, approve it, then press **Send**. Sending is capped at 25 a day, every email carries an unsubscribe link and our postal address, and anyone who unsubscribes is never contacted again.
3. Offer the **first three sponsors a two-week free trial**, then the launch price. Show them real views and clicks from **Admin → Sponsors**.
4. Aim for one partnership a week with an accelerator, incubator or community that shares the workbench with its founders.

**Target by day 45:** 3 paying sponsors (about $450–900 a month), 5 community partners, 500 passports.

| Slot | Price | How many |
|---|---|---|
| One tool | $149 / month | 24 (one per tool) |
| One category | $299 / month | 4 |
| Headline partner | $599 / month | 1 |

When the slots are all taken, add sponsor slots to the weekly letter and raise the prices for new sponsors. Similar sites have moved from about $299 to $1,499 a month once demand built up.

### Days 46–90: compound

- **Search traffic.** Each tool has its own page (`/tools/runway`, `/tools/safe`…) with its own preview image. Write one short guide per week for the searches founders actually make, such as "runway calculator", "SAFE calculator" and "how much to raise". The agent can draft these as blog drafts.
- **Paid tests, small and slow.** Once organic posts show which tools people open most, run the agent's **Paid ad tests** task. It writes a Google Search plan and a Meta or LinkedIn plan, capped at $20 a day each, with a stop rule. You download the file and upload it yourself. Every ad arrives **paused**, so nothing spends until you switch it on. Keep a test only if it brings passports at under $2 each.
- **Monthly report.** Run the **Marketing report** task on the first of each month. It reads real numbers and tells you what worked and what to drop.

**Target by day 90:** 10,000 tool opens a month, 2,000 passports, 1,500 letter subscribers, 8–12 sponsors (about $1,500–2,500 a month).

These targets are planning guesses, not forecasts. Check them against the admin overview every Monday and adjust.

## What to measure (all in Admin → Overview)

| Number | Why it matters | Healthy at day 90 |
|---|---|---|
| Tool opens (30 days) | Are people finding us? | 10,000+ |
| Passports published | Are they getting enough value to share? | 15%+ of weekly visitors |
| Passport views | Is the free advert being seen? | 3+ views per passport |
| Letter readers | An audience we own, which can't be taken away | 1,500+ |
| Sponsor click rate | Can we keep sponsors happy? | 0.5–2% |
| New leads | Paid work coming in | 5+ a month |

## Weekly routine (about two hours)

**Monday, 30 minutes.** Open **Admin → Overview**. Run the **Content batch** task, with notes such as *"focus on Indian founders this week"*.
**Monday to Friday, 10 minutes a day.** Open the **Approval queue**. Edit and approve posts, then press **Open in X / LinkedIn / Reddit**: the post opens ready to publish. Press **Mark as posted** afterwards.
**Wednesday, 45 minutes.** Add new prospects. Run **Sponsor and partner outreach**. Read, edit and send the emails. Reply to answers yourself.
**Friday, 20 minutes.** Send the weekly letter. Check sponsor clicks and leads.

## The marketing agent: what it does and what it can't do

The agent is an assistant that **only** works on Monthwick's own marketing. Each run, it reads our real platform numbers and our approved facts, then writes drafts. **It cannot post, send, buy or spend anything.** Everything lands in the approval queue, and nothing goes out until you approve it.

| Task | What you get |
|---|---|
| Two-week marketing plan | A dated plan plus the first week of posts |
| Content batch | 5 X posts, 3 LinkedIn posts, 1 community post, 1 newsletter |
| Sponsor and partner outreach | Up to 12 personal first emails, each written after reading the prospect's website |
| Paid ad tests | 1–2 small ad plans, ready to export for Google Ads or Meta |
| Marketing report | What happened in 30 days and what to do next |
| Daily growth loop | Every morning: scoreboard against `agent/goals.md`, the weakest funnel step, yesterday's experiment judged, today's started, 3 posts |
| Hot takes | A week of sharp, true, debate-starting posts, each with its counter-argument |

**Safety rails built in:**
- It can only write to people on our prospect list. It never writes to anyone on the do-not-contact list.
- It may only make claims written in `agent/facts.md` or numbers it reads from the platform. It doesn't invent testimonials, user counts or results.
- Each run has a spending cap (`AGENT_BUDGET_CENTS`, default $3) and a time limit.
- Ad plans have a daily budget ceiling and are exported paused.
- Emails only send after your approval, up to the daily limit, with an unsubscribe link and postal address in every email.

**Cost.** A run usually costs a few dollars of Claude usage, capped by `AGENT_BUDGET_CENTS`. At three to five runs a week, expect roughly $40–80 a month.

**Where it runs.** The agent runs on Anthropic's Managed Agents service, currently in beta. Anthropic hosts the agent and keeps a log of each session, which you can open from **Admin → Marketing agent**. Billing is for the session's running time plus usage. If you'd rather keep everything on your own server, the same tools can be driven from the standard Claude Messages API instead; ask your developer.

## What not to do

- Don't buy email lists or scrape addresses. Only contact businesses you've chosen, and stop the moment anyone says no.
- Don't post the same text in many communities. Read each community's rules and lead with something useful.
- Don't make up numbers, testimonials or logos. Founders can tell, and it kills trust.
- Don't put ad money in before the free channels show which tools people care about.
