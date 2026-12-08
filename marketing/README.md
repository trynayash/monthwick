# Monthwick launch campaign: "Measure your wick"

Everything needed to launch Monthwick on every channel in one week: the idea, the run of show, the copy, the images, two videos and a small paid test. Site: **https://www.monthwick.cv**

| What | Where |
|---|---|
| This plan | `marketing/README.md` |
| **Growth playbook**: research, hot takes, the always-on agent, money | [`marketing/GROWTH-PLAYBOOK.md`](GROWTH-PLAYBOOK.md) |
| Copy for every channel, ready to paste | [`marketing/posts.md`](posts.md) |
| Paid ads: keywords, audiences, ad copy, budgets | [`marketing/ads.md`](ads.md) |
| 29 images and 2 videos (including the Buy Me a Coffee cover and profile photo) | `marketing/assets/` |
| The designs behind the images | `marketing/studio/cards.html` |

To change an image, edit `marketing/studio/cards.html` and run `npm run marketing` (add `-- --video` to re-record the videos). The script builds the site if there is no build yet, then serves it on port 8799 with an empty database. The product screenshots inside the images are taken from the live code each time, so they never go stale.

## The idea

**A startup's runway is a candle. Monthwick tells you how much wick is left.**

Most finance tools open with a spreadsheet. We open with one question that every founder can answer about themselves in ten seconds, and that they are a little afraid of:

> **How many months are left on your wick?**

The campaign is built so the answer is *shareable*. A founder types four numbers, gets a verdict (default alive or default dead), and can post a card with two figures on it, months left and the verdict, with their runway drawn to scale as a candle. Nothing else leaves their browser. Every card that gets posted carries the question to the next founder.

Three lines carry the whole campaign. Use them word for word:

1. **How many months are left on your wick?** (the hook)
2. **Default alive?** (the verdict)
3. **Measure your wick.** (the call to action)

The images use the same look as the site: paper or ink grounds, thin ruled lines with corner marks, one-colour headlines, and the runway drawn as a candle with a scale and a dimension line. Orange appears only in the flame and the "start raising" mark.

## Who it is for

| Audience | What they feel | What we say |
|---|---|---|
| Founders before or around a first raise (main) | "I roughly know my runway. I have not done the sum properly." | Four numbers, ten seconds, a date. |
| Indian founders (strong second) | The same, and most tools only speak dollars. | It works in rupees, in lakh and crore. |
| Bootstrapped founders | "Fundraising tools are not for me." | Runway, break-even and pricing work for any business with cash, spend and revenue. |
| Sponsors (who pay) | "Where do I reach founders at the moment they choose a bank, a lawyer, a CRM?" | One labelled line inside the tool your buyer is using. |

**Why anyone believes it:** it works with no account, and they can check the sum themselves. That is the proof. We have no user counts, logos or testimonials yet, so we claim none. Every figure in the campaign is either the visitor's own or has a named source (Paul Graham, David Sacks, Christoph Janz, Carta via Seedforge).

## How the campaign spreads

```
See the question  →  type four numbers  →  get a verdict  →  share the card  →  the next founder sees the question
```

The share step is built into the product: the **Share my wick** button under the instrument makes a link like `monthwick.cv/w/9.8-alive`, with its own preview image on X, LinkedIn and WhatsApp. The founder-to-founder ask for launch week is one sentence: *"Post your wick."*

## Before launch day

| Done | Task |
|---|---|
| ☐ | Merge this branch to `main` so the live site has the share button and the new sections. |
| ☑ | Connect a Turso database in Vercel (Storage → Create Database). Without it, passports, subscribers and leads are lost within minutes. |
| ☑ | Set up buymeacoffee.com/monthwick and set `COFFEE_URL` in Vercel. Profile photo `assets/coffee-avatar-800.png`, cover `assets/coffee-cover-3000x750.png` (source `studio/coffee-cover.html`). |
| ☐ | Create a mailbox or forwarding address for `hello@monthwick.cv` (shown in the footer and on the sponsor form). |
| ☐ | Claim **@monthwick** on X, LinkedIn (company page), Instagram, Threads, Bluesky, YouTube and Product Hunt. Use `assets/logo-512.png` as the avatar and `assets/x-02-how-many-months.png` as the header. |
| ☐ | Schedule the Product Hunt launch for 12:01 am Pacific on launch day + 2, with the five `ph-*.png` images in order. |
| ☐ | Publish your own Startup Passport and your own wick card. Ask five founder friends to have theirs ready. |
| ☐ | Line up 20 founders who will post their wick in the first two hours. Send them the DM in `posts.md`. |
| ☐ | Turn on email (`SMTP_URL`, `MAIL_FROM`) so the weekly letter can confirm subscribers. |

## Launch week, hour by hour

Suggested dates: launch **Tuesday 15 December 2026**. If that is too soon, the next good window is **Tuesday 5 January 2027**; avoid 21 December to 2 January. Times are India Standard Time, with US Eastern in brackets. All posts are written out in `posts.md` under the same labels.

