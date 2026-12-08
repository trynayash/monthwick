// Runs one marketing task as a Managed Agents session.
// Anthropic hosts the agent loop; this process holds the event stream open, answers the agent's
// custom tool calls against our database (agent/tools.js), and records the run in agent_runs.
// Everything the agent produces lands in the review queue. Nothing is sent, posted or bought here.
import Anthropic from '@anthropic-ai/sdk';
import { startRun, updateRun, now } from '../server/db.js';
import { handleTool, isToolError } from './tools.js';
import { readAgentIds, CONSOLE_URL, plainError } from './config.js';

const BUDGET_CENTS = Math.max(1, Math.round(Number(process.env.AGENT_BUDGET_CENTS || 300))); // $3.00 per run by default
const MAX_MINUTES = Number(process.env.AGENT_MAX_MINUTES || 30);
const today = () => new Date().toISOString().slice(0, 10);
const withNotes = notes => notes ? `\n\nNotes from the team for this run (they take priority over the defaults above, but never over your hard rules):\n${notes}` : '';

export const TASKS = {
  plan: {
    title: 'Two-week marketing plan',
    description: 'A dated two-week plan across channels, with the first week of posts drafted.',
    message: notes => `Today is ${today()}. Write Monthwick's marketing plan for the next two weeks.

Use the stats to decide where to focus (which tools people open most, whether passports are being shared). Pick at most three channels for a small team with no ad spend yet: for example X, LinkedIn, one or two founder communities, the newsletter and sponsor outreach. For each day, say what goes out and which tool it features.

Then draft the first week's social posts with create_draft (one draft per post, scheduled_for set), and put the full day-by-day plan in finish_run.${withNotes(notes)}`
  },
  content: {
    title: 'Content batch',
    description: 'Social posts for X, LinkedIn and one community, plus a newsletter issue.',
    message: notes => `Today is ${today()}. Draft this week's content batch for Monthwick:
- 5 posts for X, each built around one tool and the founder question it answers (one may be a short thread, saved as separate drafts in order).
- 3 LinkedIn posts, longer and more reflective, written as the maker.
- 1 post for a founder community (pick one that allows makers to share free tools, and say which rule you checked), leading with something useful.
- 1 newsletter issue: one idea worth a founder's two minutes, the tool that helps, and real platform numbers only if they are worth mentioning.

Check list_drafts first so you do not repeat recent angles. Use make_link for every link.${withNotes(notes)}`
  },
  outreach: {
    title: 'Sponsor and partner outreach',
    description: 'Personalised first emails to new prospects, written from their own websites.',
    message: notes => `Today is ${today()}. Write first-touch outreach emails to Monthwick prospects with status "new".

For each prospect (up to 12 this run): read their website with fetch_prospect_website, decide whether founders are really their buyers, and if so write one short email that names what they do, the single best-fit placement (the exact tool or category, with its price from the facts), and one ask. If the fit is weak, the site does not load, or there is no email on file, skip them and say why in your report.

Sponsors get a sponsor pitch. Partners and communities get a partnership note (for example, sharing a tool with their members), not a sales pitch. Do not write follow-ups.${withNotes(notes)}`
  },
  ads: {
    title: 'Paid ad tests',
    description: 'One or two small ad test plans, ready to export to Google Ads or Meta.',
    message: notes => `Today is ${today()}. Design paid-ad tests for Monthwick. Default: one Google Search test and one Meta or LinkedIn test, each at most $20 a day for 14 days, unless the notes say otherwise.

Google: target what founders type when they need a specific tool (runway calculator, SAFE calculator, burn multiple, startup dilution calculator and similar), one ad group per tool, landing on that tool's page. Social: target founders and early startup teams by role and interest, with the founder question as the hook.

Write a clear rationale with a stop rule and what to measure for each plan. Save each with create_campaign. Check list_campaigns first and do not duplicate an existing plan.${withNotes(notes)}`
  },
  growth: {
    title: 'Daily growth loop',
    description: 'Finds the weakest step of the funnel, judges yesterday\'s experiment, starts today\'s, and drafts today\'s posts.',
    message: notes => `Today is ${today()}. Run Monthwick's daily growth loop. This runs every day, so keep it tight and build on yesterday.

1. Read get_platform_facts (it includes the growth goals and stages), get_platform_stats with days 7 and with days 30, list_past_runs (task growth), and list_drafts for approved, rejected and pending drafts.
2. Scoreboard: say which stage Monthwick is in, and for each funnel step (reach, activation, spread, pull, own the audience, money) the number now and the target. Name the single weakest step.
3. Judge yesterday: if a past growth run started an experiment, say whether its number moved and whether to keep, change or drop it. If there is no history, set today's numbers as the baseline.
4. Today's experiment: one change aimed at the weakest step, the one number that will show whether it worked, and the day to judge it. It must be something the team can do in under an hour, or something you can draft.
5. Draft today's posts with create_draft, scheduled for today or tomorrow: one X post, one LinkedIn post and one Threads post. At most one of them may be a hot take (follow the hot-take rules and label it in notes). If drafts are already pending for today, write fewer, not more: the queue should never grow faster than the team can review it.
6. finish_run, in this order: the scoreboard, the verdict on yesterday, today's experiment, the drafts you made (ids), and at most three things a person should do today, each under an hour (for example "reply to every comment on yesterday's post", "send the 5 sponsor emails waiting in the queue", "post the wick card from the launch thread in r/StartUpIndia's weekly promotion thread"). Write it so tomorrow's run can pick it up.${withNotes(notes)}`
  },
  hottakes: {
    title: 'Hot takes',
    description: 'A week of sharp, true, debate-starting posts about runway and fundraising, each with its counter-argument.',
    message: notes => `Today is ${today()}. Draft a week of hot takes for Monthwick.

Write 5 contrarian posts for X (one may be a 2-4 post thread, saved as separate drafts in order), 2 for LinkedIn written as the maker, and 1 short-video script (channel video) built around the strongest take, for Reels, Shorts and TikTok.

Each take attacks a common founder habit or belief about money, runway, hiring or fundraising, and is backed by the maths of one named Monthwick tool or a source in the facts. Link to that tool with make_link. Follow every hot-take rule in your instructions, put "hot take" and the strongest counter-argument in each draft's notes, and end each post with a question people will want to answer. Read list_drafts first and do not reuse an angle from the last 30 days.${withNotes(notes)}`
  },
  report: {
    title: 'Marketing report',
    description: 'What happened in the last 30 days and what to do next.',
    message: notes => `Today is ${today()}. Write the Monthwick marketing report for the last 30 days.

Read the stats, the review queue (approved, sent, rejected and pending drafts), the prospects by status and the campaign plans. Report: what went out, what people used (most opened tools), outreach results by prospect status, what is waiting for review, and the three most useful things to do next week with reasons. Use only real numbers from the tools. Do not create drafts in this run. Put the whole report in finish_run.${withNotes(notes)}`
  }
};

