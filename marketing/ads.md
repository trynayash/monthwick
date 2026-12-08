# Paid ads plan

A small, strict test. It is not a growth engine yet. The free product has no revenue per visitor until sponsors are in place, so the point of spending is to learn which message and which tool bring founders in most cheaply.

**Start on day 6.** Total: about **$280 over seven days** (roughly ₹23,500). Everything below is ready to paste into each ad account. Create every campaign **paused**, check the preview, then switch it on.

| Test | Daily cap | Days | Total | Keep it if |
|---|---|---|---|---|
| Google Search | $20 | 7 | $140 | Cost per tool open is under $0.60 |
| Meta (Instagram + Facebook) | $20 | 7 | $140 | Cost per tool open is under $0.60, or under $2 per published Passport |
| LinkedIn | none yet | | | Only for the sponsor offer, after the first sponsor signs |
| X | none yet | | | Only to boost an organic post that already did well |

**Stop rule:** pause any ad that has spent $25 with no tool opens, and any test that is over its limit after day 4.

**Measuring:** use each ad platform's own click count for cost per click, and Admin → Overview for tool opens, shares and Passports on the same days. Every ad link carries a `ref` tag (shown below); the tag is saved with any sponsor or work request that visitor sends. The admin does not yet break visits down by tag. Do not install tracking pixels: the site promises there is no ad tracking.

**Ad account rules to respect:** this is a financial *calculator*, not a financial product. Never promise funding, returns or outcomes. Keep "not financial advice" on the landing page (it is in the footer).

---

## 1. Google Search

> **Import-ready version:** `marketing/google-ads/` holds the same ad groups plus brand, India, raise-timing, round-size and burn-multiple groups as Google Ads Editor files (all paused), with tests on every character limit. Edit `marketing/google-ads/plan.js`; the copy below is kept for reference.

People typing these searches already want the tool. This is the highest-intent traffic available.

**Campaign:** Search only (turn off Display and Search Partners) · Maximise clicks with a $1.50 bid cap · Locations: India, United States, United Kingdom, Canada, Singapore, UAE, Australia · Language: English

### Ad group A: Runway → `https://www.monthwick.cv/tools/runway?ref=g-runway`

Keywords (phrase match):
```
"startup runway calculator"
"runway calculator"
"cash runway calculator"
"burn rate calculator"
"how to calculate runway"
"startup burn rate"
```

Headlines (30 characters max each):
```
Startup Runway Calculator
Free. No Sign-Up Needed.
Know Your Zero-Cash Date
Four Numbers. Ten Seconds.
Runway in Lakh and Crore
How Many Months Are Left?
24 Founder Tools, All Free
```

Descriptions (90 characters max each):
```
Type cash, spend, revenue and growth. See the date your cash runs out. Free, no account.
Runway on flat revenue and at your growth rate, plus what to do next. Nothing to install.
```

### Ad group B: Default alive → `https://www.monthwick.cv/tools/alive?ref=g-alive`

Keywords:
```
"default alive calculator"
"default alive"
"default alive or default dead"
"startup break even calculator"
"when will my startup be profitable"
```

Headlines:
```
Default Alive Calculator
Alive or Dead? Find Out Now
Paul Graham's Test, in 10s
See the Growth Rate You Need
Free. No Sign-Up Needed.
```

Descriptions:
```
Will revenue pass spending before the cash runs out? Four numbers, one verdict. Free.
See the exact growth rate that flips you to default alive, and your next moves in order.
```

### Ad group C: Raise → `https://www.monthwick.cv/tools/safe?ref=g-safe`

Keywords:
```
"safe calculator"
"post money safe calculator"
"safe conversion calculator"
"dilution calculator"
"cap table calculator"
"how much should i raise"
```

Headlines:
```
Post-Money SAFE Calculator
What Does Your SAFE Become?
Free Dilution Calculator
See What Founders Own After
No Sign-Up. No Spreadsheet.
```

Descriptions:
```
See what a post-money SAFE converts into at the next priced round. Free, no account.
Round planner, SAFE converter and option pool top-up on one set of numbers. Free.
```

Negative keywords (add to the whole campaign):
```
jobs, salary, course, template excel, download, airport, aircraft, fashion, treadmill, loan, personal, mortgage
```

---

## 2. Meta (Instagram and Facebook)

**Campaign objective:** Traffic (landing page views) · Advantage+ placements on · $20 a day · one ad set, four ads, let Meta pick the winner.

**Audience:** Ages 22 to 45 · India, United States, United Kingdom, Singapore, UAE · Interests: Entrepreneurship, Startup company, Venture capital, Y Combinator, Angel investor, Software as a service · Job titles: Founder, Co-founder, CEO, Chief executive officer.

**Special ad category:** none. (If Meta flags the ad as financial, appeal with "free calculator, no financial product sold".)

| Ad | Creative | Primary text | Headline | Link |
|---|---|---|---|---|
| M1 | `ad-01-question.png` | Every startup is a candle. How many months are left on yours? Four numbers, ten seconds, no sign-up. | Measure your wick | `/?ref=m-question` |
| M2 | `ad-02-verdict.png` | Default alive or default dead? At your current growth, does revenue pass spending before the cash runs out? Find out free. | Are you default alive? | `/alive?ref=m-verdict` |
| M3 | `ad-03-product.png` | Runway, round planner, SAFE converter and 21 more founder tools, all on one set of numbers. Free. No account. | 24 founder tools, one set of numbers | `/?ref=m-product` |
| M4 | `launch-9x16.mp4` (Reels and Stories) | Same company. Default dead at 5% growth, default alive at 12%. Find your number. | Free. No sign-up. | `/?ref=m-video` |

Button on all four: **Learn more**. Full links start with `https://www.monthwick.cv`.

After four days, pause the two weakest ads and put the budget on the two strongest.

---

## 3. LinkedIn (hold until a sponsor signs)

LinkedIn clicks usually cost several dollars each, which a free tool cannot justify. It can justify it for the **sponsor** offer, where one sale is worth $149 to $599 a month.

**When ready:** Sponsored content · $25 a day for 10 days · Audience: Marketing, Partnerships and Growth roles at companies in Banking, Legal services, Accounting, HR software and Developer tools with 11 to 500 staff · India, United States, United Kingdom, Singapore.

**Creative:** `x-08-sponsors.png`

**Text:** Reach founders at the moment they choose. One clearly labelled line inside the tool your buyer is already using: a bank on Runway, a law firm on the SAFE converter, a CRM on the pipeline. No tracking. From $149 a month.

**Headline:** Sponsor a founder tool on Monthwick

**Link:** `https://www.monthwick.cv/sponsors?ref=li-sponsor`

---

## 4. X (boost only)

Do not write ads for X. If an organic post passes roughly three times your usual impressions in its first day, promote that post for $10 a day for three days to "Followers of" accounts such as @ycombinator, @paulg and @IndieHackers. Otherwise spend nothing here.

---

## What to do with the results

| If you see | Do this |
|---|---|
| Search is under $0.60 a tool open | Keep it running at $20 a day. It is the one channel worth leaving on. |
| One Meta ad clearly wins | Use its line as the hook for the next two weeks of organic posts. |
| Clicks but no tool opens | The landing page is the problem, not the ad. Send that traffic straight to the tool page instead of home. |
| Nothing is under the limit | Stop paid entirely. Put the time into communities and the share card, and try again after the first sponsor. |

All cost limits here are starting assumptions for a first test, not benchmarks we have measured. Replace them with your own numbers after the first week.
