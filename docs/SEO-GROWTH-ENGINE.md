# Monthwick: search acquisition engine (SEO, GEO, SEA)

Owner's document: what we found, what has been built, how it is verified, and the ranked backlog.
First written 8 Dec 2026. Research details and every source URL: [SEARCH-RESEARCH-2026-12.md](SEARCH-RESEARCH-2026-12.md).

**Evidence labels used below.** VERIFIED = checked in this repo or seen in live search results (with a source). ESTIMATE = judgement from who ranks today. HYPOTHESIS = needs data before we rely on it. No search volumes are quoted: no keyword-volume source was reachable (the Ahrefs and Similarweb connectors failed to connect, and Search Console is not yet set up). Fill volumes in from Search Console and Google Keyword Planner before spending money.

---

## 1. Where we started (audit, 8 Dec 2026)

| # | Finding | Evidence | Severity |
|---|---|---|---|
| A1 | **All 24 tool pages served the same body.** `/tools/:id` returned the old landing page (`web/index.html`, H1 "Default alive?", ~1,080 words) with only the title swapped. The tool itself rendered later in JavaScript. | VERIFIED: local production build, baseline crawl | Critical |
| A2 | **AI crawlers saw no tool content.** GPTBot, ClaudeBot and PerplexityBot generally do not run JavaScript, so to them every tool page was a copy of the old landing page. | VERIFIED (A1) + crawler behaviour | Critical for GEO |
| A3 | **The client overwrote the page title** with "Runway and zero-cash date · Monthwick" after load; Google indexes the rendered title. | VERIFIED: `web/js/app.js` renderTool | High |
| A4 | **Brand not indexed; "monthwick" autocorrects towards "Monkwick"** (UK place names with Wikipedia and gazetteer pages). No other company uses the name. | VERIFIED in search results (research §1) | High |
| A5 | No hub page for tools: `/tools` was a 302 to `/#tools`. Short URLs (`/runway`, `/alive`) were 302s, which do not consolidate links. | VERIFIED | Medium |
| A6 | `/app` (an app screen duplicating the old landing HTML) was indexable and in the sitemap. | VERIFIED | Medium |
| A7 | Sitemap had no `lastmod`; no `llms.txt`; no Search Console or Bing verification hook; Organization schema had no description or `sameAs`. | VERIFIED | Medium |
| A8 | Titles were brand-first ("Monthwick · The free founder workbench", "Runway and zero-cash date: free founder tool") and did not use the phrases founders search. | VERIFIED + research §3 | Medium |
| A9 | **"Free, no sign-up, runs in your browser" is not a moat.** Founderpath (43 free tools), Holdings (41), Calcrux and others make the same claim. What is distinct: one profile feeding all 24 tools, INR lakh/crore across the fundraising set, the start-raising date, and the Startup Passport. | VERIFIED in search results; distinctness is a HYPOTHESIS until users confirm it matters | Strategic |

What was already good: fast static landing page, valid canonical tags, proper 404s, a FAQ in structured data, per-tool share images, strong security headers, privacy-first positioning.

---

## 2. What has been implemented (this change)

### 2.1 Tool pages that rank and get cited (A1, A2, A3, A8)
- **`web/js/guides.js`**: a guide for each of the 24 tools: keyword-led title and description, a one-paragraph answer-first definition, the formula, a worked example, how to read the result, 1 to 4 questions, related tools and named sources (Paul Graham, David Sacks, David Skok, Y Combinator, Christoph Janz, Carta via Seedforge).
- **Every worked-example number comes from the real model.** `test/guides.test.js` recomputes them with `web/js/core.js` and `web/js/tools.js` and fails if a formula changes and a page does not. No figure on these pages is invented.
- **`server/render.js`**: the guide is rendered into the HTML of `/tools/:id`, before anything else in the body, so crawlers that do not run JavaScript read the tool's real content. The old landing markup is hidden from first paint (this also removes a flash of the old page before the app loads) and its headline is no longer an H1.
- **Structured data per tool:** WebApplication (free offer, category, `dateModified`), BreadcrumbList and FAQPage, linked to the Organization.
- **`web/js/app.js`**: once the app runs, the guide moves under the tool inside the workbench, its H1 becomes an H2 (one H1 per page), it hides when the user navigates to a different tool, and the server's search title is kept.
- Unique page weight went from 0 to about 290 to 640 words per tool page.

