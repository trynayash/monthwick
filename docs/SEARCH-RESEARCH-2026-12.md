# Monthwick: search landscape research (2026-12-08)

## Method and limits
- Sources: about 30 WebSearch queries (US index). WebFetch could not reach any target host from this sandbox (getholdings.com, pilot.com, ycombinator.com, echai.ventures all returned ENOTFOUND), so no page was opened. Everything marked VERIFIED is verified **at search-result/snippet level** with the URL shown. Nothing was checked against Google live rankings, Ahrefs or Semrush (the Ahrefs and Similarweb connectors failed to connect).
- Labels: **VERIFIED** = seen in search results, URL given. **ESTIMATE** = judgment based on who ranks. **HYPOTHESIS** = untested idea.
- **Search volumes: none verified.** No real source turned up. Every volume field reads "n/a (not verified)".

---

## 1. Brand SERP

| Query | What shows | Label |
|---|---|---|
| `monthwick` | No Monthwick results. The engine treats it as a typo and returns UK place names: Monkwick Grange in Colchester (gatehouse-gazetteer.info), Monks Kirby, Southwick, and a Middle English dictionary entry. | VERIFIED (search results, 2026-12-08) |
| `"monthwick.cv"` | Zero matches for the domain. Results are unrelated GitHub "cv" résumé repos. | VERIFIED |
| `monthwick founder tools` | Nothing on Monthwick. Generic "founder tools" lists show instead (Product Hunt collections, the soGeneri/awesome-launch FounderTools.md, betalist.com/startups/the-founder-toolbox, foundertools.vercel.app). | VERIFIED |

**Takeaways**
- The site does **not appear indexed** in this engine. That is HYPOTHESIS-level for Google; confirm with `site:monthwick.cv` in Google Search Console.
- **No direct name collision.** No company, product or person called "Monthwick" was found. The near-collision is "Monkwick", a Colchester place name with Wikipedia, gazetteer and British History pages, so it has some authority. The risk is query auto-correction ("did you mean monkwick"). Fix: use consistent brand text everywhere ("Monthwick — founder workbench"), add Organization schema with `sameAs` links, and claim profiles (X, LinkedIn, GitHub, Product Hunt, Crunchbase) so the entity forms.
- The `.cv` TLD falls among résumé-site results. That's harmless, but the brand query needs strong co-occurring terms ("Monthwick runway calculator").
- Opportunity: the `monthwick founder tools` SERP is full of founder-tool lists (PH collections, awesome-launch, BetaList "Founder Toolbox"). Getting onto those lists is the quickest route onto page 1 for the brand plus a category term.

---

## 2. Competitor benchmark

Rankings come from search results on 2026-12-08 (VERIFIED at snippet level). Gating, weaknesses and strengths are from snippets where noted; the rest is ESTIMATE.

