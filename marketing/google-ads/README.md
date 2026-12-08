# Google Ads: import files

`plan.js` is the source of truth for Google Search ads. `npm run ads:export` rewrites the four CSV files here, and
`test/ads.test.js` fails if they are stale, if any headline is over 30 characters, any description over 90, any
path over 15, if a final URL is not a real page, or if a keyword is bought twice.

**Nothing spends until you switch it on.** Every campaign, ad group, keyword and ad is created Paused.

## Import (Google Ads Editor)

1. Download the account in Google Ads Editor.
2. Account → Import → From file, in this order: `campaigns.csv`, `ad-groups.csv`, `keywords.csv`, `ads.csv`.
3. Check the preview: 2 campaigns, 8 ad groups, Search network only (no Display, no Search Partners), English,
   the 7 locations in `plan.js`. Fix anything Editor flags, then Post.
4. In the web interface, set location targeting to "Presence: people in or regularly in" your locations.
5. Switch on **MW Brand** first ($3 a day). Switch on **MW Tools - High Intent** ($20 a day, max CPC $1.50) when you
   are ready for the 7-day test in `../ads.md`.

## Measuring without a tracking tag

The site promises no ad tracking, so there is no Google tag. Every final URL carries `?ref=g-…`. The admin
(Overview → "Where visitors come from") counts arrivals, tool opens and published passports for each ref, e.g.
`ad:g-runway`. Compare those with spend in Google Ads:

- cost per tool open = spend ÷ tool opens for that `ad:g-…` row
- keep an ad group only if it is under $0.60 per tool open after 7 days (stop rule in `../ads.md`)
- pause anything that has spent $25 with no tool opens

## Before you add more

- Add negatives from the Search terms report every week (start of every week, 10 minutes).
- Do not bid on competitor brand names yet (see `docs/SEO-GROWTH-ENGINE.md` §7).
- Run `npm test` after editing `plan.js`, then `npm run ads:export`.
