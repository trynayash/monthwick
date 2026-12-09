// Search guides for the 24 tool pages. Plain data, no DOM: the Hono server renders it into /tools/:id
// (so crawlers and AI assistants that do not run JavaScript still read the tool's real content), and
// the Next.js pages reuse it for the /tools hub, /methodology and /llms.txt.
//
// Every number in an `example` is produced by the real model in web/js/core.js and web/js/tools.js.
// test/guides.test.js recomputes them and fails if a formula changes and a guide does not.
//
// The worked examples share one made-up startup so readers can follow it from tool to tool:
export const EXAMPLE = {
  label: 'A made-up SaaS startup',
  cash: 600000, burn: 70000, mrr: 20000, growth: 8, customers: 200, churn: 3, cac: 400, gm: 80,
  raise: 1500000, pre: 8000000, own: 85, esop: 5
};

const PG = ['Paul Graham, "Default Alive or Default Dead?" (2015)', 'https://paulgraham.com/aord.html'];
const SACKS = ['David Sacks, "The Burn Multiple" (2020), in his newsletter Bottom Up', 'https://sacks.substack.com'];
const SKOK = ['David Skok, "SaaS Metrics 2.0" (For Entrepreneurs)', 'https://www.forentrepreneurs.com/saas-metrics-2/'];
const YC = ['Y Combinator, SAFE financing documents and user guide', 'https://www.ycombinator.com/documents'];
const JANZ = ['Christoph Janz, "Five ways to build a $100 million business" (2014)', 'https://medium.com/@chrija/five-ways-to-build-a-100-million-business-82ac6ea8ffd9'];
const SEEDFORGE = ['Seedforge, analysis of 4,690 founder posts (2026), citing Carta\'s 142-day median seed round', 'https://seedforge.com/blog/founder-fundraising-pain-points-original-research'];
const LONELY = ['The Lonely Entrepreneur, founder loneliness and mental health (2026)', 'https://lonelyentrepreneur.com/founder-loneliness-mental-health-2026/'];