| # | Competitor and ranking URL | Ranks for (seen) | Angle | Gated? | Weaknesses vs Monthwick | Strengths vs Monthwick |
|---|---|---|---|---|---|---|
| 1 | **Stripe**: https://stripe.com/resources/more/how-to-calculate-startup-runway, https://stripe.com/resources/more/safe-conversion | runway how-to, SAFE conversion | Guide plus worked example; ~10 localized copies, including stripe.com/in | No | Guide only, no interactive tool (ESTIMATE) | Huge authority; likely AI-answer citation |
| 2 | **Carta**: https://carta.com/learn/startups/fundraising/convertible-securities/calculator/, https://carta.com/learn/resources/option-pool-calculator/, https://carta.com/learn/resources/investor-update-template/, https://carta.com/learn/startups/fundraising/pitch-deck/ | SAFE calculator, option pool, investor update template, pitch deck, pre vs post-money SAFEs | Calculator + guide + gated template | Investor update template is **behind a form** (VERIFIED snippet); Carta Launch needs signup | Separate siloed tools; data doesn't flow between them; product upsell; USD-first | Top authority on SAFE and cap table topics; the entity owns the topic |
| 3 | **Y Combinator**: https://www.ycombinator.com/safe/calculator | SAFE conversion | FAQ titled "Questions about SAFE conversions" (snippet), apparently not an interactive calculator (ESTIMATE) | No | No inputs (ESTIMATE) | Canonical source for SAFE; cited in AI answers |
| 4 | **Pilot**: https://pilot.com/calculators/startup-runway-calculator (+ /blog/burn-rate-calculation-startup-runway-calculator) | startup runway calculator | Single calculator plus blog | Unknown | Basic cash ÷ burn (snippet); single tool | Clean calculator–blog pair, strong domain |
| 5 | **Founderpath**: https://founderpath.com/free-tools (e.g. /saas-runway-calculator, /payback-period-calculator, /break-even-calculator, /saas-financial-model-template) | runway, payback, break-even, financial model | **43 free SaaS calculators, "no signup or email"** (VERIFIED snippet) | No | SaaS-only framing; pushes revenue-based financing; tools siloed; no INR (ESTIMATE) | **Closest model to Monthwick's** (programmatic free-tool hub); more tools, older domain |
| 6 | **Holdings**: https://getholdings.com/tools/cap-table-calculator (+ /tools/startup-runway) | cap table calculator, startup runway | "Completely free… No signup, no email"; mentions **41 tools**; saving needs an account (VERIFIED snippet) | Soft (save = account) | Cloud account to persist data (Monthwick is local-first); INR unknown | **Most direct competitor**: free, no signup, multi-tool, runway + cap table + waterfall |
| 7 | **Brex**: https://www.brex.com/journal/startup-runway | runway how-to | Guide (18–21 months benchmark) | No | No tool | Authority |
| 8 | **Wall Street Prep / CFI**: https://wallstreetprep.com/knowledge/burn-multiple, https://corporatefinanceinstitute.com/resources/valuation/burn-multiple-capital-efficiency-saas/ | burn multiple, cash runway | Definition guide | No | No calculator | Glossary authority; AI-citation magnets |
| 9 | **Visible.vc**: https://visible.vc/blog/how-to-write-the-perfect-investor-update/, https://visible.vc/blog/how-to-calculate-runway/ | investor update template, runway | Blog + SaaS; free Starter plan (100 investors) | **Signup** for the product (VERIFIED snippet) | Writing an update needs an account | Real investor-update workflow (sending, tracking), deep content |
| 10 | **Burn multiple long tail**: coefficient.io/calculate/burn-multiple, allied.vc/tools/burn-multiple-calculator, tripledart.com/tools/burn-multiple-calculator | burn multiple calculator | Thin single calculators | Mostly no | Thin, single-tool; **no dominant player** (ESTIMATE) | n/a |
| 11 | **Default alive long tail**: metricrig.pages.dev/answers/default-alive-dead-calculator, claudskills.com, echai.ventures; Trevor Blackwell's original (growth.tlb.org per snippet, not opened) | default alive calculator | **The SERP is weak**: low-quality pages.dev sites and unrelated "alive" results (life expectancy, Garry's Mod) | No | Weak SERP = **best opening** (ESTIMATE) | PG essay (paulgraham.com/aord.html) owns the concept |
| 12 | **India**: treelife.in, razorpay.com/rize, fincalculator.in, patronaccounting.com/tools/burn-rate-calculator (rupees/lakh/crore input), calcguru.in, startupgrantsindia.com (runway, valuation, **round-planner**), taxaj.com, equitylist.co | runway calculator india, valuation india | Guides plus calculators in lakh/crore | Mostly no | Mostly thin SEO calculator sites; disconnected (ESTIMATE) | Already rank in .in, local terms (GST/TDS/PF) |
| 13 | **Omni / Aspire / ZenBusiness / Razorpay**: omnicalculator.com/finance/break-even, aspireapp.com break-even and burn-rate calculators, razorpay.com/x/break-even-point-calculator | break even calculator | Generic SMB calculator | No | Not startup-specific | Very high domain strength. Treat "break even calculator" as **high difficulty** (ESTIMATE) |
| 14 | Others seen: Ramp (ramp.com/startup-financial-model, ramp.com/calculator/employment-cost), Kruze (kruzeconsulting.com/startup-runway, /burn-multiple; option pool tool **needs email**), SeedLegals (seedlegals.com/us/resources/calculate-safe-conversion-shares), Eqvista (eqvista.com/safe-calculator), terms.law, Notion templates, Underscore VC, Baremetrics calculators, IdeaProof, Calcrux ("no account… no data leaving your device"), echai.ventures (Indian founder network with browser-only calculators) | various | | | | Calcrux and echai copy the local-first pitch, so it is **not unique** (VERIFIED snippet) |