### 2.2 New indexable pages (Next.js, server-rendered, no animation wrappers)
| URL | Purpose | Schema |
|---|---|---|
| `/tools` | Hub for all 24 tools, grouped by Money, Fundraising, Customers, You. Linked from the main nav and the footer. | CollectionPage + ItemList, BreadcrumbList |
| `/methodology` | Every formula, the shared assumptions and the sources, with an anchor per tool. The page built for AI citation. | TechArticle with citations |
| `/about` | Entity page: what Monthwick is, its spelling ("M-O-N-T-H-W-I-C-K"), how it is paid for, what it is not. | AboutPage + Organization |
| `/compare/runway-spreadsheet` | Honest comparison with the founder's real alternative, including paste-ready spreadsheet formulas. | Article, BreadcrumbList |

### 2.3 Technical foundations (A5, A6, A7)
- Short URLs now **301**: `/runway`, `/alive`, `/default-alive`, `/safe`, `/burn-multiple`, `/passport`, `/sponsor`. Section anchors (`/letter`) stay 302.
- `/app` is `noindex, follow` and out of the sitemap.
- Sitemap: 31 URLs with `lastmod`.
- robots.txt: AI answer crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and others) named explicitly and allowed; `/admin`, `/api/`, `/go/` (sponsor redirects), `/s/`, `/u/` closed. Passports `/p/` are now crawlable so crawlers can see their `noindex` and follow their links back to Monthwick.
- `/llms.txt` and `/llms-full.txt` (llmstxt.org format), generated from the same guides.
- Home title now "Monthwick: Free Startup Runway Calculator and Founder Tools"; `max-snippet:-1` and `max-image-preview:large` for Google.
- `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` and `SAME_AS` environment variables (documented in `.env.example`).
- Organization entity shared by every page (`lib/guides.ts`): description, `alternateName`, and `sameAs` once profiles exist.
- Footer: a Tools column (hub, runway, default alive, SAFE, dilution, passport) and a Company column (About, Methodology, comparison).
- `marketing/ads.md` final URLs point to the canonical tool pages instead of short URLs that now redirect.
- `agent/facts.md` lists the new pages so the marketing agent links to them.

### 2.4 Verification performed
| Check | Result |
|---|---|
| `npm test` | 67 passed, 0 failed (61 before; 6 new tests for guides and llms.txt, 3 existing tests strengthened) |
| `npm run typecheck`, `npm run build` | Clean; 9 routes, the 4 new pages prerendered as static |
| Crawl of every sitemap URL on the production build | 31 of 31: status 200, self-canonical, exactly one H1, unique title (all ≤ 70 characters) and description, valid JSON-LD |
| Internal links on all 31 pages | 41 distinct targets, 0 broken |
| Redirects and errors | Short URLs 301; unknown pages and unknown tools 404; `/app` noindex |
| Rendering (Playwright, desktop 1366 and phone 390) | Tool works, guide sits under it, one H1, rendered title equals the SEO title, guide hides on in-app navigation, no console errors. With JavaScript off, the guide shows with its own H1. |

Not verifiable from here: the live site (this environment cannot reach monthwick.cv), apex-to-www redirect and HTTPS at the host, real Core Web Vitals, and Search Console data. These are the first three owner actions below.

---

## 3. Keyword map (one URL per intent)

Difficulty is an ESTIMATE from who ranks today. Volumes are unverified: pull them from Keyword Planner and Search Console before paid spend.

