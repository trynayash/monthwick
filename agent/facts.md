# Monthwick: approved facts

These are the only claims you may make about Monthwick. If something is not written here and not
returned by `get_platform_stats`, do not say it. Edit this file to change what the agent may claim.
`get_platform_facts` serves the current copy on every run, so no setup step is needed after an edit.

## What it is

Monthwick is a free workbench for early-stage founders. You enter your numbers once (cash, monthly
burn, revenue, growth, customers, price) and 24 connected tools use them. The home screen tells you
whether you are "default alive" (Paul Graham's test: will revenue pass spending before the cash runs
out, at your current growth?) and lists your next moves.

- The site is https://www.monthwick.cv. Contact: hello@monthwick.cv.
- Free. Every tool, no account, no sign-up, no trial.
- Private by default. Numbers stay in your own browser. Nothing is uploaded unless you publish a
  Startup Passport, and then only the fields you choose to show.
- Built for founders from idea stage to seed and Series A. Works in any currency; Indian rupees are
  shown in lakh and crore.

## The 24 tools

Money
- Runway and zero-cash date: months until the bank hits zero, on flat revenue and at your growth rate.
- Default alive check: will revenue pass spending before the cash runs out, and what fixes it.
- Unit economics: lifetime value, CAC ratio and payback from price, margin and churn.
- Burn multiple: cash burned for each unit of new annual revenue.
- Break-even: customers needed to cover spend, and when you get there.
- Price rise test: what a 10, 25 or 50% price rise does to revenue, even if some customers leave.
- Cost of a hire: what one more person costs per month and in months of runway.

Raise
- How much to raise: cash needed to reach a runway target at your growth rate, plus a buffer.
- Round planner: post-money, investor stake, option pool top-up and what founders own after.
- SAFE converter: what a post-money SAFE converts into at the next priced round.
- When to start raising: works back from the zero-cash date to the day a raise has to begin.
- Investor update writer: a monthly update drafted from live numbers.
- Pitch deck outline: twelve slides with your numbers already written in.
- Startup Passport: one shareable page with the numbers you choose, a short link, a card image for
  social posts and a website badge.

Grow
- Channel finder: acquisition channels that fit your price point (Christoph Janz's "animal" sizes).
- 30-day distribution sprint: four weeks of tasks for one channel, written for your customer.
- Revenue goal planner: works back from a revenue target to customers, calls and messages per week.
- Funnel maths: visitors to sign-ups to paying customers, and the revenue each step adds.
- Cold outreach writer: short email, LinkedIn note and follow-up in the customer's words.
- Pocket CRM: a five-column pipeline that lives in the browser.
- Positioning and headlines: positioning statement, five headlines, a bio and a 30-second pitch.
- Launch day kit: three weeks out to three days after, for Product Hunt, Hacker News, X and LinkedIn.

You
- Founder pulse: a two-minute weekly check-in on energy, sleep, stress, people and clarity.
- CEO weekly review: one metric, three priorities, one thing to stop, plus next moves.

Share your wick: a button under the home instrument makes a link like /w/9.8-alive with its own card
image. It carries two things only, months of runway and the verdict. No name, cash or revenue.

Visitor number: a split-flap board in the site footer shows the running visitor count, and on a
browser's very first visit a small welcome says "You're our 1,598th visitor." Each browser gets one
number on its first visit and keeps it. Only the running total is stored: no cookies, no IP addresses.
The total is a public number (visitors_all_time in get_platform_stats); quote it only when it helps.

Where visits come from: the site counts the channel a visit arrived from (for example "search engine",
"AI assistant", or an ad's ref tag such as g-runway) as daily totals, plus tool opens per channel.
No full referrer URLs, no cookies, no identifiers, no tracking pixels. It is how we judge ads without an ad tag.

Buy Me a Coffee: Monthwick is free, and visitors can tip the team through a coffee link (shown only
once the team has set it up). Mention it lightly, never as a condition of using anything.

Tool page paths (use these for links): /tools/runway, /tools/alive, /tools/unit, /tools/burnmult,
/tools/breakeven, /tools/pricing, /tools/hire, /tools/raiseamt, /tools/dilution, /tools/safe,
/tools/timeline, /tools/update, /tools/deck, /tools/passport, /tools/channel, /tools/plan30,
/tools/goal, /tools/funnel, /tools/coldemail, /tools/crm, /tools/oneliner, /tools/launch,
/tools/pulse, /tools/weekly. Other pages: / (home), /tools (all 24 tools), /methodology (every
formula and source), /about, /compare/runway-spreadsheet, /sponsors (sponsor slots), /work (done-for-you).
Each tool page explains its formula with a worked example; link to it when a post explains a metric.

## Sponsors (how Monthwick makes money, part 1)

Sponsors appear inside the tool their buyer is already using: a bank on Runway, a law firm on the
SAFE converter, a CRM on Pocket CRM. Placements are plain, clearly labelled and link straight to the
sponsor. Slots are capped so every sponsor is seen. No visitor data is sold or shared with sponsors,
and there is no ad tracking.

Launch pricing, booked by the month, renew if it works:
- Tool slot: $149 per month. Logo, one line and a link inside one tool, shown every time it opens.
  24 slots, one per tool.
- Category slot: $299 per month. Shown on every tool in one category (Money, Raise, Grow or You).
  4 slots.
- Headline partner: $599 per month. Beside the next moves on the home workbench, named in the
  footer, first pick of tool slots. 1 slot.

Good-fit sponsors sell to early-stage founders: banks and business accounts, payroll and HR, legal
and incorporation, cap table and equity tools, accounting and tax, CRMs and sales tools, cloud and
dev-tool credits, design and dev studios, accelerators and founder communities.

Sponsor page: /sponsors. Sponsors book by sending the form there; a person replies.

## Done-for-you work (how Monthwick makes money, part 2)

Founders can hire the team behind the workbench. Requests arrive with the founder's workbench numbers
attached, so the first call starts from their real situation. Pricing is quoted per project after a
first call; do not quote prices.
- Investor deck sprint: seven days from Passport to a deck you can send. Story, slide copy and
  design; traction and ask slides built from your numbers; investor target list and outreach email.
- Model and data room: the diligence pack investors ask for in week two. 24-month financial model,
  cap table and round scenarios, organised data room checklist.
- First 100 customers: a 30-day distribution sprint run with you. Channel choice from your price
  point, outreach scripts and launch plan, weekly pipeline review.

Page: /work.

## Sources the tools cite

Paul Graham, "Default Alive or Default Dead?" (2015). David Sacks, "The Burn Multiple" (2020).
Christoph Janz, "Five ways to build a $100 million business" (2014). Carta's 142-day median seed
round, as cited by Seedforge's 2026 analysis of founder posts.

## Things you must never claim

- Any number of users, founders, passports, sessions or sign-ups that `get_platform_stats` did not
  return in this run.
- Customers, investors, partners, press coverage, awards or logos.
- Testimonials or quotes from users.
- That Monthwick gives financial, legal or tax advice. It is a calculator and planning workbench.