| When | Channel | Post | Asset |
|---|---|---|---|
| **Day 1**, 6:30 pm (8:00 am ET) | X | `X-1` launch thread | `launch-16x9.mp4`, then `x-02`, `x-03`, `x-06`, `x-05` |
| 6:35 pm | LinkedIn (your own profile) | `LI-1` founder story | `launch-16x9.mp4` |
| 6:40 pm | Instagram, Threads | `IG-1` carousel | `carousel-01` to `carousel-08` |
| 6:45 pm | Instagram Reels, YouTube Shorts, TikTok | `VID-1` | `launch-9x16.mp4` |
| 6:50 pm | Instagram and WhatsApp status | Story | `story-01.png`, link sticker to the site |
| 7:00 pm | WhatsApp and Telegram founder groups | `WA-1` | `ad-01-question.png` |
| 7:00 pm to 9:00 pm | DMs | `DM-1` to your 20 founders: "post your wick" | their own card |
| 9:00 pm | X | Quote your own thread with your own wick card | your `/w/…` link |
| **Day 2**, 7:30 pm (9:00 am ET) | Hacker News | `HN-1` Show HN, then the first comment | none (text) |
| all day | Hacker News | Answer every comment yourself, plainly | |
| 8:00 pm | X, LinkedIn | `X-2`, `LI-2` | `x-03-four-numbers.png` |
| **Day 3**, 1:31 pm (12:01 am PT) | Product Hunt | `PH-1` listing and maker comment | `ph-01` to `ph-05`, `launch-16x9.mp4` |
| 2:00 pm | X, LinkedIn, groups | "We are live on Product Hunt" | `x-07-launch.png` |
| **Day 4** | Reddit | `RD-1` in one community (read its rules first) | none |
| | Indie Hackers | `IH-1` | `x-03` |
| **Day 5** | Weekly letter | `EM-1` to subscribers | `x-01` |
| | X, LinkedIn | `X-5`, `LI-3` carousel as a document post | carousel PDF or images |

## Days 6 to 14: one tool a day

One post a day on X, three a week on LinkedIn, two a week on Instagram. Each post teaches one idea and ends on one tool. They are written out as `X-6` to `X-14` in `posts.md`.

| Day | Idea | Tool it ends on | Image |
|---|---|---|---|
| 6 | The sum behind "default alive" | `/alive` | `ad-02-verdict.png` |
| 7 | 142 days: why the raise starts early | `/tools/timeline` | `ad-04-142.png` |
| 8 | Burn multiple in one line | `/tools/burnmult` | `x-06-next-moves.png` |
| 9 | What a hire costs in months | `/tools/hire` | `x-01-default-alive.png` |
| 10 | What a SAFE turns into | `/tools/safe` | `x-04-24-tools.png` |
| 11 | A price rise, even if some leave | `/tools/pricing` | `x-03-four-numbers.png` |
| 12 | One link for investors | `/passport` | `x-05-passport.png` |
| 13 | For Indian founders: lakh and crore | `/runway` | `ad-03-product.png` |
| 14 | Two-week numbers, shared openly | `/` | a screenshot of Admin → Overview |

Day 14 is the "building in public" post: real tool opens, passports and subscribers from the admin overview, whatever they are. Honest small numbers travel further than vague big ones.

## Sponsors: start in week two

Use `x-08-sponsors.png` and post `SP-1` from `posts.md` once on LinkedIn. Then run the marketing agent's **Sponsor and partner outreach** task and send the emails it drafts from the approval queue. Offer the first three sponsors a two-week free trial.

## Paid: small, late and paused by default

Do not spend until day 6, when the free posts have shown which line and which tool people respond to. Then run the plan in [`ads.md`](ads.md): Google Search first (people already searching for a runway calculator), then one Meta test. Cap each at $20 a day for seven days, about $280 in total. Keep a test only if it brings tool opens at under $0.60 each or published passports at under $2 each.

## What to watch (Admin → Overview)

| Number | Day 14 target | Why |
|---|---|---|
| Tool opens | 1,000 | Are people finding us? |
| Shares (`share` events) | 100 | Is the card travelling? |
| Wick page views (`wick_view`) | 300 | Is each shared card being opened? |
| Passports published | 100 | Did they get enough value to put their name on it? |
| Letter subscribers | 150 | The audience we own |
| Sponsor leads | 3 | Money |

These targets are planning guesses, not forecasts. If shares are under 5% of tool opens after three days, the ask is too quiet: move **Share my wick** higher and lead every post with someone's card.

## Rules for every post

- Lead with the question, not the product.
- One idea, one link, one image.
- Never invent a number, a user count, a quote or a logo. If a claim is not in `agent/facts.md`, it does not go out.
- Monthwick is a calculator and planning workbench. It does not give financial, legal or tax advice, and no post should suggest it does.
- In communities, read the rules on self-promotion first and post something useful even to people who never click.
- Reply to every comment in the first 48 hours yourself.

## Keeping it going after launch

The weekly rhythm in [`docs/MARKETING.md`](../docs/MARKETING.md) takes over from day 15: on Monday the marketing agent drafts the week's posts into **Admin → Approval queue**, and you approve and post them.

To post on every network at once, connect the accounts to a scheduler (Postiz, Buffer or similar), paste each post from `posts.md` with its image, and set the time from the table above. Schedule them as drafts first and read each one in the scheduler's preview before it goes out.