| Priority | Keyword cluster | Intent | URL | Difficulty | Why |
|---|---|---|---|---|---|
| 1 | monthwick, monthwick.cv, monthwick runway | Brand | `/`, `/about`, `/tools/runway` | Low | Must own completely; fight the "Monkwick" autocorrect with consistent entity signals |
| 1 | default alive calculator, default alive or default dead | Tool + informational | `/tools/alive` | Low (weak results) | The product's core idea; paulgraham.com owns the definition, nobody owns the calculator |
| 1 | how much to raise calculator, how much should I raise seed | Tool | `/tools/raiseamt` | Low | Few dedicated tools; high-value founders |
| 1 | when to start fundraising, fundraising timeline calculator | Informational + tool | `/tools/timeline` | Medium | The start-raising date is distinctive |
| 1 | burn multiple calculator, what is a good burn multiple | Tool + informational | `/tools/burnmult` | Low to medium | Thin competing calculators |
| 2 | investor update template / generator | Template | `/tools/update` | Medium to high | Carta's version is gated behind a form (research §2) |
| 2 | runway calculator india, burn rate calculator lakh crore | Tool | `/tools/runway` (INR FAQ) | Medium | INR support is a real differentiator; India pages are thin |
| 2 | startup one pager, startup one-liner generator | Tool | `/tools/passport`, `/tools/oneliner` | Low to medium | Passport is the viral loop |
| 2 | founder burnout test | Tool | `/tools/pulse` | Low | Low commercial value, strong brand affinity |
| 3 | startup runway calculator, post-money SAFE calculator, dilution calculator, LTV CAC calculator, break-even calculator | Head terms | the tool pages | High (Carta, Pilot, Stripe, Omni) | Long-term; win with links and the long tail first |
| 3 | startup runway spreadsheet / template | Comparison | `/compare/runway-spreadsheet` | Medium | Captures people about to build their own |
| 1 | how much runway does a hire cost, cost of hiring vs runway | Informational | `/guides/runway-cost-of-a-hire` | Low | Original tables nobody else publishes |
| 1 | growth needed to be default alive, how fast do we need to grow | Informational | `/guides/growth-needed-to-be-default-alive` | Low | Original table; pairs with the default alive calculator |
| 1 | when to start fundraising, how much runway before raising | Informational | `/guides/when-to-start-fundraising` | Medium | Tables by round length and cushion |
| 2 | startup runway india, runway in lakh crore, how much is 1 crore in lakh | Informational + tool | `/guides/startup-runway-india` (+ `/tools/runway` in INR) | Low to medium | INR tables; Indian results are thin |
| 2 | what is runway / burn rate / net burn / burn multiple / LTV / CAC payback / option pool shuffle / valuation cap / zero-cash date (26 terms) | Definitional (AI answers) | `/glossary#<term>` | Medium | One page with DefinedTermSet schema; each definition is the tool's formula, so AI answers can quote it |
| 2 | multiple post-money SAFEs dilution | Informational | `/guides/safe-dilution#stacking` (+ `/tools/safe` FAQ) | Medium | The guide adds up each SAFE's stake with the converter's formula; the tool still converts one SAFE at a time, and the page says so |
| 1 | safe dilution, post-money safe ownership, how much does a safe dilute, safe valuation cap vs discount | Informational | `/guides/safe-dilution` | Medium (estimate) | Ownership table by amount and cap, stacked SAFEs, the cap/discount crossover (cap ÷ (1 − discount)); YC's documents are the authority, nobody publishes the table (added 9 Dec 2026) |
| 1 | what is a good burn multiple, burn multiple formula, burn multiple benchmark | Informational | `/guides/good-burn-multiple` | Low to medium (estimate) | Sacks's bands plus the new MRR a given burn must buy each month, a number founders can act on (added 9 Dec 2026) |
| 1 | how much to raise seed round, seed round size, how much runway should a round give | Informational | `/guides/how-much-to-raise` | Medium (estimate) | Round size by spending × runway, and by growth: shows the 18- and 24-month figures meeting once revenue passes spending (added 9 Dec 2026) |
| 2 | cac payback period, good cac payback, ltv to cac ratio, ltv cac churn | Informational | `/guides/cac-payback-period` | Medium to high (estimate) | Shows the identity LTV:CAC = lifetime ÷ payback (it follows from the two formulas), so 3× with 12-month payback needs churn ≤ about 2.8% a month (added 9 Dec 2026) |
| 2 | how many customers to break even, startup break even point, months to break even, break even calculator startup | Informational | `/guides/break-even-customers` | Medium (estimate) | Customers needed by spending × price, and months to break even by revenue coverage × growth; parity-tested against the break-even tool (added 9 Dec 2026) |
| 2 | option pool shuffle, option pool dilution, pre-money option pool, option pool top up | Informational | `/guides/option-pool-shuffle` | Medium (estimate) | Top-up formula, founders = 1 − stake − target, pre- vs post-money pool and effective pre-money; cites Venture Hacks (2007). No benchmark pool sizes quoted, as none were verified (added 9 Dec 2026) |

