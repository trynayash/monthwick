// The landing page uses a typed copy of the model (lib/model.ts). The workbench tools use web/js/core.js.
// These tests make sure the two never disagree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../web/js/core.js';
import { tool } from '../web/js/tools.js';
import * as ts from '../lib/model.ts';

const side = { pulse: null, deals: 6, raiseDays: 142, buffer: 3 };
const S = { crm: { deals: Array(6).fill({}) } };
const cases = [
  core.SAMPLE,
  { ...core.SAMPLE, growth: 2 },
  { ...core.SAMPLE, cash: 200000, burn: 36000, mrr: 11000, growth: 5 },
  { ...core.SAMPLE, cash: 200000, burn: 36000, mrr: 11000, growth: 12 },
  { ...core.SAMPLE, mrr: 60000 },
  { ...core.SAMPLE, mrr: 0, growth: 0 },
  { ...core.SAMPLE, cur: 'INR', cash: 4200000, burn: 900000, mrr: 250000, growth: 9, churn: 7, cac: 9000 },
  core.BLANK,
];

test('typed model matches the workbench model', () => {
  for (const p of cases) {
    core.store.P = p; // the workbench formats money in the profile's currency
    const a = core.metrics(p, S), b = ts.metrics(p, side);
    for (const k of ['net', 'flat', 'ltvcac', 'payback', 'bm', 'days', 'empty', 'thin', 'alive', 'health']) assert.equal(b[k], a[k], `${k} for ${JSON.stringify(p).slice(0, 80)}`);
    assert.equal(b.s.profit, a.s.profit); assert.equal(b.s.zero, a.s.zero); assert.equal(b.s.low, a.s.low);
    assert.equal(ts.neededGrowth(p), core.needG(p));
    assert.equal(ts.maxBurn(p), core.maxBurn(p));
    const va = core.verdict(p, a), vb = ts.verdict(b);
    assert.equal(vb.title, va.t); assert.equal(vb.short, va.short);
    const sum = ts.summary(p, b);
    assert.equal(sum.text + sum.strong + sum.tail, core.summary(p, a).replace(/<\/?b>/g, ''));
    assert.deepEqual(ts.nextMoves(p, b, side).map(m => [m.title, m.detail, m.tool]), core.nextMoves(p, a, S).map(m => [m.t, m.d, m.tool]));
    const ra = tool('dilution').calc(p), rb = ts.round(p);
    assert.equal(rb.founders, ra.f); assert.equal(rb.investors, ra.inv); assert.equal(rb.pool, ra.pool);
  }
});

test('wick codes carry months and the verdict only', () => {
  assert.equal(ts.wickCode(ts.metrics(core.SAMPLE, side)), '9.8-alive');
  assert.equal(ts.wickCode(ts.metrics({ ...core.SAMPLE, growth: 0 }, side)), '9.8-dead');
  assert.equal(ts.wickCode(ts.metrics({ ...core.SAMPLE, mrr: 60000 }, side)), 'inf-alive');
  assert.equal(ts.wickCode(ts.metrics(core.BLANK, side)), null);
});

test('the typed tool list matches the workbench tools', async () => {
  const { TOOLS } = await import('../web/js/tools.js');
  const typed = (await import('../lib/tools.ts')).TOOLS;
  assert.deepEqual(typed.map(t => [t.id, t.cat, t.n, t.name, t.short, t.desc]), TOOLS.map(t => [t.id, t.cat, t.n, t.name, t.short, t.desc]));
});