export const GUIDES = {
  runway: {
    kw: 'startup runway calculator',
    title: 'Startup Runway Calculator: Months Left and Zero-Cash Date',
    h1: 'Startup runway calculator',
    desc: 'Free startup runway calculator: months of runway and the date your cash hits zero, from cash, spend, revenue and growth. No sign-up. USD, INR, EUR, GBP.',
    lead: 'Runway is the number of months your company can keep operating before the cash runs out. Divide the cash in the bank by your net burn (monthly spending minus monthly revenue). Monthwick also gives you the calendar date the bank hits zero, and a second figure that assumes your revenue keeps growing.',
    formula: [
      ['Net burn', 'monthly spending − monthly revenue'],
      ['Runway, flat revenue', 'cash in bank ÷ net burn'],
      ['Zero-cash date', 'today + runway in months'],
      ['Runway at your growth rate', 'month by month: cash + revenue − spending, with revenue growing each month, until cash would go below zero (or never, if revenue overtakes spending first)']
    ],
    example: {
      setup: '$600,000 in the bank, $70,000 a month of spending and $20,000 a month of revenue growing 8% a month.',
      lines: ['Net burn is $70,000 − $20,000 = $50,000 a month.', 'Runway on flat revenue is $600,000 ÷ $50,000 = 12 months.', 'At 8% monthly growth, revenue passes spending in month 17 and the bank never reaches zero. The lowest balance is about $85,000.'],
      takeaway: 'Plan on the 12 months. Treat the growth line as upside: if growth slows, you are back to the flat figure.'
    },
    read: [
      ['Under 6 months', 'You are in the danger zone. A seed round has a median length of 142 days (Carta, via Seedforge), so start raising or cutting now.'],
      ['6 to 12 months', 'Workable, but your raise window is close. Check the start-raising date.'],
      ['18 to 24 months', 'The range most seed rounds aim for after closing, so the company can hit the milestones the next round is priced on.'],
      ['Not burning', 'Revenue already covers spending; runway is unlimited while that holds.']
    ],
    faq: [
      ['How do I calculate startup runway?', 'Divide the cash in the bank by net burn, which is monthly spending minus monthly revenue. $600,000 of cash with $50,000 of net burn is 12 months of runway.'],
      ['Should runway include revenue growth?', 'Show both. Investors and careful founders plan on flat revenue, because growth is not guaranteed. Monthwick shows the flat figure first and the growth figure as upside.'],
      ['What is the difference between gross burn and net burn?', 'Gross burn is everything you spend in a month. Net burn is spending minus revenue: the amount the bank balance actually falls each month. Runway uses net burn.'],
      ['Does the runway calculator work in Indian rupees?', 'Yes. Choose INR and amounts are shown in lakh and crore. USD, EUR and GBP are also supported.'],
      ['What is a zero-cash date?', 'The calendar date your bank balance reaches zero if nothing changes: today plus your runway in months. The calculator shows it for flat revenue and for your growth rate.']
    ],
    sources: [SEEDFORGE],
    related: ['alive', 'timeline', 'hire', 'raiseamt'],
    reading: [['Startup runway in India: tables in lakh and crore', '/guides/startup-runway-india'], ['When should you start fundraising? Runway needed by round length', '/guides/when-to-start-fundraising']]
  },

  alive: {
    kw: 'default alive calculator',
    title: 'Default Alive Calculator: Are You Default Alive or Dead?',
    h1: 'Default alive or default dead calculator',
    desc: 'Free default alive calculator based on Paul Graham\'s test. See if revenue passes spending before your cash runs out, and the growth, cut or raise that fixes it.',
    lead: 'A startup is "default alive" if, with its current spending and revenue growth, it reaches profitability on the money it already has. If the cash runs out first, it is "default dead". Paul Graham named the test in 2015. Monthwick runs it on your numbers and, if the answer is "dead", shows three ways out.',
    formula: [
      ['The test', 'simulate month by month: cash + revenue − spending, with revenue growing at your monthly rate and spending flat'],
      ['Default alive', 'revenue reaches spending before cash reaches zero'],
      ['Growth you need', 'the lowest monthly growth rate at which the test passes'],
      ['Spend you can afford', 'the highest monthly spending at which the test passes at today\'s growth']
    ],
    example: {
      setup: '$600,000 in the bank, $70,000 a month of spending and $20,000 a month of revenue.',
      lines: ['At 8% monthly growth, revenue passes spending in month 17 while there is still about $85,000 in the bank: default alive.', 'At 3% monthly growth, the cash runs out in about month 13, but revenue would only catch spending in month 43: default dead.', 'The way out at 3%: grow at least 6.8% a month, or cut spending to about $51,560 a month, or raise money to cover the gap.'],
      takeaway: 'The same company is alive or dead depending on a few points of monthly growth. Knowing the growth rate you need is more useful than the verdict.'
    },
    read: [
      ['Default alive', 'You control your own fate. You can raise when the terms suit you, not when the bank forces you.'],
      ['Default alive, thin margin', 'You pass, but the lowest cash point is less than three months of burn. A small slip in growth flips the answer.'],
      ['Default dead', 'Not a death sentence. Paul Graham\'s point is that founders should know, early enough to change it: grow faster, spend less, or raise.']
    ],
    faq: [
      ['What does default alive mean?', 'Paul Graham\'s definition: assuming expenses stay constant and revenue keeps growing at the rate of the last several months, the company makes it to profitability on the money it has left.'],
      ['How is default alive different from runway?', 'Runway says how long the cash lasts. Default alive asks whether revenue overtakes spending before that happens, so it combines runway with growth.'],
      ['What if I am default dead?', 'You have three levers: grow faster, cut spending, or raise. Monthwick shows the exact growth rate, the spending level and a rough raise size that would each make you default alive.'],
      ['Is this the same as Trevor Blackwell\'s calculator?', 'It answers the same question Paul Graham describes, using your cash, spending, revenue and growth. Monthwick adds the fixes and passes the result to the other tools.']
    ],
    sources: [PG],
    related: ['runway', 'burnmult', 'timeline', 'raiseamt'],
    reading: [['How much growth do you need to be default alive? Table by runway', '/guides/growth-needed-to-be-default-alive']]
  },

  unit: {
    kw: 'LTV CAC calculator',
    title: 'LTV to CAC Calculator: Lifetime Value and Payback Period',
    h1: 'LTV:CAC and payback calculator',
    desc: 'Free unit economics calculator. Get customer lifetime value, LTV to CAC ratio and CAC payback in months from price, gross margin, churn and acquisition cost.',
    lead: 'Unit economics tell you whether each customer is worth what it costs to win them. Monthwick calculates lifetime value (LTV) as gross profit per customer over their expected lifetime, compares it with customer acquisition cost (CAC), and shows how many months it takes to earn the CAC back.',
    formula: [
      ['Revenue per customer (ARPA)', 'monthly revenue ÷ paying customers'],
      ['Customer lifetime', '1 ÷ monthly churn (capped at 5 years)'],
      ['Lifetime value', 'ARPA × gross margin × lifetime in months'],
      ['LTV:CAC', 'lifetime value ÷ customer acquisition cost'],
      ['CAC payback', 'CAC ÷ (ARPA × gross margin), in months']
    ],
    example: {
      setup: '200 customers paying $20,000 a month in total, 80% gross margin, 3% monthly churn and $400 to acquire a customer.',
      lines: ['Revenue per customer is $100 a month.', 'At 3% churn the average customer stays about 33 months, so lifetime value is $100 × 80% × 33.3 ≈ $2,667.', 'LTV:CAC is $2,667 ÷ $400 ≈ 6.7×, and CAC payback is $400 ÷ $80 = 5 months.'],
      takeaway: 'Comfortably past the usual bars. A ratio this high can also mean you are under-spending on growth.'
    },
    read: [
      ['LTV:CAC of 3× or more', 'The widely used rule of thumb for a healthy subscription business (David Skok).'],
      ['Payback under 12 months', 'The other half of the same rule: you earn back acquisition cost within a year.'],
      ['Below 1×', 'Each new customer loses money. Fix price, churn or acquisition cost before spending more on growth.']
    ],
    faq: [
      ['What is a good LTV to CAC ratio?', 'A common benchmark is 3× or higher, with CAC payback under 12 months. Early companies often have noisy numbers, so look at the trend.'],
      ['Should LTV use revenue or gross profit?', 'Gross profit. Revenue-based LTV overstates what a customer is worth because it ignores the cost of serving them. Monthwick multiplies by gross margin.'],
      ['What if my churn is zero?', 'Lifetime is capped at 5 years so a few months of zero churn do not produce an infinite LTV.']
    ],
    sources: [SKOK],
    related: ['pricing', 'burnmult', 'breakeven', 'funnel'],
    reading: [['CAC payback period and LTV:CAC: tables by price, churn and payback', '/guides/cac-payback-period']]
  },

  burnmult: {
    kw: 'burn multiple calculator',
    title: 'Burn Multiple Calculator: Net Burn vs New ARR',
    h1: 'Burn multiple calculator',
    desc: 'Free burn multiple calculator using David Sacks\' formula: net burn divided by net new ARR. See your capital efficiency band from amazing to bad. No sign-up.',
    lead: 'Burn multiple measures how much cash a startup burns for each dollar of new annual recurring revenue it adds. David Sacks proposed it in 2020 as a single number for capital efficiency. Lower is better: under 1× is amazing, over 3× is a warning.',
    formula: [
      ['Net burn', 'monthly spending − monthly revenue'],
      ['Net new ARR', 'new monthly recurring revenue added in the month × 12'],
      ['Burn multiple', 'net burn ÷ net new ARR']
    ],
    example: {
      setup: '$70,000 a month of spending, $20,000 of monthly revenue growing 8% a month.',
      lines: ['Net burn is $50,000 a month.', '8% growth adds $1,600 of monthly revenue, which is $19,200 of new annual revenue.', 'Burn multiple is $50,000 ÷ $19,200 ≈ 2.6×.'],
      takeaway: 'That sits in Sacks\' "suspect" band. Growing faster or cutting burn both lower it; the default alive check shows which matters more.'
    },
    read: [
      ['Under 1×', 'Amazing'], ['1× to 1.5×', 'Great'], ['1.5× to 2×', 'Good'], ['2× to 3×', 'Suspect'], ['Over 3×', 'Bad']
    ],
    faq: [
      ['How do you calculate burn multiple?', 'Divide net burn by net new ARR over the same period. Monthwick uses one month: net burn for the month divided by twelve times the new monthly revenue added.'],
      ['What is a good burn multiple?', 'David Sacks\' bands: under 1× amazing, 1–1.5× great, 1.5–2× good, 2–3× suspect, over 3× bad. Very early companies often run higher while revenue is small.'],
      ['What if revenue is not growing?', 'With no new revenue the burn multiple is infinite: all burn, no growth to show for it.']
    ],
    sources: [SACKS],
    related: ['alive', 'unit', 'runway', 'hire'],
    reading: [['What is a good burn multiple? The new MRR your burn has to buy', '/guides/good-burn-multiple']]
  },

  breakeven: {
    kw: 'startup break-even calculator',
    title: 'Startup Break-Even Calculator: Customers Needed to Profit',
    h1: 'Break-even calculator for startups',
    desc: 'Free break-even calculator for startups: how many customers you need to cover monthly spending, and when your growth rate gets you there.',
    lead: 'Break-even is the point where monthly revenue covers monthly spending. Monthwick turns it into the number of paying customers you need at your current price, how many more that is than today, and roughly when your growth rate gets you there.',
    formula: [
      ['Customers to break even', 'monthly spending ÷ revenue per customer, rounded up'],
      ['Time to break even', 'log(spending ÷ revenue) ÷ log(1 + monthly growth), in months'],
      ['With a 20% price rise', 'monthly spending ÷ (revenue per customer × 1.2)']
    ],
    example: {
      setup: '200 customers at $100 a month and $70,000 of monthly spending.',
      lines: ['You need 700 customers to cover $70,000 a month: 500 more than today.', 'A 20% price rise lowers the target to 584 customers.'],
      takeaway: 'If the gap feels too wide, the price rise test is often the fastest lever.'
    },
    read: [
      ['Past break-even', 'You are profitable at the margin; runway is no longer the constraint.'],
      ['Within a year at current growth', 'You are likely default alive if the cash lasts that long. Check it.'],
      ['Never at current growth', 'Growth, price or spending has to change.']
    ],
    faq: [
      ['How many customers do I need to break even?', 'Divide your monthly spending by the average monthly revenue per customer and round up.'],
      ['Does this work for a shop or agency?', 'Yes. Any business with monthly spending and paying customers can use it; treat "customer" as an order or client if that fits better.']
    ],
    sources: [],
    related: ['pricing', 'alive', 'unit', 'goal'],
    reading: [['How many customers do you need to break even? Tables by spending, price and growth', '/guides/break-even-customers']]
  },

  pricing: {
    kw: 'price increase calculator',
    title: 'Price Increase Calculator: Will a Price Rise Pay Off?',
    h1: 'Price rise test',
    desc: 'Free price increase calculator: compare revenue at +10%, +25% and +50% prices after losing some customers, and find the rise that earns the most.',
    lead: 'Raising prices usually loses a few customers but can still raise revenue. The price rise test compares today with a 10%, 25% and 50% rise, using your own estimate of how many customers each rise would cost, and highlights the scenario with the most monthly revenue.',
    formula: [
      ['New price', 'revenue per customer × (1 + rise)'],
      ['Customers kept', 'customers today × (1 − share lost), rounded'],
      ['New monthly revenue', 'new price × customers kept']
    ],
    example: {
      setup: '200 customers at $100 a month ($20,000 of monthly revenue).',
      lines: ['+10%, losing 3% of customers: 194 customers at $110 = $21,340 a month.', '+25%, losing 8%: 184 customers at $125 = $23,000 a month.', '+50%, losing 20%: 160 customers at $150 = $24,000 a month, $4,000 more than today.'],
      takeaway: 'Even losing one customer in five, the largest rise wins here. Test it on new sign-ups first.'
    },
    read: [
      ['The highlighted row', 'The scenario with the highest monthly revenue under your loss estimates.'],
      ['"Hold price"', 'With the losses you entered, no rise beats today.']
    ],
    faq: [
      ['How many customers will I lose if I raise prices?', 'Nobody can know in advance; the tool uses your estimate. Many companies test a new price on new sign-ups first and keep existing customers on their old price.'],
      ['How does a price rise affect runway?', 'Extra revenue lowers net burn. Change your revenue in Monthwick and runway, default alive and break-even update together.']
    ],
    sources: [],
    related: ['breakeven', 'unit', 'runway', 'alive']
  },

  hire: {
    kw: 'cost of hiring calculator',
    title: 'Cost of a Hire Calculator: Salary vs Months of Runway',
    h1: 'Cost of a hire calculator',
    desc: 'Free cost of hiring calculator for startups. See the fully loaded monthly cost of a new hire and how many months of runway it costs you.',
    lead: 'A new hire costs more than their salary: taxes and benefits come on top. The cost of a hire calculator shows the fully loaded monthly cost of one or more hires and how many months of runway they cost, so you can weigh the hire against the revenue it has to unlock.',
    formula: [
      ['Monthly cost', 'yearly salary × (1 + taxes and benefits) ÷ 12 × number of hires'],
      ['Runway after', 'cash ÷ (net burn + monthly cost)'],
      ['Runway lost', 'runway today − runway after']
    ],
    example: {
      setup: 'A $90,000 salary with 25% for taxes and benefits, at a company with $600,000 in the bank and $50,000 of net burn.',
      lines: ['Fully loaded cost is $9,375 a month.', 'Runway drops from 12 months to about 10.1 months: a little under 2 months per hire.', 'At $100 per customer, the hire needs to bring in about 94 more customers to pay for itself.'],
      takeaway: 'If you cannot name the revenue or bottleneck a hire unlocks, the runway cost is the clearer answer.'
    },
    read: [
      ['Taxes and benefits', 'The 25% default is a starting point. Change it for your country and benefits package.']
    ],
    faq: [
      ['How much does it really cost to hire an employee?', 'Salary plus employer taxes, benefits and equipment. Monthwick uses salary plus a percentage you set (25% by default) and converts it to a monthly figure.'],
      ['How does hiring affect runway?', 'It increases net burn, so runway shrinks. The tool shows the exact number of months lost.']
    ],
    sources: [],
    related: ['runway', 'alive', 'raiseamt', 'burnmult'],
    reading: [['How much runway does a hire cost? Tables by salary and burn', '/guides/runway-cost-of-a-hire']]
  },

  raiseamt: {
    kw: 'how much to raise calculator',
    title: 'How Much to Raise Calculator for Seed and Pre-Seed',
    h1: 'How much should you raise?',
    desc: 'Free calculator for how much money to raise. Work out the round size that reaches your runway target with planned new spending, growth and a buffer.',
    lead: 'The right round size is the cash you need to reach your next milestones with a safety margin, minus what you already have. Monthwick adds up your net burn month by month over a runway target (24 months by default), including the extra spending the round pays for and your revenue growth, then adds a buffer.',
    formula: [
      ['Net burn over the target', 'sum over each month of (spending + new spending − revenue), with revenue growing monthly, ignoring profitable months'],
      ['Recommended raise', 'total net burn × (1 + buffer) − cash in bank']
    ],
    example: {
      setup: '24-month target, $25,000 a month of extra spending after the round, a 20% buffer, $600,000 in the bank, $70,000 of spending and $20,000 of revenue growing 8% a month.',
      lines: ['Net burn over 24 months adds up to about $986,500.', 'With a 20% buffer, minus the $600,000 already in the bank, you need about $584,000: call it $600,000.', 'A $1.5M round would carry the company to profitability in month 21 with the new spending.'],
      takeaway: 'Growth does a lot of the work here. At lower growth the same plan needs a much bigger round.'
    },
    read: [
      ['18 to 24 months', 'The runway most seed rounds aim to buy, enough to reach the milestones the next round is priced on.'],
      ['Your target is short', 'If your planned raise is under 80% of the recommendation, raise more, spend less, or plan a bridge.']
    ],
    faq: [
      ['How much money should a startup raise in a seed round?', 'Enough for 18 to 24 months of runway including the hires the round pays for, plus a buffer. The exact figure depends on your burn and growth, which is what this calculator works out.'],
      ['Why add a buffer?', 'Plans slip and rounds take longer than expected. A 20% buffer is a common default; change it to suit.']
    ],
    sources: [],
    related: ['dilution', 'timeline', 'runway', 'deck'],
    reading: [['How much to raise: round size by spending, runway and growth', '/guides/how-much-to-raise'], ['When should you start fundraising? Runway needed by round length', '/guides/when-to-start-fundraising']]
  },

  dilution: {
    kw: 'dilution calculator',
    title: 'Startup Dilution Calculator: Round Planner and Option Pool',
    h1: 'Round planner and dilution calculator',
    desc: 'Free startup dilution calculator: post-money, investor stake, option pool top-up and founder ownership after a priced round. No sign-up.',
    lead: 'Every priced round dilutes existing shareholders. The round planner shows the post-money valuation, the new investors\' stake, how much the option pool has to be topped up to reach your target, and what founders own afterwards, with before-and-after ownership bars.',
    formula: [
      ['Post-money', 'pre-money valuation + amount raised'],
      ['Investor stake', 'amount raised ÷ post-money'],
      ['Pool top-up (pre-money pool)', '(target pool − existing pool × (1 − investor stake)) ÷ (1 − existing pool)'],
      ['Founders after', 'founder stake × (1 − investor stake − pool top-up)']
    ],
    example: {
      setup: 'Raising $1.5M at an $8M pre-money valuation. Founders own 85%, the option pool is 5%, and investors want a 10% pool after the round.',
      lines: ['Post-money is $9.5M and new investors own about 15.8%.', 'The pool must be topped up by about 6.1 points before the money comes in.', 'Founders go from 85% to about 66.4% combined.'],
      takeaway: 'The pool top-up costs founders more than many expect. Negotiate its size with a hiring plan.'
    },
    read: [
      ['Pre-money pool', 'The common term where the pool top-up happens before the new money, so only existing holders are diluted by it. That is what the planner assumes.']
    ],
    faq: [
      ['How do I calculate dilution from a funding round?', 'Investor stake is the amount raised divided by the post-money valuation. Each existing holder keeps their share of the rest, minus any option pool top-up.'],
      ['What is an option pool shuffle?', 'When investors require the option pool to be enlarged before their money comes in, the increase dilutes only the existing shareholders. The planner shows how large that top-up is.'],
      ['Is this a cap table tool?', 'It is a planning calculator for one round. For legal records, use a cap table platform and have a lawyer check real documents.']
    ],
    sources: [],
    related: ['safe', 'raiseamt', 'deck', 'passport'],
    reading: [['The option pool shuffle: what a pool top-up costs founders', '/guides/option-pool-shuffle'], ['SAFE dilution table: ownership by amount and cap', '/guides/safe-dilution']]
  },

  safe: {
    kw: 'post-money SAFE calculator',
    title: 'Post-Money SAFE Calculator: Conversion and Ownership',
    h1: 'Post-money SAFE converter',
    desc: 'Free post-money SAFE calculator: what a SAFE with a valuation cap and discount converts into at your next priced round, and which one sets the price.',
    lead: 'A SAFE (simple agreement for future equity) converts into shares at the next priced round. With the standard Y Combinator post-money SAFE, the investor converts at the lower of the valuation cap and the round price after any discount. Monthwick shows which one applies and roughly how much of the company the SAFE holder ends up with.',
    formula: [
      ['Discounted valuation', 'next round pre-money × (1 − discount)'],
      ['Conversion valuation', 'the lower of the post-money cap and the discounted valuation'],
      ['SAFE ownership (approx.)', 'SAFE amount ÷ conversion valuation']
    ],
    example: {
      setup: 'A $500,000 SAFE with a $10M post-money cap and a 20% discount.',
      lines: ['If the next round is at $16M pre-money, the discounted valuation is $12.8M. The $10M cap is lower, so the cap sets the price and the SAFE holder owns about 5%.', 'If the next round is at $8M pre-money, the discounted valuation is $6.4M, which is lower than the cap, so the discount applies and the SAFE holder owns about 7.8%.'],
      takeaway: 'A strong next round makes the cap bite; a weak one makes the discount bite. Model both before you sign.'
    },
    read: [
      ['Set by the cap', 'Your next round priced above the cap after the discount, so the investor is rewarded for coming in early.'],
      ['Set by the discount', 'The round priced low enough that the discount gives the better price.'],
      ['An approximation', 'Exact conversion depends on the full capitalization and every SAFE outstanding. Read YC\'s user guide and have a lawyer check real documents.']
    ],
    faq: [
      ['How does a post-money SAFE convert?', 'At the next priced round, the SAFE converts at the lower of the valuation cap price and the discounted round price. With a post-money cap, the holder\'s stake at the cap is roughly the amount invested divided by the cap, before the new round dilutes everyone.'],
      ['What is the difference between a valuation cap and a discount?', 'The cap is a maximum valuation for conversion; the discount is a percentage off the next round\'s price. The investor gets whichever gives the lower price.'],
      ['How do multiple post-money SAFEs dilute founders?', 'Each post-money SAFE converts to roughly its amount divided by its own post-money cap (or the discounted price, if lower), and the stakes add up. A $250k SAFE at a $5M cap and a $500k SAFE at a $10M cap are about 5% each, 10% together, mostly from the founders. Run each SAFE through the converter and add the results.'],
      ['Does Monthwick replace a lawyer?', 'No. It is a planning tool to understand the numbers before a conversation, not legal advice.']
    ],
    sources: [YC],
    related: ['dilution', 'raiseamt', 'timeline', 'passport'],
    reading: [['SAFE dilution table: ownership by amount and cap', '/guides/safe-dilution']]
  },

  timeline: {
    kw: 'when to start fundraising',
    title: 'When to Start Fundraising: Find Your Start-Raising Date',
    h1: 'When to start raising',
    desc: 'Free fundraising timeline calculator. Work back from your zero-cash date, the 142-day median seed round and a cash cushion to the date your raise has to start.',
    lead: 'Start raising early enough that the round closes with months of cash to spare. Monthwick works back from the date your bank hits zero (on flat revenue), subtracts how long a round takes (142 days by default, Carta\'s median seed round as cited by Seedforge) and a cushion (3 months by default), and gives you the start date and a phase-by-phase plan.',
    formula: [
      ['Zero-cash date', 'today + cash ÷ net burn, in months'],
      ['Start raising by', 'zero-cash date − days a round takes − cushion'],
      ['Phases', 'prepare 15%, outreach 15%, first meetings 25%, partner meetings and term sheet 30%, diligence and close 15% of the round length']
    ],
    example: {
      setup: '12 months of runway on flat revenue, the default 142-day round and a 3-month cushion.',
      lines: ['142 days plus 3 months is about 233 days, or 7.7 months.', 'So the raise has to start about 4.3 months from today, not when the bank is nearly empty.'],
      takeaway: 'Founders often feel they have a year. In practice the deadline to start is in a few months.'
    },
    read: [
      ['Days to go', 'How long until the latest safe start date.'],
      ['Start now', 'You are already past the safe start date. Start this week and look at cutting spending.'],
      ['No deadline', 'You are not burning cash, so you can raise when the terms suit you.']
    ],
    faq: [
      ['When should a startup start fundraising?', 'Work back from your zero-cash date: subtract how long a round takes and a few months of cushion. With 12 months of runway and a 142-day round, that is about 4 months from now.'],
      ['How long does a seed round take?', 'Seedforge cites Carta\'s median of 142 days for a seed round. Change the figure in the tool if your market moves faster or slower.'],
      ['Why keep a cushion?', 'So you never negotiate a term sheet with an empty bank. Three months is the default.']
    ],
    sources: [SEEDFORGE],
    related: ['runway', 'raiseamt', 'update', 'deck'],
    reading: [['When should you start fundraising? Runway needed by round length', '/guides/when-to-start-fundraising']]
  },

  update: {
    kw: 'investor update template',
    title: 'Investor Update Template: Monthly Update From Your Numbers',
    h1: 'Investor update writer',
    desc: 'Free monthly investor update template that fills itself in from your revenue, growth, customers, burn and runway. Add wins, challenges and asks, then copy.',
    lead: 'A monthly investor update keeps investors and future investors informed, so a raise starts warm instead of from zero. Monthwick drafts the email from your live numbers (revenue, growth, customers, churn, burn, cash, runway and the default alive verdict) and you add the month\'s wins, challenges and asks.',
    steps: [
      ['In short', 'One line: monthly revenue and growth, paying customers, runway.'],
      ['Numbers', 'Revenue and growth, customers and churn, net burn, cash, and whether you are default alive.'],
      ['Wins', 'What went well this month, one per line.'],
      ['Challenges', 'Be honest; investors can only help with problems they know about.'],
      ['Asks', 'Specific introductions or help. The section investors act on most.'],
      ['Snapshot link', 'A link to your Startup Passport with the numbers you choose to share.']
    ],
    faq: [
      ['What should a monthly investor update include?', 'Key numbers with month-on-month change, wins, challenges and specific asks. Short and consistent beats long and occasional.'],
      ['Should I send updates to investors who have not invested?', 'Many founders do. When you start raising, people who have read six months of updates already know your trajectory.'],
      ['Does Monthwick send the email?', 'No. It drafts the text for you to copy into your own email. Nothing is sent or stored on a server.']
    ],
    sources: [SEEDFORGE],
    related: ['passport', 'timeline', 'deck', 'weekly']
  },

  deck: {
    kw: 'pitch deck outline',
    title: 'Pitch Deck Outline: 12 Slides With Your Numbers Filled In',
    h1: 'Pitch deck outline',
    desc: 'Free pitch deck outline: twelve slides from problem to the ask, with your traction, unit economics and round already written in. Copy into any deck tool.',
    lead: 'A seed pitch deck usually follows the same twelve slides. Monthwick writes the outline for you from your profile, including traction, unit economics, go-to-market channel and the ask, so you start from a draft instead of a blank page.',
    steps: [
      ['1. Title', 'Name and one-liner.'], ['2. Problem', 'Who has the pain, with one real customer story.'], ['3. Solution', 'What changes for them.'], ['4. Why now', 'The shift that makes it possible today.'],
      ['5. Product', 'Three screenshots, each captioned with an outcome.'], ['6. Traction', 'Monthly revenue, growth, customers and churn.'], ['7. Business model', 'Revenue per customer, LTV:CAC and payback.'], ['8. Market', 'Bottom-up: reachable customers × yearly revenue each.'],
      ['9. Competition', 'A 2×2 on the two things customers care about most.'], ['10. Go-to-market', 'The channel that fits your price point.'], ['11. Team', 'Why this team wins.'], ['12. The ask', 'Amount, pre-money valuation and how long it lasts.']
    ],
    faq: [
      ['How many slides should a pitch deck have?', 'Around 10 to 12 for a first meeting. The outline uses twelve; merge slides if you have less to say.'],
      ['Can I export to PowerPoint or Google Slides?', 'Copy the outline text into any deck tool. Monthwick does not create slide files.']
    ],
    sources: [],
    related: ['passport', 'oneliner', 'raiseamt', 'update']
  },

  passport: {
    kw: 'startup one pager',
    title: 'Startup Passport: Free Shareable Startup One-Pager',
    h1: 'Startup Passport: a one-page startup profile',
    desc: 'Make a free startup one-pager in a minute: one link with the metrics you choose, a preview card for X, LinkedIn and WhatsApp, and a website badge. No sign-up.',
    lead: 'The Startup Passport is a one-page startup profile you can share in one link. You choose which numbers to show (revenue, growth, customers, runway, default alive, the raise), and the page comes with a preview card image for social posts and an HTML badge for your website. Investors see the same page whether you send it by email, DM or WhatsApp.',
    steps: [
      ['Choose what to show', 'Switch each number on or off. Hidden numbers never leave your browser.'],
      ['Publish', 'Get a short link at monthwick.cv/p/your-startup with a 1200×630 preview card.'],
      ['Share', 'Post on X or LinkedIn, send on WhatsApp, or add the link to your investor updates.'],
      ['Update', 'Change your numbers and republish; the same link shows the new figures.']
    ],
    faq: [
      ['What is a startup one-pager?', 'A single page summarising what a company does and its key numbers, sent to investors before or instead of a full deck.'],
      ['Who can see my passport?', 'Anyone with the link. Passport pages are not listed in search engines, and only the numbers you switch on are published.'],
      ['Are passport numbers verified?', 'No. They are entered by the founder, and the page says so.']
    ],
    sources: [],
    related: ['update', 'deck', 'dilution', 'oneliner']
  },

  channel: {
    kw: 'customer acquisition channel finder',
    title: 'Channel Finder: Acquisition Channels That Fit Your Price',
    h1: 'Channel finder: acquisition channels that fit your price',
    desc: 'Match acquisition channels to your yearly revenue per customer, using Christoph Janz\'s flies, mice, rabbits, deer and elephants. Free, B2B and consumer.',
    lead: 'The channels that work depend on what each customer is worth. Christoph Janz grouped businesses by yearly revenue per customer, from "flies" ($10) to "elephants" ($100,000). Monthwick places you in the nearest group from your revenue and customer count and lists the channels that fit, best first.',
    formula: [
      ['Yearly value per customer', 'monthly revenue ÷ customers × 12'],
      ['Size group', 'the nearest of flies ($10), mice ($100), rabbits ($1,000), deer ($10,000) and elephants ($100,000) on a log scale']
    ],
    example: {
      setup: '$20,000 of monthly revenue from 200 customers.',
      lines: ['Each customer is worth about $1,200 a year, closest to "rabbits".', 'At that size, reaching $100M a year needs roughly 100,000 customers, so content and SEO, founder-led social and integrations fit better than a sales team.'],
      takeaway: 'The cheapest channel is the one that matches what a customer is worth.'
    },
    read: [
      ['Flies and mice', 'Virality, app stores, SEO and free tools, communities.'],
      ['Rabbits', 'Content and SEO, LinkedIn, integrations, low-touch sales.'],
      ['Deer and elephants', 'Founder-led outbound, partners, events, account-based sales.']
    ],
    faq: [
      ['How do I choose a customer acquisition channel?', 'Start from what a customer pays you per year. High-value customers justify personal sales; low-value customers need channels with near-zero cost per customer.']
    ],
    sources: [JANZ],
    related: ['plan30', 'goal', 'funnel', 'coldemail']
  },

  plan30: {
    kw: '30 day marketing plan for startups',
    title: '30-Day Distribution Plan for Startups (Free Checklist)',
    h1: '30-day distribution sprint',
    desc: 'Free 30-day go-to-market plan for one channel (outbound, social, SEO, communities, partners or launches): four weeks of tasks for your customer.',
    lead: 'One channel, worked properly for 30 days, teaches you more than five channels tried at once. Pick a channel and Monthwick writes four weeks of concrete tasks, using your ideal customer and their current alternative, as a checklist that saves in your browser.',
    steps: [
      ['Channels', 'Founder-led outbound, founder-led social, content and SEO, communities, partnerships, launch platforms.'],
      ['Week 1', 'Set up: lists, profile, first pieces.'], ['Week 2', 'Volume and follow-up.'], ['Week 3', 'Double down on what replies.'], ['Week 4', 'Measure, cut, plan the next month.']
    ],
    faq: [
      ['How do I get my first 100 customers?', 'Pick the channel that fits your price point (the channel finder helps), commit to it for 30 days and measure replies and calls, not likes.']
    ],
    sources: [],
    related: ['channel', 'coldemail', 'crm', 'launch']
  },

  goal: {
    kw: 'revenue goal calculator',
    title: 'Revenue Goal Calculator: MRR Target to Weekly Outreach',
    h1: 'Revenue goal planner',
    desc: 'Free MRR goal calculator. Work back from a monthly revenue target to the customers, calls and messages you need each week, including customers lost to churn.',
    lead: 'A revenue target is easier to hit when it becomes a weekly number. The revenue goal planner works back from your target monthly revenue and deadline to the customers you need, the ones you will lose to churn on the way, and the calls and messages per week your reply and close rates require.',
    formula: [
      ['Customers needed', 'target revenue ÷ revenue per customer'],
      ['Lost to churn', 'average customers × monthly churn × months'],
      ['New customers a month', '(customers needed − customers today + lost) ÷ months'],
      ['Calls and messages', 'new customers ÷ close rate, then ÷ reply rate']
    ],
    example: {
      setup: 'Doubling from $20,000 to $40,000 a month in 6 months, at $100 per customer, 3% churn, 8% of messages getting a call and 20% of calls closing.',
      lines: ['You need 400 customers and will lose about 54 to churn on the way, so about 43 new customers a month (10 a week).', 'That takes about 212 calls and 2,646 messages a month: roughly 122 messages every workday.', 'Hitting it in 6 months needs about 12.2% monthly growth.'],
      takeaway: 'If the daily outreach number looks impossible, the goal or the channel has to change, not just the effort.'
    },
    read: [],
    faq: [
      ['How do I set a realistic MRR goal?', 'Work back to weekly activity. If the messages and calls needed are far beyond what you can do, extend the deadline, raise price or pick a channel with better conversion.']
    ],
    sources: [],
    related: ['funnel', 'crm', 'coldemail', 'channel']
  },

  funnel: {
    kw: 'conversion funnel calculator',
    title: 'Conversion Funnel Calculator: Visitors to Paying Customers',
    h1: 'Funnel maths: visitors to paying customers',
    desc: 'Free funnel calculator. See how visitors become sign-ups, active users and paying customers, the revenue each step adds, and the traffic your goal needs.',
    lead: 'Every step of a funnel multiplies the next. Funnel maths takes monthly visitors and three conversion rates (sign-up, activation and payment) and shows how many paying customers and how much new monthly revenue they produce, plus the traffic your revenue goal needs.',
    formula: [
      ['Sign-ups', 'visitors × sign-up rate'], ['Active users', 'sign-ups × activation rate'], ['Paying customers', 'active users × paid rate'], ['New monthly revenue', 'paying customers × revenue per customer']
    ],
    example: {
      setup: '8,000 visitors a month, 4% sign up, 40% of sign-ups get value, 25% of active users pay, at $100 a month each.',
      lines: ['8,000 visitors → 320 sign-ups → 128 active users → 32 paying customers.', 'That adds $3,200 of monthly revenue; overall 0.4% of visitors become customers.', 'Doubling activation to 80% doubles new customers to 64 without any more traffic.'],
      takeaway: 'Fixing the weakest step usually costs less than buying more traffic.'
    },
    read: [],
    faq: [
      ['What is a good website conversion rate?', 'It varies widely by product and price. Track your own rates month to month and improve the weakest step first.']
    ],
    sources: [],
    related: ['goal', 'unit', 'channel', 'launch']
  },

  coldemail: {
    kw: 'cold email template for startups',
    title: 'Cold Email Template Generator for Founders (Free)',
    h1: 'Cold outreach writer',
    desc: 'Free cold email generator for founders: a short email, a LinkedIn note under 300 characters and a follow-up, written from your customer and problem.',
    lead: 'Good cold outreach is short, specific and asks for one thing. The cold outreach writer builds three messages from your positioning: a cold email under 100 words, a LinkedIn note that fits the 300-character limit, and a polite follow-up for four days later.',
    steps: [
      ['Cold email', 'Subject with their company, the problem in their words, what you help with, one ask for 15 minutes.'],
      ['LinkedIn note', 'A question about how they handle the problem, with the character count shown.'],
      ['Follow-up', 'One bump four days later that makes saying no easy.']
    ],
    faq: [
      ['How long should a cold email be?', 'Under 100 words, one ask, no attachments.'],
      ['How many follow-ups should I send?', 'One polite follow-up is usually enough; make it easy for them to say no.']
    ],
    sources: [],
    related: ['crm', 'oneliner', 'plan30', 'goal']
  },

  crm: {
    kw: 'free simple CRM for founders',
    title: 'Pocket CRM: Free Simple Sales Pipeline, No Sign-Up',
    h1: 'Pocket CRM: a free pipeline in your browser',
    desc: 'A free, simple CRM for founders: a five-column sales pipeline with weighted pipeline value. No account; your deals stay in your browser.',
    lead: 'Many early founders run sales from memory. Pocket CRM is a five-column pipeline (lead, talking, trial, won, lost) that takes ten seconds per deal, shows your open and weighted pipeline value, and keeps everything in your own browser with no account.',
    formula: [
      ['Weighted pipeline', 'sum of each open deal\'s monthly value × stage weight (lead 10%, talking 25%, trial 50%)']
    ],
    faq: [
      ['Is Pocket CRM really free?', 'Yes, with no account. Deals are saved in your browser on this device only, so they are private but not synced.'],
      ['When should I move to a full CRM?', 'When more than one person sells, or you need email sync and reporting. Pocket CRM is for the first deals.']
    ],
    sources: [],
    related: ['coldemail', 'goal', 'funnel', 'plan30']
  },

  oneliner: {
    kw: 'startup one-liner generator',
    title: 'Startup One-Liner and Positioning Statement Generator',
    h1: 'Positioning and headlines',
    desc: 'Free startup one-liner and positioning statement generator: a positioning statement, five headlines, a short bio and a 30-second pitch.',
    lead: 'Clear positioning says who it is for, what problem it solves, what it replaces and why it is different. The positioning tool turns your answers into a positioning statement, five headline options, a one-liner, a bio that fits 160 characters and a 30-second pitch.',
    steps: [
      ['Positioning statement', 'For [customer] who [problem], [name] is a [category] that helps them [benefit]. Unlike [alternative], [name] [difference].'],
      ['Headlines', 'Five variations to test on your site and posts.'],
      ['One-liner and bio', 'The short versions for profiles and directories.'],
      ['30-second pitch', 'Customer, problem, alternative, solution and traction in a few sentences.']
    ],
    faq: [
      ['How do I write a startup one-liner?', 'Name the customer and the outcome: "[Name] helps [customer] [benefit]." Cut every word that does not change the meaning.']
    ],
    sources: [],
    related: ['deck', 'coldemail', 'launch', 'passport']
  },

  launch: {
    kw: 'product hunt launch checklist',
    title: 'Product Hunt Launch Checklist: 3 Weeks Out to 3 Days After',
    h1: 'Launch day kit',
    desc: 'Free launch checklist for Product Hunt, Hacker News, X and LinkedIn: what to do three weeks out, one week out, on launch day and in the three days after.',
    lead: 'A launch is mostly preparation. The launch day kit is a checklist from three weeks before to three days after, covering Product Hunt, Show HN, X and LinkedIn, that saves your progress in the browser.',
    steps: [
      ['Three weeks out', 'Pick a Tuesday to Thursday date, write your one-liner, record a 60-second demo, make five screenshots.'],
      ['One week out', 'Line up 30+ people who will genuinely try it; draft the Product Hunt description, first comment and Show HN post.'],
      ['Launch day', 'Go live at 12:01 am Pacific on Product Hunt, post everywhere, reply to every comment within the hour.'],
      ['Three days after', 'Email every sign-up, share real numbers, submit to directories, book calls with active users.']
    ],
    faq: [
      ['What time should I launch on Product Hunt?', 'The Product Hunt day starts at 12:01 am Pacific time, so launching then gives you the full day.'],
      ['Can I ask for upvotes?', 'Follow each platform\'s rules. Asking for upvotes outright can get a launch penalised; ask people to try it and leave honest feedback.']
    ],
    sources: [],
    related: ['oneliner', 'plan30', 'funnel', 'passport']
  },

  pulse: {
    kw: 'founder burnout test',
    title: 'Founder Burnout Check: Free 2-Minute Weekly Pulse',
    h1: 'Founder pulse: a weekly burnout check',
    desc: 'A free, private two-minute weekly check-in for founders on energy, sleep, stress, support and clarity, with one practical step for the week.',
    lead: 'Founder pulse is a two-minute weekly check-in on five things that predict how you will hold up: energy, sleep, stress, support around you and clarity on priorities. It gives a score out of 100, suggests one practical step for your lowest area and keeps a private history in your browser.',
    steps: [
      ['Rate five areas', 'Energy, sleep, stress, support and clarity, from 1 to 5.'],
      ['Get one step', 'A specific action for the weakest area this week.'],
      ['Track the trend', 'Save weekly and watch the last eight weeks.']
    ],
    faq: [
      ['Is this a medical burnout test?', 'No. It is a self-check to notice trends early. If you are struggling, talk to someone you trust or a professional.'],
      ['Who can see my answers?', 'Nobody. Check-ins are stored only in your browser.']
    ],
    sources: [LONELY],
    related: ['weekly', 'alive', 'timeline', 'runway']
  },

  weekly: {
    kw: 'CEO weekly review template',
    title: 'CEO Weekly Review Template for Startup Founders',
    h1: 'CEO weekly review',
    desc: 'Free CEO weekly review template: one metric, three priorities, one thing to stop, plus the next moves your own numbers suggest. Copy it into your notes.',
    lead: 'A weekly review keeps a founder working on the few things that matter. Monthwick\'s template asks for one metric, three priorities and one thing to stop, adds your revenue, growth and default alive verdict, and appends the next moves your numbers point to.',
    steps: [
      ['The metric', 'The one number that matters most this week.'],
      ['Three priorities', 'No more than three.'],
      ['Stop doing', 'One thing to drop.'],
      ['What the numbers say', 'Next moves ranked from your runway, raise timing, burn multiple, churn and pipeline.']
    ],
    faq: [
      ['What should a CEO review every week?', 'The one metric that matters, progress on a few priorities, what to stop, and whether the company\'s cash position has changed the plan.']
    ],
    sources: [],
    related: ['pulse', 'update', 'goal', 'alive']
  }
};

export const guide = id => GUIDES[id] || null;