The research suggested renaming URLs (for example `/tools/default-alive`). **Not done:** existing URLs are kept; descriptive short URLs 301 to them instead.

---

## 4. Competitors (from research §2; check each claim on the live page before quoting it in public)

| Competitor | Strength | Gap we can use honestly |
|---|---|---|
| Founderpath free tools | 43 tools, no sign-up, SaaS benchmarks | Tools do not share one profile; no INR lakh/crore (search results) |
| Holdings | 41 tools incl. cap table and exit waterfall | Saving needs an account; no default alive or start-raising date |
| Carta calculators and templates | Authority; legal cap-table platform | Investor update template gated behind a form; SAFE calculator is one tool |
| Pilot, Stripe, Brex runway content | Very high authority guides | Single-purpose; no connected next steps |
| Visible.vc | Investor update product and guides | Product needs sign-up; Monthwick drafts updates free |
| YC SAFE resources | The source of truth | Documents and FAQ rather than a scenario calculator |
| India: Patron Accounting, Treelife, calcguru, startupgrantsindia | Lakh/crore inputs | Single calculators, no fundraising set |

**Comparison pages: rules.** Only publish a "vs" or "alternative" page after reading the competitor's live page and recording the date. Lead with when the competitor is the better choice. Candidates in order: Carta SAFE calculator alternative (not "vs Carta"), Founderpath free tools, Visible investor updates, a companion page to Trevor Blackwell's default alive calculator. Skip cap-table systems of record (Pulley, Capbase, Cake).

---

## 5. GEO: being cited by AI assistants

Done: answer-first definitions, formulas, worked examples, named sources and FAQs in server HTML; `/methodology`; `/llms.txt`; `/llms-full.txt`; AI crawlers allowed; one Organization entity across the site.

Next:
1. **Entity consistency.** Same one-line description everywhere ("Monthwick is a free, no-sign-up workbench of 24 connected tools for startup founders"). Claim X, LinkedIn, GitHub, Product Hunt and Crunchbase profiles with exactly that line and the spelling, then add them to `SAME_AS`.
2. **Original, citable data.** AI answers cite pages that say something nobody else does. Publish small original analyses from the model, for example "How one hire moves your zero-cash date", "Default-alive date vs zero-cash date: why they differ", "Three SAFEs at different caps: what founders keep". Later, an opt-in "State of Runway" from published passports (needs a privacy review first).
3. **Monthly answer check.** Ask ChatGPT, Perplexity, Gemini and Google AI Overviews the same 12 questions ("what is default alive", "how to calculate startup runway", "free runway calculator india", "how does a post-money SAFE convert"...). Log whether Monthwick is cited and what is said about it. Correct anything wrong on `/about` and `/methodology`.

---

## 6. Links, listings and PR (needs your approval: nothing has been submitted)

Highest value first. All are free; none involve buying links.
1. **Launch platforms:** Product Hunt, Show HN (lead with the method and "your numbers never leave the browser"), Indie Hackers, Peerlist, Uneed, Microlaunch. BetaList if free.
2. **GitHub lists (pull requests):** Ibexoft/awesome-startup-tools-list, cloudcommunity/Free-for-Startups, soGeneri/awesome-launch, KrishMunot/awesome-startup, ravi-ojha/startuptoolbox, MarsX-dev/tools-for-makers.
3. **Directories:** SaaSHub, AlternativeTo, startuptools.fyi, foundertools.vercel.app.
4. **India:** echai.ventures tools library; guest explainers for Treelife, Razorpay Rize, YourStory using the INR worked examples.
5. **Built-in loop:** every Startup Passport and shared wick links back to Monthwick; passports are now crawlable (noindex) so those links count.
6. **Embeddable badge and calculator (backlog B9):** a "Default alive" badge that founders put on their own sites, linking to `/tools/alive`.

