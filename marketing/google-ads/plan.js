// Google Ads plan as data. `npm run ads:export` turns it into Google Ads Editor CSV files in this folder;
// test/ads.test.js checks every limit (30-character headlines, 90-character descriptions, 15-character paths),
// that each final URL is a real page with a ref tag, and that no keyword is bought twice.
// Everything is created PAUSED. Nothing spends until a person switches a campaign on in Google Ads.
// Copy rules: a calculator, not a financial product. No promises of funding, returns or rankings.

export const SITE = 'https://www.monthwick.cv';
export const LOCATIONS = ['India', 'United States', 'United Kingdom', 'Canada', 'Singapore', 'United Arab Emirates', 'Australia'];

/** Campaign-level negatives: searches that look like ours but are not founders (jobs, aviation, fashion, loans). */
export const NEGATIVES = ['jobs', 'job', 'salary', 'career', 'course', 'internship', 'aircraft', 'airport', 'airplane', 'runway show',
  'fashion', 'model agency', 'treadmill', 'loan', 'personal loan', 'mortgage', 'pdf', 'excel download', 'free download',
  'safe deposit', 'safe box', 'gun safe'];

export const CAMPAIGNS = [
  {
    name: 'MW Brand', budget: 3, bidding: 'Manual CPC', maxCpc: 0.5,
    why: 'Cheap insurance: own the first result for our name and its common misspelling.',
    groups: [{
      name: 'Brand', ref: 'g-brand', path: '/', paths: ['founder-tools'],
      keywords: [['monthwick', 'Exact'], ['monthwick', 'Phrase'], ['monthwick.cv', 'Exact'], ['monthwick cv', 'Exact'], ['monkwick', 'Exact']],
      headlines: ['Monthwick Official Site', 'Free Founder Workbench', '24 Founder Tools, All Free', 'Runway, Raise and Growth', 'No Sign-Up Needed', 'Know Your Zero-Cash Date'],
      descriptions: ['Runway, default alive, fundraising and growth tools on one set of numbers. No account.', 'Enter your numbers once and all 24 tools use them. Numbers stay in your browser.'],
    }],
  },
  {
    name: 'MW Tools - High Intent', budget: 20, bidding: 'Maximize clicks', maxCpc: 1.5,
    why: 'Searches from founders who want a specific calculator now. Kept only if under $0.60 per tool open.',
    groups: [
      {
        name: 'Runway', ref: 'g-runway', path: '/tools/runway', paths: ['runway', 'calculator'],
        keywords: [['startup runway calculator', 'Phrase'], ['runway calculator', 'Phrase'], ['cash runway calculator', 'Phrase'], ['burn rate calculator', 'Phrase'], ['how to calculate runway', 'Phrase'], ['startup burn rate', 'Phrase']],
        headlines: ['Startup Runway Calculator', 'Free. No Sign-Up Needed.', 'Know Your Zero-Cash Date', 'Four Numbers. Ten Seconds.', 'How Many Months Are Left?', '24 Founder Tools, All Free'],
        descriptions: ['Type cash, spend, revenue and growth. See the date your cash runs out. Free, no account.', 'Runway on flat revenue and at your growth rate, plus what to do next. Nothing to install.'],
      },
      {
        name: 'Runway India', ref: 'g-runway-in', path: '/tools/runway', paths: ['runway', 'india'],
        keywords: [['runway calculator india', 'Phrase'], ['startup runway india', 'Phrase'], ['burn rate calculator india', 'Phrase'], ['startup runway in lakhs', 'Phrase']],
        headlines: ['Runway Calculator in Rupees', 'Runway in Lakh and Crore', 'Free. No Sign-Up Needed.', 'Know Your Zero-Cash Date', 'Supports INR, Lakh and Crore'],
        descriptions: ['Cash, burn and revenue in lakh and crore. See the month your cash runs out. Free.', 'Runway, default alive and raise timing for Indian startups, on one set of numbers.'],
      },
      {
        name: 'Default alive', ref: 'g-alive', path: '/tools/alive', paths: ['default-alive'],
        keywords: [['default alive calculator', 'Phrase'], ['default alive', 'Phrase'], ['default alive or default dead', 'Phrase'], ['startup break even calculator', 'Phrase'], ['when will my startup be profitable', 'Phrase']],
        headlines: ['Default Alive Calculator', 'Alive or Dead? Find Out Now', "Paul Graham's Test, in 10s", 'See the Growth Rate You Need', 'Free. No Sign-Up Needed.'],
        descriptions: ['Will revenue pass spending before the cash runs out? Four numbers, one verdict. Free.', 'See the exact growth rate that flips you to default alive, and your next moves in order.'],
      },
      {
        name: 'When to raise', ref: 'g-timeline', path: '/tools/timeline', paths: ['fundraising', 'timeline'],
        keywords: [['when to start fundraising', 'Phrase'], ['fundraising timeline', 'Phrase'], ['when to raise seed round', 'Phrase'], ['how long does a seed round take', 'Phrase'], ['when to raise money startup', 'Phrase']],
        headlines: ['When to Start Fundraising', 'Find Your Start-Raising Date', 'A Seed Round Takes Months', 'Free. No Sign-Up Needed.', 'Plan Every Phase of a Round'],
        descriptions: ['Work back from your zero-cash date to the day your raise has to begin. Free, no account.', 'See how many days you have left to start raising, with a phase-by-phase plan.'],
      },
      {
        name: 'How much to raise', ref: 'g-raise', path: '/tools/raiseamt', paths: ['how-much', 'to-raise'],
        keywords: [['how much to raise seed round', 'Phrase'], ['how much money to raise', 'Phrase'], ['how much should i raise', 'Phrase'], ['seed round size', 'Phrase']],
        headlines: ['How Much Should You Raise?', 'Round Size From Your Numbers', 'Free. No Sign-Up Needed.', 'Months of Runway per Round', '24 Founder Tools, All Free'],
        descriptions: ['Size your round from your burn, planned new spend and runway target. Free, no account.', 'See how long your target lasts with the new spend, then check dilution in the planner.'],
      },
      {
        name: 'SAFE and dilution', ref: 'g-safe', path: '/tools/safe', paths: ['safe', 'calculator'],
        keywords: [['safe calculator', 'Phrase'], ['post money safe calculator', 'Phrase'], ['safe conversion calculator', 'Phrase'], ['dilution calculator', 'Phrase'], ['cap table calculator', 'Phrase']],
        headlines: ['Post-Money SAFE Calculator', 'What Does Your SAFE Become?', 'Free Dilution Calculator', 'See What Founders Own After', 'No Sign-Up. No Spreadsheet.'],
        descriptions: ['See what a post-money SAFE converts into at the next priced round. Free, no account.', 'Round planner, SAFE converter and option pool top-up on one set of numbers. Free.'],
      },
      {
        name: 'Burn multiple', ref: 'g-burnmult', path: '/tools/burnmult', paths: ['burn-multiple'],
        keywords: [['burn multiple calculator', 'Phrase'], ['burn multiple', 'Phrase'], ['what is a good burn multiple', 'Phrase']],
        headlines: ['Burn Multiple Calculator', 'Net Burn per New Revenue', 'Free. No Sign-Up Needed.', 'See Where You Stand', '24 Founder Tools, All Free'],
        descriptions: ['Net burn divided by net new annual revenue, rated on David Sacks\' bands. Free.', 'Your burn multiple from four numbers, with what moves it. No account, nothing to install.'],
      },
    ],
  },
];
