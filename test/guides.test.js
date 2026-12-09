// The tool guides quote worked examples. These tests recompute every quoted number with the real model,
// so a formula change cannot leave a page saying something the tool no longer does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../web/js/core.js';
import { TOOLS, tool } from '../web/js/tools.js';
import { GUIDES, EXAMPLE } from '../web/js/guides.js';

const P = { ...core.BLANK, ...EXAMPLE, cur: 'USD' };
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} ± ${tol}`);
const has = (id, s) => assert.ok(JSON.stringify(GUIDES[id]).includes(s), `${id} guide should say "${s}"`);
function setup(S = {}) { core.store.P = P; core.store.S = S; return core.metrics(P, S); }

test('every tool has a complete guide, and nothing else does', () => {
  assert.deepEqual(Object.keys(GUIDES).sort(), TOOLS.map(t => t.id).sort());
  const titles = new Set();
  for (const [id, g] of Object.entries(GUIDES)) {
    for (const k of ['kw', 'title', 'h1', 'desc', 'lead']) assert.ok(g[k] && g[k].length > 3, `${id}.${k}`);
    assert.ok(g.title.length <= 58, `${id} title is ${g.title.length} chars; keep it to 58 so the title with " | Monthwick" stays under 70`);
    assert.ok(g.desc.length >= 110 && g.desc.length <= 170, `${id} description is ${g.desc.length} chars`);
    assert.ok(g.formula || g.steps, `${id} explains how it works`);
    assert.ok(g.faq.length >= 1, `${id} has questions`);
    assert.ok(g.related.length >= 3 && g.related.every(r => tool(r) && r !== id), `${id} related tools exist`);
    for (const [, url] of g.sources) assert.match(url, /^https:\/\//);
    assert.ok(!titles.has(g.title), `duplicate title ${g.title}`); titles.add(g.title);
  }
});

test('runway, default alive and burn multiple examples match the model', () => {
  const o = setup();
  assert.equal(o.net, 50000); assert.equal(o.flat, 12);
  assert.equal(o.s.zero, null); assert.equal(o.s.profit, 17); near(o.s.low, 85000, 500, 'lowest cash');
  assert.equal(o.alive, true);
  near(core.needG(P), 6.8, 0.05, 'growth needed');
  const dead = { ...P, growth: 3 }, od = core.metrics(dead, {});
  assert.equal(od.alive, false); near(od.s.zero, 13, 0.1, 'zero month at 3%'); assert.equal(od.s.profit, 43);
  near(core.maxBurn(dead), 51560, 5, 'max affordable burn at 3%');
  near(o.nn * 12, 19200, 0.01, 'new ARR'); near(o.bm, 2.6, 0.01, 'burn multiple'); assert.equal(core.bmBand(o.bm), 'Suspect');
  for (const s of ['12 months', 'month 17', '$85,000', '6.8%', 'month 13', 'month 43', '$51,560', '$19,200', '2.6×']) has(s.includes('×') || s === '$19,200' ? 'burnmult' : ['6.8%', 'month 13', 'month 43', '$51,560'].includes(s) ? 'alive' : 'runway', s);
});

test('unit economics, break-even and pricing examples match the model', () => {
  const o = setup();
  assert.equal(o.arpa, 100); near(o.life, 33.3, 0.05, 'lifetime'); near(o.ltv, 2667, 1, 'LTV'); near(o.ltvcac, 6.7, 0.05, 'LTV:CAC'); assert.equal(o.payback, 5);
  assert.equal(Math.ceil(P.burn / o.arpa), 700); assert.equal(Math.ceil(P.burn / (o.arpa * 1.2)), 584);
  const rows = tool('pricing').calc(P, o);
  assert.deepEqual(rows.map(r => [r.kept, Math.round(r.mrr)]), [[200, 20000], [194, 21340], [184, 23000], [160, 24000]]);
  for (const s of ['$2,667', '6.7×', '5 months']) has('unit', s);
  for (const s of ['700 customers', '584 customers']) has('breakeven', s);
  for (const s of ['$21,340', '$23,000', '$24,000']) has('pricing', s);
});

test('hire, raise, round, SAFE and timeline examples match the model', () => {
  let o = setup();
  const h = tool('hire').calc(P); assert.equal(h.c, 9375); near(h.r1, 10.1, 0.01, 'runway after hire'); assert.equal(Math.ceil(h.c / 100), 94);
  const r = tool('raiseamt').calc(P, o);
  near(r.need, 986500, 100, 'net burn over 24 months'); near(r.rec, 584000, 200, 'recommended raise'); assert.equal(core.roundNice(r.rec), 600000);
  assert.equal(r.cov.alive, true); assert.equal(r.cov.profit, 21);
  const d = tool('dilution').calc(P);
  assert.equal(d.post, 9500000); near(d.inv * 100, 15.8, 0.05, 'investor stake'); near(d.T * 100, 6.1, 0.05, 'pool top-up'); near(d.f * 100, 66.4, 0.05, 'founders after');
  o = setup({ safe: { amt: 500000, cap: 10000000, disc: 20, next: 16000000 } });
  const s = tool('safe').calc(P);
  assert.deepEqual(s.conv(16000000), { v: 10000000, by: 'cap', own: 0.05 });
  const lo = s.conv(8000000); assert.equal(lo.by, 'discount'); assert.equal(lo.v, 6400000); near(lo.own * 100, 7.8, 0.05, 'SAFE at discount');
  o = setup();
  const before = core.RAISE_DAYS_DEFAULT + o.buf * 30.4375; near(before, 233, 0.5, 'days before zero'); near(before / 30.4375, 7.7, 0.05, 'months before zero'); near(o.flat - before / 30.4375, 4.3, 0.05, 'months until start');
  for (const x of ['$9,375', '10.1 months', '94 more customers']) has('hire', x);
  for (const x of ['$986,500', '$584,000', '$600,000', 'month 21']) has('raiseamt', x);
  for (const x of ['$9.5M', '15.8%', '6.1 points', '66.4%']) has('dilution', x);
  for (const x of ['about 5%', '$12.8M', '$6.4M', '7.8%']) has('safe', x);
  for (const x of ['233 days', '7.7 months', '4.3 months', '142']) has('timeline', x);
});

test('growth examples match the model', () => {
  const o = setup();
  const g = tool('goal').calc(P, o);
  assert.equal(g.tc, 400); assert.equal(Math.round(g.lost), 54); assert.equal(Math.round(g.perMo), 42); near(g.perWk, 10, 0.3, 'per week');
  assert.equal(Math.ceil(g.calls), 212); assert.equal(Math.ceil(g.msgs), 2646); assert.equal(Math.ceil(g.perDay), 122); near(g.g, 12.2, 0.05, 'growth needed');
  const f = tool('funnel').calc(P, o);
  assert.deepEqual([f.su, f.ac, f.pa, f.add], [320, 128, 32, 3200]); assert.equal(f.rate, 0.004);
  assert.equal(o.arpa * 12, 1200);
  for (const x of ['400 customers', 'about 54', '212 calls', '2,646 messages', '122 messages', '12.2%']) has('goal', x);
  for (const x of ['320 sign-ups', '128 active', '32 paying', '$3,200', '0.4%']) has('funnel', x);
  has('channel', '$1,200');
});

test('the default alive badge is offered only when the numbers pass, and links by brand name', async () => {
  const { aliveBadge } = await import('../web/js/tools.js');
  let o = setup();
  const out = tool('alive').out(P, o);
  assert.match(out, /Show it on your website/);
  const b = aliveBadge(P, o);
  assert.match(b, /^<a href="https:\/\/www\.monthwick\.cv\/tools\/alive\?ref=badge"/);
  assert.match(b, />Default alive · [A-Z][a-z]{2} \d{4} · Monthwick<\/a>$/);
  assert.doesNotMatch(b, /<script|<img|<iframe/);
  const dead = { ...P, growth: 3 }; core.store.P = dead;
  assert.doesNotMatch(tool('alive').out(dead, core.metrics(dead, {})), /Show it on your website/);
});

test('the runway-cost-of-a-hire article uses the same maths as the hire calculator', async () => {
  const R = await import('../lib/research.ts');
  for (const [cash, burn, mrr, salary] of [[1e6, 45000, 20000, 120000], [6e5, 70000, 20000, 90000], [5e7, 2500000, 500000, 2400000]]) {
    const p = { ...P, cash, burn, mrr }; core.store.P = p; core.store.S = { hire: { salary, oh: R.HIRE.onCost, n: 1 } };
    const x = tool('hire').calc(p), net = burn - mrr;
    near(R.loadedMonthly(salary), x.c, 1e-9, 'loaded cost');
    near(R.monthsLost(cash, net, salary), x.r0 - x.r1, 1e-9, 'months lost');
    near(R.runwayShareLost(net, salary), (x.r0 - x.r1) / x.r0, 1e-9, 'share lost');
  }
  near(R.runwayShareLost(25000, 120000), 1 / 3, 1e-9, 'lean startup headline'); near(R.runwayShareLost(200000, 120000), 0.0588, 1e-4, 'big startup headline');
});

test('the default alive growth article uses the same maths as the default alive check', async () => {
  const R = await import('../lib/research.ts');
  for (const s of R.ALIVE.shares) for (const r of R.ALIVE.runways) {
    const spend = 70000, mrr = s * spend, p = { ...core.BLANK, cash: r * (spend - mrr), burn: spend, mrr };
    near(R.aliveGrowth(s, r), core.needG(p), 1e-9, `coverage ${s}, runway ${r}`);
  }
  near(R.aliveGrowth(0.5, 12), R.aliveGrowth(0.5, 12, 2e6), 1e-6, 'scale does not matter');
  near(R.aliveGrowth(0.5, 12), 3.4, 0.05, 'headline'); near(R.aliveGrowth(0.1, 12), 14.5, 0.05, 'headline');
  near(R.aliveGrowth(20000 / 70000, 12), core.needG(P), 1e-9, 'worked example is the alive tool example'); has('alive', '6.8%');
});

test('the when-to-start-fundraising article uses the same maths as the raise timeline', async () => {
  const R = await import('../lib/research.ts');
  assert.equal(R.RAISE.medianDays, core.RAISE_DAYS_DEFAULT);
  near(R.runwayToStart(R.RAISE.medianDays, R.RAISE.cushion), 7.7, 0.05, 'headline');
  for (const runway of R.RAISE.runways) for (const buf of [3, 6]) {
    const p = { ...P, cash: runway * (P.burn - P.mrr) }, S = { timeline: { days: R.RAISE.medianDays, buf } };
    core.store.P = p; core.store.S = S;
    near(R.daysUntilStart(runway, R.RAISE.medianDays, buf), core.metrics(p, S).days, 1, `runway ${runway}, cushion ${buf}`);
  }
  const src = (await import('node:fs')).readFileSync(new URL('../web/js/tools.js', import.meta.url), 'utf8');
  for (const [n, w] of R.RAISE.phases) assert.ok(src.includes(`['${n}', ${w}`), `timeline tool still has phase ${n} at ${w}`);
  assert.equal(R.RAISE.phases.reduce((a, [, w]) => a + w, 0).toFixed(6), '1.000000');
});

test('llms-full.txt quotes the same guide numbers as the article pages', async () => {
  const R = await import('../lib/research.ts');
  const { guideFacts: F, llmsFullTxt } = await import('../server/render.js');
  for (const b of R.HIRE.usd.burns) for (const s of R.HIRE.usd.salaries) near(F.share(b, s), R.runwayShareLost(b, s), 1e-12, 'hire share');
  for (const c of R.ALIVE.shares) for (const r of R.ALIVE.runways) near(F.alive(c, r), R.aliveGrowth(c, r), 1e-9, 'alive growth');
  for (const r of R.RAISE.runways) for (const c of [3, 6]) assert.equal(F.daysLeft(r, R.RAISE.medianDays, c), R.daysUntilStart(r, R.RAISE.medianDays, c));
  const txt = llmsFullTxt();
  for (const s of ['/guides/runway-cost-of-a-hire', '/guides/growth-needed-to-be-default-alive', '/guides/when-to-start-fundraising', '| 50% of spending |', '7.7 months', '33%']) assert.ok(txt.includes(s), s);
});

test('the India runway guide uses the same maths as the runway tool and the raise timeline', async () => {
  const R = await import('../lib/research.ts');
  for (const cash of R.INDIA.cash) for (const net of R.INDIA.net) {
    const p = { ...core.BLANK, cur: 'INR', cash, burn: net + 1e5, mrr: 1e5 }; core.store.P = p; core.store.S = {};
    near(R.runwayMonths(cash, net), core.metrics(p, {}).flat, 1e-9, `runway ${cash}/${net}`);
  }
  const e = R.INDIA.example, net = e.spend - e.revenue;
  assert.equal(R.runwayMonths(e.cash, net), 10);
  assert.equal(R.inrWords(2e7), '₹2 crore'); assert.equal(R.inrWords(5e6), '₹50 lakh');
  near(R.runwayShareLost(net, e.salary), 0.111, 1e-3, 'hire share in the example');
});

test('the SAFE dilution article uses the SAFE converter maths', async () => {
  const R = await import('../lib/research.ts');
  const t = tool('safe');
  for (const amt of R.SAFE.amounts) for (const cap of R.SAFE.caps) for (const next of [cap * 0.5, cap, cap * 2]) {
    core.store.P = P; core.store.S = { safe: { amt, cap, disc: 20, next } };
    const want = t.calc(P).conv(next), got = R.safeStake(amt, cap, 0.2, next);
    near(got.own, want.own, 1e-12, `own ${amt}/${cap}/${next}`); assert.equal(got.by, want.by, `set by ${amt}/${cap}/${next}`);
  }
  near(R.safeStake(500000, 10000000).own, 0.05, 1e-12, 'headline: $500k at $10M is 5%');
  const total = R.SAFE.stack.reduce((s, [a, c]) => s + R.safeStake(a, c).own, 0);
  near(total, 0.1667, 1e-4, 'stacked SAFEs');
  const tt = R.SAFE.turn;
  assert.equal(R.safeStake(tt.amount, tt.cap, tt.discount, 12.5e6).by, 'cap'); assert.equal(R.safeStake(tt.amount, tt.cap, tt.discount, 12e6).by, 'discount');
});

test('the burn multiple article uses the burn multiple tool maths and bands', async () => {
  const R = await import('../lib/research.ts');
  const M = await import('../lib/model.ts');
  for (const net of R.BURN.burns) for (const added of R.BURN.added) {
    const mrr = 50000, p = { ...core.BLANK, cash: 1e6, burn: net + mrr, mrr, growth: added / mrr * 100 };
    core.store.P = p; core.store.S = {};
    const o = core.metrics(p, {});
    near(R.burnMultiple(net, added), o.bm, 1e-9, `bm ${net}/${added}`);
    assert.equal(M.burnBand(o.bm), core.bmBand(o.bm));
    near(R.burnMultiple(net, R.newMrrFor(net, 2)), 2, 1e-12, 'inverse');
  }
  const src = (await import('node:fs')).readFileSync(new URL('../web/js/tools.js', import.meta.url), 'utf8');
  assert.ok(src.includes("bands = ['Under 1×', '1–1.5×', '1.5–2×', '2–3×', 'Over 3×']"), 'tool still uses the Sacks bands the article quotes');
  assert.deepEqual(R.BURN.bands.map(([m]) => m), [1, 1.5, 2, 3]);
});

test('the how-much-to-raise article uses the round size tool maths', async () => {
  const R = await import('../lib/research.ts');
  const t = tool('raiseamt');
  const cases = [...R.ROUND.spends.map(s => [s, 0, 0]), ...R.ROUND.growth.rates.map(g => [R.ROUND.growth.spend, R.ROUND.growth.mrr, g])];
  for (const [spend, mrr, g] of cases) for (const months of R.ROUND.months.concat([24])) {
    const p = { ...core.BLANK, cash: 0, burn: spend, mrr, growth: g * 100, raise: 0 };
    core.store.P = p; core.store.S = { raiseamt: { months, extra: 0, buf: 20 } };
    near(R.raiseNeeded(spend, mrr, g, months, R.ROUND.buffer), t.calc(p, core.metrics(p, {})).rec, 1e-6, `${spend}/${mrr}/${g}/${months}`);
  }
  near(R.raiseNeeded(100000, 0, 0, 18), 2.16e6, 1e-6, 'headline');
  near(R.raiseNeeded(150000, 30000, 0.1, 18), R.raiseNeeded(150000, 30000, 0.1, 24), 1e-6, 'past profit, months cost nothing');
});

test('the CAC payback article uses the unit economics tool maths', async () => {
  const R = await import('../lib/research.ts');
  for (const cac of R.UNIT.cacs) for (const arpa of R.UNIT.arpas) for (const churn of R.UNIT.churns) {
    const p = { ...core.BLANK, mrr: arpa * 40, customers: 40, gm: R.UNIT.gm * 100, churn: churn * 100, cac };
    core.store.P = p; core.store.S = {};
    const o = core.metrics(p, {}), pay = R.cacPayback(cac, arpa, R.UNIT.gm);
    near(pay, o.payback, 1e-9, `payback ${cac}/${arpa}`);
    near(R.ltvToCac(churn, pay), o.ltvcac, 1e-9, `ltv:cac ${cac}/${arpa}/${churn}`);
  }
  const e = R.UNIT.example, pay = R.cacPayback(e.cac, e.arpa, R.UNIT.gm);
  near(pay, 12.5, 1e-12, 'example payback'); near(R.ltvToCac(e.churn, pay), 2.67, 0.005, 'example ratio');
  near(R.ltvToCac(1 / 36, 12), 3, 1e-12, '36-month lifetime gives 3x at 12 months');
});

test('llms-full.txt quotes the same numbers as the four newer guides', async () => {
  const R = await import('../lib/research.ts');
  const { guideFacts: F, llmsFullTxt } = await import('../server/render.js');
  for (const a of R.SAFE.amounts) for (const c of R.SAFE.caps) near(F.safeOwn(a, c), R.safeStake(a, c).own, 1e-12, 'safe');
  for (const b of R.BURN.burns) for (const n of R.BURN.added) near(F.burnMult(b, n), R.burnMultiple(b, n), 1e-12, 'bm');
  for (const s of R.ROUND.spends) for (const m of R.ROUND.months) near(F.raise(s, 0, 0, m), R.raiseNeeded(s, 0, 0, m), 1e-6, 'raise');
  for (const g of R.ROUND.growth.rates) near(F.raise(150000, 30000, g, 24), R.raiseNeeded(150000, 30000, g, 24), 1e-6, 'raise growth');
  for (const c of R.UNIT.churns) for (const p of R.UNIT.paybacks) near(F.ltvCac(c, p), R.ltvToCac(c, p), 1e-12, 'ltv cac');
  const txt = llmsFullTxt();
  for (const s of ['/guides/safe-dilution', '/guides/good-burn-multiple', '/guides/how-much-to-raise', '/guides/cac-payback-period', '| $500k | 10.0% | 5.0%', '$2.16M', '2.8%']) assert.ok(txt.includes(s), s);
});

test('the break-even article uses the break-even tool maths', async () => {
  const R = await import('../lib/research.ts');
  const t = tool('breakeven'), text = (p, o) => t.out(p, o).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  for (const spend of R.BREAK.spends) for (const arpa of R.BREAK.arpas) {
    const p = { ...core.BLANK, cur: 'USD', burn: spend, mrr: arpa * 10, customers: 10, growth: 5 };
    core.store.P = p; core.store.S = {};
    assert.equal(Number(t.mini(p, core.metrics(p, {}))[0].replace(/,/g, '')), R.customersToBreakEven(spend, arpa), `${spend}/${arpa}`);
  }
  for (const c of R.BREAK.coverage) for (const g of R.BREAK.growths) {
    const p = { ...core.BLANK, cur: 'USD', burn: 100000, mrr: 100000 * c, customers: 100, growth: g * 100 };
    core.store.P = p; core.store.S = {};
    const m = R.monthsToBreakEven(100000, 100000 * c, g);
    assert.ok(text(p, core.metrics(p, {})).includes(`At current growth ${m.toFixed(1)} months`), `months ${c}/${g}: ${m.toFixed(1)}`);
  }
  const e = R.BREAK.example, p = { ...core.BLANK, cur: 'USD', burn: e.spend, mrr: e.customers * e.arpa, customers: e.customers, growth: e.growth * 100 };
  core.store.P = p; core.store.S = {};
  const out = text(p, core.metrics(p, {}));
  for (const s of ['700 customers', 'Still to win 500', '25.7 months', `${R.customersToBreakEven(e.spend, e.arpa * 1.2)} customers`]) assert.ok(out.includes(s), s);
  assert.ok(JSON.stringify(GUIDES.breakeven).includes('700'), 'tool guide example agrees');
});

test('the option pool article uses the round planner maths', async () => {
  const R = await import('../lib/research.ts');
  const t = tool('dilution');
  for (const target of R.POOL.targets) for (const stake of R.POOL.stakes) for (const e of R.POOL.existing) {
    const p = { ...core.BLANK, raise: stake * 1e7, pre: (1 - stake) * 1e7, own: (1 - e) * 100, esop: e * 100 };
    core.store.P = p; core.store.S = { dilution: { pool: target * 100 } };
    const want = t.calc(p), got = R.poolRound(stake * 1e7, (1 - stake) * 1e7, 1 - e, e, target);
    near(got.founders, want.f, 1e-12, `founders ${target}/${stake}/${e}`);
    if (e * (1 - stake) <= target) near(got.founders, 1 - stake - target, 1e-12, 'founders = 1 − stake − target');
  }
  const x = R.POOL.example, r = R.poolRound(x.raise, x.pre, x.own, x.esop, x.target);
  near(r.investors, 0.1579, 1e-4, 'investors'); near(r.topUp, 0.0609, 1e-4, 'top-up'); near(r.founders, 0.664, 1e-3, 'founders');
  near(R.effectivePre(x.raise, x.pre, r.topUp), 7.421e6, 1e3, 'effective pre-money');
  const q = R.postMoneyPool(x.raise, x.pre, x.own, x.esop, x.target);
  near(q.founders + q.investors + x.target, 1 - (1 - x.own - x.esop) * (1 - r.investors) * (1 - x.target) / (1 - x.esop * (1 - r.investors)), 1e-12, 'post-money pool: founders, investors and pool fill the company');
  assert.ok(q.founders > r.founders, 'post-money pool costs founders less');
  const { guideFacts: F, llmsFullTxt } = await import('../server/render.js');
  for (const s of R.POOL.stakes) for (const e of R.POOL.existing) for (const tg of R.POOL.targets) near(F.poolTopUp(s, e, tg), R.poolRound(s, 1 - s, 1 - e, e, tg).topUp, 1e-12, 'llms top-up');
  for (const sp of R.BREAK.spends) for (const a of R.BREAK.arpas) assert.equal(F.breakEven(sp, a), R.customersToBreakEven(sp, a));
  for (const c of R.BREAK.coverage) for (const g of R.BREAK.growths) near(F.monthsToBreakEven(c, g), R.monthsToBreakEven(1, c, g), 1e-12, 'llms months');
  const txt = llmsFullTxt();
  for (const s of ['/guides/break-even-customers', '/guides/option-pool-shuffle', '$7.42M', '66.4%']) assert.ok(txt.includes(s), s);
});