Success measure: referring domains (Search Console → Links), not the number of submissions.

---

## 7. SEA: Google Ads plan (nothing spends until you switch it on)

`marketing/ads.md` holds the ad copy. Strategy on top of it:

1. **Brand protection campaign (from week one, about $3 a day):** exact and phrase "monthwick", "monthwick.cv". Cheap insurance against the "Monkwick" autocorrect and any future bidder. Final URL `/`.
2. **High-intent tools, small budget:** default alive, how much to raise, when to start fundraising, burn multiple, runway calculator india. Final URLs are the tool pages (already corrected). Search network only; exclude Display and partners.
3. **Head terms only after organic data:** "startup runway calculator", "SAFE calculator". Expensive and dominated by fintechs; test with a strict cap.
4. **Competitor terms: not now.** Bidding on "Carta" or "Founderpath" is costly, low quality-score and invites retaliation. Revisit once comparison pages exist.
5. **Negatives (whole account):** jobs, salary, course, aircraft, airport, runway show, fashion, model, pdf, excel download (until a downloadable template exists).
6. **Conversion tracking that keeps our promise.** `agent/facts.md` says "no ad tracking", and the CSP allows only first-party scripts. So do **not** add the Google tag. Instead: tag ads with `?ref=g-<group>` (already in the copy), count `tool_open` and `passport_publish` events per `ref` in the first-party events table, and import them as offline conversions weekly if needed. Change the public claim first if you ever decide to add a tag.
7. **Stop rule** (from ads.md): keep only groups under $0.60 per tool open and $2 per published passport after 7 days.

---

## 8. Measurement

| Metric | Source | 30-day target | 90-day target |
|---|---|---|---|
| Pages indexed | Search Console → Pages | 35 of 37 sitemap URLs | 37 of 37 |
| Brand query "monthwick": position of monthwick.cv | Search Console | #1 | #1 with sitelinks |
| Non-brand impressions | Search Console | first impressions on 10 tool pages | 20 tool pages with impressions |
| Clicks to tool pages from search | Search Console | baseline | 3× baseline |
| Arrivals, tool opens and passports by channel (search engines, AI assistants, ads by ref, social) | `/admin` → "Where visitors come from" (built 8 Dec 2026; channel labels only, no cookies) | baseline | +50% from search, first AI-assistant arrivals |
| Cost per tool open, per ad group | Google Ads spend ÷ `ad:g-…` tool opens in `/admin` | under $0.60 | under $0.40 |
| Referring domains | Search Console → Links | 10 | 30 |
| AI citations (12-question monthly check) | manual log | baseline | cited in 3 of 12 |

---

## 9. Backlog (ranked)

Impact and effort: H/M/L. Status: Done, Ready (can start), Needs you (blocked on access or approval).