**Honest read**
- The "free, no signup, many calculators" angle is **already taken** by Founderpath (43 tools), Holdings (41), IdeaProof, Calcrux and echai. Monthwick can't win on "free + no signup" alone.
- Real differentiators (HYPOTHESIS until tested with users):
  1. **One set of numbers flowing across 24 tools.** Runway feeds default alive, when to raise, how much to raise, then dilution. None of the competitors seen show cross-tool state.
  2. **INR lakh/crore across all tools**, including SAFE and dilution. Indian sites have runway and valuation, but rarely a connected fundraising stack.
  3. **Operator and GTM tools next to finance tools**: channel finder, outreach writer, Pocket CRM, founder pulse, CEO weekly review. None of the finance-tool hubs cover these.

---

## 3. Keyword opportunity table
Volume: **n/a (not verified)** for every row. Difficulty is an **ESTIMATE** from the SERP mix seen above. Value: H/M/L for Monthwick's business (finding engaged founders).

| Cluster | Keyword | Intent | Target URL | Difficulty (EST) | Value |
|---|---|---|---|---|---|
| Brand | monthwick | Navigational | / | Low (no competitor, but "monkwick" auto-correct) | H |
| Brand | monthwick runway calculator | Navigational | /tools/runway | Low | M |
| Brand | monthwick startup passport | Navigational | /tools/passport | Low | M |
| Money | startup runway calculator | Transactional | /tools/runway | High (Pilot, Founderpath, Baremetrics, Stripe) | H |
| Money | zero cash date calculator | Transactional | /tools/runway | Low–Med (terms.law uses the term) | M |
| Money | how to calculate runway | Informational | /guides/runway (embeds tool) | High (Stripe, Brex, CRV, Visible, WSP) | M |
| Money | default alive calculator | Transactional | /tools/default-alive | **Low** (weak SERP) | H |
| Money | default alive or default dead | Informational | /tools/default-alive + explainer | Med (paulgraham.com owns it) | H |
| Money | burn multiple calculator | Transactional | /tools/burn-multiple | Low–Med (thin calculators) | M |
| Money | what is a good burn multiple | Informational | /tools/burn-multiple (benchmarks section) | Med | M |
| Money | ltv cac calculator | Transactional | /tools/unit-economics | Med–High (many) | M |
| Money | cac payback period calculator | Transactional | /tools/unit-economics | Med | M |
| Money | break even calculator startup | Transactional | /tools/break-even | High (Omni, SBA, Aspire) | L–M |
| Money | price increase calculator / should I raise prices | Transactional | /tools/price-rise | Low–Med (ESTIMATE, not searched) | M |
| Money | cost of hiring an employee calculator startup | Transactional | /tools/cost-of-hire | High (Ramp, QuickBooks, Clockify) | M |
| Money | how a hire affects runway | Informational | /tools/cost-of-hire | Low | M |
| Fundraising | how much should I raise seed round | Informational/Commercial | /tools/how-much-to-raise | Med (TechCrunch, Tunguz, NYU) | H |
| Fundraising | how much to raise calculator | Transactional | /tools/how-much-to-raise | **Low** (few real tools) | H |
| Fundraising | when to start fundraising runway | Informational | /tools/when-to-raise | Med | H |
| Fundraising | post-money safe calculator | Transactional | /tools/safe | High (Carta, YC, Eqvista, SeedLegals) | H |
| Fundraising | how does a post-money safe convert | Informational | /guides/post-money-safe | High (YC, Stripe, Carta) | M |
| Fundraising | multiple safes dilution calculator | Transactional | /tools/safe | Med | H |
| Fundraising | dilution calculator startup | Transactional | /tools/round-planner | Med–High (Carta, SeedLegals, Holdings) | H |
| Fundraising | option pool calculator | Transactional | /tools/round-planner | High (Carta, Kruze) | M |
| Fundraising | option pool shuffle calculator | Transactional | /tools/round-planner | Low–Med | M |
| Fundraising | investor update template | Commercial | /tools/investor-update | High (Carta, Notion, Visible, DigitalOcean) | H |
| Fundraising | investor update generator | Transactional | /tools/investor-update | Low–Med (Taskade) | H |
| Fundraising | pitch deck outline | Informational | /tools/pitch-deck | High (Visme, Carta, Pitch, Slidebean) | M |
| Fundraising | startup one pager template / shareable | Commercial | /tools/passport | Med | H (viral loop) |
| Growth | startup distribution channels / how to find channel | Informational | /tools/channel-finder | Med (ESTIMATE, not searched) | M |
| Growth | revenue goal calculator / customers needed for MRR goal | Transactional | /tools/revenue-goal | Low–Med (ESTIMATE) | M |
| Growth | sales funnel calculator | Transactional | /tools/funnel | Med–High (ESTIMATE) | M |
| Growth | cold email template founders | Commercial | /tools/cold-outreach | High (ESTIMATE) | M |
| Growth | startup one-liner generator | Transactional | /tools/positioning | Low–Med (Kingy AI, Mean CEO, Marketing Monk) | M |
| Growth | product hunt launch checklist | Informational | /tools/launch-kit | Med–High (ESTIMATE) | M |
| Wellbeing | founder burnout test | Transactional | /tools/founder-pulse | **Low** (burnout-test.pages.dev, upgrowth.in, tally forms) | M |
| Wellbeing | ceo weekly review template | Commercial | /tools/ceo-review | Low–Med (ESTIMATE) | L–M |
| Comparison | carta alternative free | Commercial | /vs/carta (careful scope, see §5) | High (G2, Rework, Eqvista) | M |
| Comparison | founderpath free tools alternative | Commercial | /alternatives/founderpath | Low (few searchers, ESTIMATE) | L |
| Comparison | free startup calculators no signup | Commercial | / (hub) | Med (IdeaProof, Calcrux, Founderpath) | H |
| India | runway calculator india / burn rate calculator india | Transactional | /tools/runway?currency=INR or /in/runway-calculator | Med (Treelife, Patron, fincalculator, calcguru, startupgrantsindia) | H |
| India | startup valuation calculator india crore | Transactional | /tools/round-planner (INR) | Med (calcguru, taxaj, startupgrantsindia) | M |
| India | esop dilution calculator india | Transactional | /tools/round-planner (INR) | Low–Med | M |
| India | safe vs ccps / iSAFE india calculator | Informational | guide (HYPOTHESIS: Monthwick's SAFE tool is US post-money SAFE; check that the iSAFE/CCPS framing is accurate before targeting) | Low–Med | M |

Priority (ESTIMATE): default alive calculator, how much to raise calculator, founder burnout test, burn multiple calculator, investor update generator, multiple SAFEs dilution, runway calculator india, startup passport/one-pager. These SERPs are weak or thin and buyer intent is high. Leave head terms (runway calculator, SAFE calculator, break even) to the long term.

---

## 4. AI search / answer-engine citations
Synthesized answers seen in search on 2026-12-08 (VERIFIED, snippet level):

| Question | Sources cited |
|---|---|
| What is default alive | **paulgraham.com/aord.html** (primary); echai.ventures glossary; opencoreventures; beehiiv newsletters; rework.com glossary; tech.co on Trevor Blackwell's calculator |
| How to calculate runway | **Stripe** (worked example: $800k / $55k ≈ 14.5 mo), **Brex** (6-month averaging), **Visible.vc** (12–18 mo benchmark), **Hustle Fund** (conservative variant), CRV, First Round glossary, WSP, CFI |
| What is burn multiple | David Sacks / **Craft Ventures** Medium post (benchmarks <1x amazing … >3x bad), **Wall Street Prep**, CFI, NetSuite, **SaaStr** caveat, Hustle Fund, AirTree, Kruze |
| How does a post-money SAFE convert | **YC** (ycombinator.com/safe/calculator FAQ), **Stripe** SAFE conversion and valuation-cap guides, **Carta** pre vs post-money SAFE guide, SeedLegals |

What gets cited (pattern, ESTIMATE):
1. **One clear definition sentence plus the formula** near the top, e.g. "Runway (months) = Cash ÷ Net monthly burn".
2. **A worked numeric example** with specific numbers. Stripe's $800k example is reused across answers.
3. **Named benchmarks with attribution**, e.g. Sacks' burn-multiple bands, 12–18 or 18–24 months of runway.
4. **Caveats and edge cases** (pre-revenue burn multiple undefined; post-money SAFEs don't dilute each other). Answers quote these.
5. Primary-source authority (PG, YC, Sacks). Monthwick can't be the primary source, so it should **cite them by name and link out**.

Recommended format for each /tools/<id> page (HYPOTHESIS):
- Server-rendered text above or below the tool, not only client JS: H1 "X calculator", a 1-sentence definition, a formula block, a worked example in USD **and INR**, a benchmark table attributed to its source, "common mistakes", and a 4–6 question FAQ with FAQPage schema.
- Original angles that others lack and AI answers could quote:
  - "Default alive *date* vs zero-cash date" combined in one example.
  - "How one hire moves your zero-cash date".
  - "SAFE stacking: 3 SAFEs at different caps → founder %".
  - India-specific runway (GST/TDS/PF cash, per Treelife, AIAccountant and fincalculator).
- Make sure `/llms.txt` and the tool pages render without JS. echai.ventures already ships an llms.txt (VERIFIED, search result).

---

## 5. Comparison / alternative pages

| Target | Worth it? | Truthful differentiation | Where the competitor is stronger (say so on the page) |
|---|---|---|---|
| **Carta** (SAFE calculator, option pool calculator, Launch) | Yes, as "Carta SAFE calculator alternative", **not** "Carta alternative" (Carta is a cap-table system of record, legal docs, 409A) | No signup, numbers stay in browser, SAFE result flows into round planner and how-much-to-raise; INR | Carta is a real cap table, legal and 409A platform; Monthwick is planning only |
| **Founderpath free tools** | Yes ("Founderpath calculators alternative") | Connected numbers across tools; non-SaaS friendly; INR; no financing upsell; GTM and wellbeing tools | More tools (43), SaaS benchmarks, Stripe-connected valuation |
| **Holdings** (getholdings.com) | Yes, the closest overlap | Local-first (nothing saved server-side vs account-to-save); INR; GTM, investor-update and pitch tools | Exit waterfall, 41 tools, persistence across devices |
| **Visible.vc** (investor updates) | Yes ("investor update template without signup") | Write an update from your live numbers with no account | Visible sends, tracks opens and runs the investor CRM and data room; Monthwick only drafts |
| **Trevor Blackwell's growth calculator / PG default alive** | Not a "vs" page; a **companion** ("default alive calculator with zero-cash date") | Adds a dated runway chart, INR, and link to how much to raise | Original, canonical, linked from PG's essay |
| **Causal / Finmark / LivePlan / ProjectionHub** | Low priority | Free vs paid; instant vs model-building | Full 3-statement models, integrations; Monthwick isn't a financial model |
| **Pulley / Capbase / Cake Equity** | No | n/a: they're cap-table systems of record | Everything legal and ops |
| **Notion / Taskade templates** | Maybe, as a template-gallery page | Templates are prefilled with your numbers | Notion's distribution |

Rules: no fake feature tables; date-stamp every page; link to the competitor; state "use X if you need Y".

---

## 6. Backlinks / PR / listings
(VERIFIED = seen in search with URL; submission terms change, so check each site.)

**Launch platforms**
- Product Hunt: https://www.producthunt.com. Similar tools have launched there ("Startup Runway", "Cap Table Calculator", "Funding Goal", "Runway Calculator — How long until zero?"), so the category gets traction. VERIFIED
- Hacker News Show HN: https://news.ycombinator.com/show. The local-first plus PG "default alive" angle fits HN. HYPOTHESIS
- BetaList: https://betalist.com. Paid vs free submission is disputed across sources; it lists a "Founder Toolbox" of free calculators (betalist.com/startups/the-founder-toolbox). VERIFIED
- Uneed (free with long queue, or paid skip), Microlaunch (free), Peerlist, Fazier, DevHunt. Per roundups at https://peerlist.io/praneetbrar/articles/the-ultimate-list-of-startup-launch-platforms-in-2026 and https://startups.fm/blog/best-free-startup-directories. VERIFIED (third-party claims)
- Indie Hackers product page: https://www.indiehackers.com (Calcrux and ManyTools are listed there). VERIFIED

**Directories**
- SaaSHub: https://www.saashub.com (long-term search value per roundups)
- AlternativeTo: https://alternativeto.net. Reported as **nofollow**, but useful for "alternative to Carta/Visible" discovery. VERIFIED (third-party claim)
- startuptools.fyi (free form https://tally.so/r/nWEklQ, may be mentioned in its newsletter); ShowMeYourSite; NewTool; KillerStartups (free); Startup Inspire. VERIFIED (third-party claims). Startuptoolslist.com is $99, so skip.
- foundertools.vercel.app (curated directory of ~40 founder tools). VERIFIED

**GitHub awesome lists (open PRs)**
- https://github.com/Ibexoft/awesome-startup-tools-list (~1.1k stars per snippet)
- https://github.com/cloudcommunity/Free-for-Startups (+ freeforstartups.com)
- https://github.com/soGeneri/awesome-launch (FounderTools.md), which appears on the `monthwick founder tools` SERP
- https://github.com/KrishMunot/awesome-startup (fundraising section)
- https://github.com/ravi-ojha/startuptoolbox, https://github.com/MarsX-dev/tools-for-makers, https://github.com/thedaviddias/indie-dev-toolkit, ShubhamSKadam/Big-List-of-400-Free-Tools
- https://awesomedirectory.github.io/awesome-founder-stack/
(all VERIFIED as existing per search results)

**India**
- eChai Ventures (founder network in 25+ cities with a calculators library and "Starting Up" resource index that lists third-party tools such as Forecastr and Blackwell's calculator): https://echai.ventures. Pitch for inclusion. VERIFIED
- Treelife, Razorpay Rize, StartupGrantsIndia, YourStory glossary: pitch guest posts or tool mentions. HYPOTHESIS
- Inc42 / YourStory product launches. HYPOTHESIS

**Content and PR hooks (HYPOTHESIS)**
- "Default alive calculator" as an HN/X post that credits PG and Blackwell.
- Startup Passport share cards are a built-in backlink loop: every shared card links back. Ensure the OG image and the canonical link point to monthwick.cv.
- Newsletters: a Product Hunt collection curator (e.g. https://www.producthunt.com/@shpigford/collections/founder-tools); boldmoves.beehiiv.com "Founder Tools" tag; Kathryn Finney's best-startup-tools page (kathrynfinney.com/best-startup-tools). All VERIFIED as existing; submission policy unknown.
- Accelerator and university resource pages (NYU Entrepreneurial Institute ranks for how much to raise; UC Davis and Buffalo host pitch templates). Outreach. HYPOTHESIS