let clientInstance;
const client = () => (clientInstance ??= new Anthropic());

/**
 * Starts a task. Resolves as soon as the run is recorded, with the run id; `done` resolves when the session ends.
 * Throws straight away (before anything is recorded) if the task name is wrong or setup has not run.
 * @param {keyof TASKS} task
 * @param {{ notes?: string, onEvent?: (kind: string, data: any) => void, client?: object }} [opts]  client: a stand-in SDK client, for tests
 * @returns {Promise<{ runId: number, done: Promise<{ runId: number, sessionId: string|null, status: string, summary: string|null, error?: string }> }>}
 */
export async function startTask(task, { notes, onEvent, client: injected } = {}) {
  const def = TASKS[task];
  if (!def) throw new Error(`Unknown task "${task}". Choose one of: ${Object.keys(TASKS).join(', ')}.`);
  const ids = readAgentIds();
  const cleanNotes = notes ? String(notes).trim().slice(0, 4000) : '';
  const runId = await startRun(task, cleanNotes ? { notes: cleanNotes } : {});
  const done = runSession({ runId, task, def, notes: cleanNotes, ids, emit: onEvent || (() => {}), c: injected });
  return { runId, done };
}

async function runSession({ runId, task, def, notes, ids, emit, c: injected }) {
  const ctx = { runId, task, draftsThisRun: 0, summary: null };
  let sessionId = null, status = 'failed', error = null, costCents = null, lastText = '', lastSessionError = null;
  try {
    const c = injected || client();
    const session = await c.beta.sessions.create({
      agent: ids.agent_id,
      environment_id: ids.environment_id,
      title: `Monthwick ${task} (run ${runId})`,
      metadata: { app: 'monthwick', task, run_id: String(runId) },
      budget: { type: 'limit', max_list_cost: { amount: String(BUDGET_CENTS), currency: 'USD' } }
    });
    sessionId = session.id;
    await updateRun(runId, { session_id: sessionId });
    emit('session', { sessionId, url: CONSOLE_URL(sessionId) });
    console.log(`[agent] run ${runId} (${task}) session ${sessionId}: ${CONSOLE_URL(sessionId)}`);

    const send = events => c.beta.sessions.events.send(sessionId, { events });
    const seen = new Set();
    let kickedOff = false, finished = null, timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      send([{ type: 'user.interrupt' }]).catch(() => {});
    }, MAX_MINUTES * 60_000);
    timer.unref?.();

    // Returns a terminal state ('end_turn', 'budget_reached', ...) or null to keep going.
    const handle = async ev => {
      switch (ev.type) {
        case 'agent.message': {
          const text = (ev.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
          if (text) { lastText = text; emit('message', text); }
          return null;
        }
        case 'agent.custom_tool_use': {
          emit('tool', { name: ev.name, input: ev.input });
          const out = await handleTool(ev.name, ev.input, ctx);
          emit('tool_result', { name: ev.name, output: out, error: isToolError(out) });
          await send([{ type: 'user.custom_tool_result', custom_tool_use_id: ev.id, content: [{ type: 'text', text: out }], is_error: isToolError(out) }]);
          return null;
        }
        case 'agent.tool_use':
        case 'agent.mcp_tool_use':
          // This agent only has our custom tools. Anything else that pauses for approval is refused:
          // runs are unattended, and approving everything blindly would defeat the point of asking.
          if (ev.evaluated_permission === 'ask') {
            await send([{ type: 'user.tool_confirmation', tool_use_id: ev.id, result: 'deny', deny_message: 'Unattended run: only the Monthwick tools are allowed.' }]);
          }
          return null;
        case 'session.usage':
          if (ev.usage?.list_cost?.amount != null) costCents = Number(ev.usage.list_cost.amount);
          return null;
        case 'session.error':
          lastSessionError = ev.error?.message || ev.error?.type || 'unknown error';
          emit('error', lastSessionError);
          return null;
        case 'session.status_idle':
          return ev.stop_reason?.type === 'requires_action' ? null : (ev.stop_reason?.type || 'end_turn');
        case 'session.status_terminated':
          return 'terminated';
        default:
          return null;
      }
    };

    for (let attempt = 0; !finished; attempt++) {
      try {
        const stream = await c.beta.sessions.events.stream(sessionId); // open first, then send
        if (!kickedOff) {
          await send([{ type: 'user.message', content: [{ type: 'text', text: def.message(notes) }] }]);
          kickedOff = true;
        } else {
          // Reconnected: catch up on anything we missed while the stream was down.
          let lastState = null;
          for await (const ev of c.beta.sessions.events.list(sessionId, { order: 'asc' })) {
            if (ev.type === 'session.status_running') lastState = null;
            const fresh = !ev.id || !seen.has(ev.id);
            if (ev.id) seen.add(ev.id);
            const st = fresh ? await handle(ev) : (ev.type === 'session.status_idle' && ev.stop_reason?.type !== 'requires_action' ? ev.stop_reason?.type : ev.type === 'session.status_terminated' ? 'terminated' : null);
            if (st) lastState = st;
          }
          if (lastState) { finished = lastState; break; }
        }
        for await (const ev of stream) {
          const fresh = !ev.id || !seen.has(ev.id);
          if (ev.id) seen.add(ev.id);
          const st = fresh ? await handle(ev)
            : (ev.type === 'session.status_terminated' ? 'terminated'
              : ev.type === 'session.status_idle' && ev.stop_reason?.type !== 'requires_action' ? ev.stop_reason.type : null);
          if (st) { finished = st; break; }
        }
        if (!finished) {
          if (attempt >= 5) throw new Error('The event stream kept closing before the run finished.');
          emit('reconnect', attempt + 1);
          await new Promise(r => setTimeout(r, Math.min(30_000, 1000 * 2 ** attempt)));
        }
      } catch (e) {
        if (e?.status && e.status < 500 && e.status !== 429) throw e; // a real request error: stop
        if (attempt >= 5) throw e;
        emit('reconnect', attempt + 1);
        await new Promise(r => setTimeout(r, Math.min(30_000, 1000 * 2 ** attempt)));
      }
    }
    clearTimeout(timer);

    if (costCents == null) {
      try { const s = await c.beta.sessions.retrieve(sessionId); if (s.usage?.list_cost?.amount != null) costCents = Number(s.usage.list_cost.amount); } catch {}
    }
    if (timedOut) { status = 'failed'; error = `Stopped after ${MAX_MINUTES} minutes. Drafts saved before then are in the queue.`; }
    else if (finished === 'end_turn') status = 'done';
    else if (finished === 'budget_reached') { status = 'budget_reached'; error = `Reached the $${(BUDGET_CENTS / 100).toFixed(2)} spend cap for one run. Drafts saved before then are in the queue.`; }
    else if (finished === 'refusal') { status = 'failed'; error = 'The model declined this task.'; }
    else { status = 'failed'; error = lastSessionError ? `The agent stopped after an error: ${lastSessionError}` : `The session ended (${finished}).`; }
  } catch (e) {
    status = 'failed';
    error = plainError(e);
    console.error(`[agent] run ${runId} failed:`, error);
  }
  const summary = ctx.summary || (lastText ? lastText.slice(0, 8000) : null);
  await updateRun(runId, { status, summary, error, cost_cents: costCents, ended_at: now() }).catch(e => console.error(`[agent] could not save run ${runId}:`, e.message));
  emit('done', { status, summary, error, costCents });
  return { runId, sessionId, status, summary, ...(error ? { error } : {}) };
}