| ID | Item | Impact | Effort | Status | Done when |
|---|---|---|---|---|---|
| B1 | Server-rendered guides on all 24 tool pages, with tests on every example number | H | M | **Done** | Crawl: one H1, unique content on 24 of 24 |
| B2 | `/tools`, `/methodology`, `/about`, comparison page | H | M | **Done** | 200, in sitemap, valid schema |
| B3 | 301 short URLs, noindex `/app`, sitemap `lastmod`, robots for AI crawlers, `llms.txt` | M | L | **Done** | Tests pass |
| B4 | Deploy this branch | H | L | **Needs you** (no deploy without approval) | Live pages match the local crawl |
| B5 | Search Console and Bing Webmaster: verify (set the two env vars), submit the sitemap, request indexing of `/`, `/tools` and the top 5 tools | H | L | **Needs you** (account access) | Sitemap read; pages indexed |
| B6 | Confirm at the host that `monthwick.cv` 301s to `https://www.monthwick.cv` | H | L | **Needs you** (could not reach the live site from here) | One hop, 301 |
| B7 | Claim brand profiles (X, LinkedIn, GitHub, Product Hunt, Crunchbase); set `SAME_AS` | H | L | **Needs you** | Profiles live; `sameAs` in schema |
| B8 | Launch and listing submissions (§6) | H | M | **Needs you** (external outreach) | 10+ referring domains |
| B9 | Embeddable "Default alive" badge linking to `/tools/alive` | M | M | **Done** (badge). The iframe calculator embed is not done: pages send `X-Frame-Options: DENY`, and loosening it for one route is a separate security decision | Badge HTML shown in the alive tool when the numbers pass; plain link, no script; `?ref=badge` shows up in referrer data |
| B10 | Original data articles (§5.2), one every two weeks, under `/guides/` | H | M | **3 of 3 done** (8 Dec 2026): `/guides/runway-cost-of-a-hire`, `/guides/growth-needed-to-be-default-alive`, `/guides/when-to-start-fundraising`, plus a `/guides` index. Next topics: burn multiple by stage, dilution across rounds, India-specific runway | Each cited in at least one AI answer check (§5.3) |
| B11 | Competitor alternative pages (§4), after reading each live page | M | M | Ready (needs live-page check) | Pages live with a dated fact check |
| B12 | India cluster: INR worked examples and runway page for India | M | L | **Done** (8 Dec 2026): `/guides/startup-runway-india` with runway and start-raising tables in lakh and crore, linked from the runway tool | Impressions for India queries |
| B13 | Remove the hidden legacy landing markup from tool pages entirely | M | M | **Done**: the server cuts `#site` out of `/tools/:id` and `/app`; the app handles a missing landing (old `#p=` links still open the passport) | Tool pages about 22 KB → about 9.9 KB (45%, slightly above the 40% target because the guide content itself adds about 7 KB); `/app` 21.6 KB → 2.3 KB; Playwright run over 25 routes with no errors |
| B14 | Core Web Vitals: measure live LCP, CLS and INP on `/` and `/tools/runway` (PageSpeed Insights or Vercel Speed Insights) and fix the worst | M | M | Needs you (live site) | All "good" at p75 |
| B15 | Brand-protection and high-intent Google Ads (§7) | M | L | **Import files ready** in `marketing/google-ads/` (2 campaigns, 8 ad groups, all paused, limits tested). **Needs you** to import and switch on | Under the stop-rule thresholds |
| B16 | IndexNow key and ping on publish (Bing, Yandex) | L | L | **Built**: set `INDEXNOW_KEY` in production, deploy, then `npm run indexnow` (needs you: it contacts an external service) | Bing indexes new pages within days |
| B17 | Monthly AI-answer check (§5.3) and competitor watch (new free-tool collections, pricing changes) | M | L | Ready (recurring) | Log kept in this file |

---

## 9a. Measurement and SEA infrastructure (8 Dec 2026, third pass)

