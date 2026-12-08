// Drives agent/run.js against a fake Managed Agents client that replays scripted events.
// Checks the event loop: tool calls answered, approvals denied, reconnect catch-up, budget stop.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'ly-run-'));
process.env.DB_PATH = join(dir, 'test.db');
process.env.AGENT_FILE = join(dir, 'agent.json');
process.env.BASE_URL = 'https://monthwick.test';
writeFileSync(process.env.AGENT_FILE, JSON.stringify({ agent_id: 'agent_test', environment_id: 'env_test', agent_version: 1 }));

let R, DB;
before(async () => { DB = await import('../server/db.js'); R = await import('../agent/run.js'); });

/** scripts: one array of events per stream connection. history: what events.list returns. */
function fakeClient(scripts, history = []) {
  const sent = [], created = [];
  let conn = 0;
  const client = {
    sent, created,
    beta: {
      sessions: {
        create: async params => { created.push(params); return { id: 'sesn_test' }; },
        retrieve: async () => ({ usage: { list_cost: { amount: '42', currency: 'USD' } } }),
        events: {
          send: async (_id, { events }) => { sent.push(...events); return {}; },
          stream: async () => {
            const evs = scripts[conn++] || [];
            return (async function* () { for (const e of evs) { await new Promise(r => setImmediate(r)); yield e; } })();
          },
          list: () => (async function* () { for (const e of history) yield e; })()
        }
      }
    }
  };
  return client;
}

const idle = (type, id) => ({ id, type: 'session.status_idle', stop_reason: { type } });

test('answers custom tools, denies approval requests and records the run', async () => {
  const c = fakeClient([[
    { id: 'e1', type: 'session.status_running' },
    { id: 'e2', type: 'agent.custom_tool_use', name: 'create_draft', input: { channel: 'linkedin', body: 'Do you know your zero-cash date?' } },
    idle('requires_action', 'e3'),
    { id: 'e4', type: 'agent.tool_use', name: 'bash', evaluated_permission: 'ask' },
    { id: 'e5', type: 'agent.custom_tool_use', name: 'create_draft', input: { channel: 'x', body: 'y'.repeat(400) } },
    { id: 'e6', type: 'agent.message', content: [{ type: 'text', text: 'Saved one post.' }] },
    { id: 'e7', type: 'agent.custom_tool_use', name: 'finish_run', input: { summary: 'Drafted 1 LinkedIn post.' } },
    { id: 'e8', type: 'session.usage', usage: { list_cost: { amount: '87', currency: 'USD' } } },
    idle('end_turn', 'e9')
  ]]);
  const events = [];
  const { runId, done } = await R.startTask('content', { notes: 'test notes', client: c, onEvent: k => events.push(k) });
  const r = await done;

  assert.equal(r.status, 'done');
  assert.equal(r.summary, 'Drafted 1 LinkedIn post.');
  assert.equal(c.created[0].agent, 'agent_test');
  assert.deepEqual(c.created[0].budget, { type: 'limit', max_list_cost: { amount: '300', currency: 'USD' } });
  assert.equal(c.sent[0].type, 'user.message');
  assert.match(c.sent[0].content[0].text, /test notes/);
  const results = c.sent.filter(e => e.type === 'user.custom_tool_result');
  assert.deepEqual(results.map(e => e.custom_tool_use_id), ['e2', 'e5', 'e7']);
  assert.equal(results[0].is_error, false);
  assert.equal(results[1].is_error, true); // too long for X
  const confirm = c.sent.find(e => e.type === 'user.tool_confirmation');
  assert.equal(confirm.tool_use_id, 'e4');
  assert.equal(confirm.result, 'deny');
  const run = (await DB.listRuns(10)).find(x => x.id === runId);
  assert.equal(run.status, 'done');
  assert.equal(run.cost_cents, 87);
  assert.equal(run.session_id, 'sesn_test');
  assert.ok(run.ended_at);
  assert.equal((await DB.listDrafts({ channel: 'linkedin' })).length, 1);
  assert.ok(events.includes('session') && events.includes('done'));
});

test('reconnects after a dropped stream without answering a tool twice', async () => {
  const toolUse = { id: 'r2', type: 'agent.custom_tool_use', name: 'create_draft', input: { channel: 'linkedin', body: 'First post' } };
  const missed = { id: 'r3', type: 'agent.custom_tool_use', name: 'create_draft', input: { channel: 'linkedin', body: 'Second post, sent while we were away' } };
  const c = fakeClient(
    [[{ id: 'r1', type: 'session.status_running' }, toolUse], [idle('end_turn', 'r5')]],
    [{ id: 'r1', type: 'session.status_running' }, toolUse, missed, idle('requires_action', 'r4')]
  );
  const before = (await DB.listDrafts({ channel: 'linkedin' })).length;
  const r = await (await R.startTask('content', { client: c })).done;
  assert.equal(r.status, 'done');
  const answered = c.sent.filter(e => e.type === 'user.custom_tool_result').map(e => e.custom_tool_use_id);
  assert.deepEqual(answered, ['r2', 'r3']);
  assert.equal((await DB.listDrafts({ channel: 'linkedin' })).length, before + 2);
  assert.equal(c.sent.filter(e => e.type === 'user.message').length, 1); // kicked off once
});

test('a run that hits the spend cap is recorded as budget_reached', async () => {
  const c = fakeClient([[{ id: 'b1', type: 'session.status_running' }, { id: 'b2', type: 'session.usage', usage: { list_cost: { amount: '301', currency: 'USD' } } }, idle('budget_reached', 'b3')]]);
  const r = await (await R.startTask('report', { client: c })).done;
  assert.equal(r.status, 'budget_reached');
  assert.match(r.error, /spend cap/);
  assert.equal((await DB.listRuns(1))[0].cost_cents, 301);
});

test('API failures end the run as failed with a plain reason', async () => {
  const c = fakeClient([]);
  c.beta.sessions.create = async () => { const e = new Error('Could not resolve authentication method.'); e.name = 'CredentialsError'; throw e; };
  const r = await (await R.startTask('plan', { client: c })).done;
  assert.equal(r.status, 'failed');
  assert.match(r.error, /ant auth login/);
  assert.equal((await DB.listRuns(1))[0].status, 'failed');
});
