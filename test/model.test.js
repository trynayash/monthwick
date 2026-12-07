// Tests for the financial model every tool shares (runway, default alive, health, next moves).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sim, metrics, verdict, needG, maxBurn, health, nextMoves, passData, BLANK, SAMPLE } from '../web/js/core.js';
import { TOOLS, CATS, tool } from '../web/js/tools.js';

const P = over => ({ ...BLANK, name: 'Test Co', cash: 300000, burn: 50000, mrr: 10000, growth: 0, customers: 100, churn: 2, cac: 200, gm: 80, ...over });
const S = {};

test('flat runway is cash divided by net burn', () => {
  const o = metrics(P(), S);
  assert.equal(o.net, 40000);
  assert.equal(o.flat, 7.5);
});

test('no growth and burning means default dead, with a zero-cash month', () => {
  const s = sim(P());
  assert.equal(s.alive, false);
  assert.equal(s.profit, null);
  assert.ok(Math.abs(s.zero - 7.5) < 1e-9, `zero at ${s.zero}`);
  assert.equal(verdict(P(), metrics(P(), S)).c, 'dead');
});

test('enough growth makes the same company default alive', () => {
  const p = P({ growth: 25 });
  const o = metrics(p, S);
  assert.equal(o.alive, true);
  assert.ok(o.s.profit > 0 && o.s.profit < o.s.zero || o.s.zero === null);
  assert.match(verdict(p, o).t, /^Default alive/);
});

test('revenue already above spend reads as profitable', () => {
  const p = P({ mrr: 60000 });
  const o = metrics(p, S);
  assert.equal(o.flat, Infinity);
  assert.equal(verdict(p, o).t, 'Profitable');
});

test('needG finds the growth rate that flips dead to alive', () => {
  const p = P();
  const g = needG(p);
  assert.ok(g > 0 && g < 100, `needed growth ${g}`);
  assert.equal(sim(p, (g + 0.5) / 100).alive, true);
  assert.equal(sim(p, (g - 0.5) / 100).alive, false);
});

test('maxBurn finds the spend that makes it alive at current growth', () => {
  const p = P({ growth: 10 });
  const b = maxBurn(p);
  assert.ok(b > 0 && b <= p.burn);
  assert.equal(sim(p, undefined, b - 100).alive, true);
});

test('empty numbers give an empty state, not NaN', () => {
  const o = metrics({ ...BLANK }, S);
  assert.equal(o.empty, true);
  assert.equal(health({ ...BLANK }, o), 0);
  assert.equal(verdict({ ...BLANK }, o).t, 'Add your numbers');
  assert.equal(nextMoves({ ...BLANK }, o, S)[0].tool, 'runway');
});

test('health score stays between 0 and 100 for odd inputs', () => {
  for (const over of [{ churn: 90 }, { gm: -20 }, { cac: 0 }, { growth: -30 }, { burn: 0, mrr: 0 }, { cash: 1e12 }]) {
    const p = P(over), h = metrics(p, S).health;
    assert.ok(Number.isFinite(h) && h >= 0 && h <= 100, `${JSON.stringify(over)} gave ${h}`);
  }
});

test('the sample company produces next moves that point at real tools', () => {
  const o = metrics(SAMPLE, S), moves = nextMoves(SAMPLE, o, S);
  assert.ok(moves.length >= 3);
  for (const m of moves) assert.ok(!m.tool || tool(m.tool), `unknown tool ${m.tool}`);
});

test('passport data carries only what the founder chose to show', () => {
  const o = metrics(SAMPLE, S);
  const d = passData({ ...SAMPLE }, o, { passport: { rev: 'Yes', gr: 'No', cu: 'No', rw: 'Yes', al: 'Yes', ra: 'No' } });
  assert.equal(d.n, SAMPLE.name);
  assert.equal(d.r, SAMPLE.mrr);
  assert.ok('w' in d && 'a' in d);
  assert.ok(!('g' in d) && !('u' in d) && !('ra' in d));
});

test('there are 24 tools, numbered 01 to 24, each in a known category', () => {
  assert.equal(TOOLS.length, 24);
  TOOLS.forEach((t, i) => {
    assert.equal(t.n, String(i + 1).padStart(2, '0'));
    assert.ok(CATS[t.cat], `${t.id} has unknown category ${t.cat}`);
    assert.ok(t.name && t.desc && t.short, `${t.id} is missing copy`);
  });
  assert.equal(new Set(TOOLS.map(t => t.id)).size, 24);
});