- **Channel attribution** (`web/js/source.js`, `components/arrival.tsx`, `web/js/app.js`, `server/index.js`, `server/db.js`, `web/admin/admin.js`): each browser tab counts one arrival labelled by channel: `search:google`, `ai:chatgpt` (also from ChatGPT's `utm_source=chatgpt.com`), `ad:g-runway`, `social:linkedin`, `ref:badge`, `site:<host>` or `direct`. Tool opens and published passports are counted per channel too. The server accepts only that label format, so no URL or free text is stored. Admin → Overview shows the table. Verified in a browser: a Google visitor who opened a tool from a guide was credited to `search:google`.
- **Google Ads import files** (`marketing/google-ads/`): `plan.js` is the source; `npm run ads:export` writes Ads Editor CSVs; `test/ads.test.js` checks headline/description/path limits, banned claims, real final URLs with unique ref tags, duplicate keywords and negatives that would block our own keywords. New groups: brand (incl. the "monkwick" misspelling), runway India, when to raise, how much to raise, burn multiple.
- **IndexNow** (`scripts/indexnow.js`, `/<INDEXNOW_KEY>.txt`): ready; not run.
- **GEO**: `llms-full.txt` now carries the three guides with their tables, tested against the article pages; `robots.txt` names DuckAssistBot, MistralAI-User, Meta-ExternalAgent and Amazonbot as welcome.
- **Technical sweep** of a production build: 35 URLs, all 200, compressed, self-canonical, unique titles and descriptions, every image has alt text, every page within 2 clicks of the homepage, trailing-slash and unknown URLs behave. No issues.
- Tests: 81 pass.

## 9b. Keyword expansion (8 Dec 2026, fourth pass)

- `/glossary` (`lib/glossary.ts`, `app/glossary/page.tsx`): 26 terms with formula, tool and guide links, anchors per term and `DefinedTermSet` schema. Targets "what is …" searches and AI answers. Linked from the footer, `llms.txt` and the sitemap.
- `/guides/startup-runway-india`: runway and latest start-raising date by cash (₹50 lakh to ₹5 crore) and net burn (₹5 to ₹40 lakh), a worked example in rupees, FAQ ("how much is one crore in lakh"). Numbers tested against the runway tool; table also in `llms-full.txt`.
- FAQs added: "What is a zero-cash date?" (runway tool) and "How do multiple post-money SAFEs dilute founders?" (SAFE tool).
- Hero flame centred on the "ı" stem (it was 0.0225em left at every size, from the heading's tracking).
- Verification: 83 tests pass; production crawl of 37 URLs with 0 issues; every page within 2 clicks of the homepage.

## 10. Files changed in this change

| File | Change |
|---|---|
| `web/js/guides.js` (new) | Guide content for the 24 tools |
| `test/guides.test.js` (new) | Recomputes every example number; checks titles, descriptions, related links |
| `server/render.js` | Guide rendering, per-tool structured data, workbench noindex, sitemap with lastmod, robots, llms.txt, llms-full.txt |
| `server/index.js` | 301 short URLs, `/app` noindex, llms routes |
| `web/js/app.js` | Places the guide under the tool, keeps the search title |
| `web/css/site.css` | Guide styles |
| `lib/guides.ts` (new) | Typed guides, shared Organization entity |
| `components/content.tsx` (new) | Server-rendered blocks for content pages |
| `app/tools/page.tsx`, `app/methodology/page.tsx`, `app/about/page.tsx`, `app/compare/runway-spreadsheet/page.tsx` (new) | New pages |
| `app/layout.tsx`, `app/page.tsx` | Search titles, verification tags, richer schema |
| `components/closing.tsx`, `components/nav.tsx` | Footer and nav links to the hub and new pages |
| `next.config.ts` | Security headers on new routes |
| `test/api.test.js` | Tests for the new SEO behaviour |
| `.env.example`, `agent/facts.md`, `marketing/ads.md` | Search settings, new pages for the agent, canonical ad URLs |
| `docs/SEARCH-RESEARCH-2026-12.md` (new) | Research report with sources |
| `server/render.js`, `web/js/app.js`, `web/js/core.js` (phase 2) | Tool pages no longer carry the legacy landing; the app works without it |
| `web/js/tools.js` | "Default alive" badge in the alive tool |
| `lib/research.ts` (new), `app/guides/runway-cost-of-a-hire/page.tsx` (new) | First original data article, numbers computed from the model |
| `web/js/guides.js`, `lib/guides.ts` | "Further reading" link from the hire tool to the article |
| `components/closing.tsx` | Footer link to the article |
| `test/api.test.js`, `test/guides.test.js` | Slim tool pages, sitemap count 32, badge test, article parity test (69 tests pass) |
| `lib/articles.ts` (new) | One list of guide articles, shared metadata and Article/FAQPage/BreadcrumbList data |
| `app/guides/page.tsx`, `app/guides/growth-needed-to-be-default-alive/page.tsx`, `app/guides/when-to-start-fundraising/page.tsx` (new) | Guides index and two more articles; hire article moved onto the shared helpers |
| `lib/research.ts`, `components/content.tsx` | Growth-needed and raise-timing calculations; shared `Table` and `Faq` |
| `server/render.js`, `web/js/guides.js`, `components/closing.tsx` | Sitemap (35 URLs), llms.txt guides, "Further reading" on the alive and timeline tools, footer link to `/guides` |
| `test/api.test.js`, `test/guides.test.js` | Sitemap and llms.txt must list every article; both new articles checked against the alive check and raise timeline (71 tests pass) |
