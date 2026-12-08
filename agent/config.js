// Shared settings for the marketing agent: where its ids are stored and how the definition is built.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { TOOL_DEFS } from './tools.js';

export const AGENT_FILE = resolve(/*turbopackIgnore: true*/ process.env.AGENT_FILE || 'data/agent.json');
export const CONSOLE_URL = id => `https://platform.claude.com/workspaces/${process.env.ANTHROPIC_WORKSPACE || 'default'}/sessions/${id}`;
export const AGENT_NAME = 'Monthwick Marketing';
export const ENVIRONMENT_NAME = 'monthwick-marketing';
export const SETUP_HINT = 'The marketing agent is not set up yet. Run: npm run agent:setup';

export function readAgentIds({ required = true } = {}) {
  // Scheduled runs (GitHub Actions) have no data/ folder: they pass the ids printed by agent:setup as settings.
  if (process.env.AGENT_ID && process.env.AGENT_ENVIRONMENT_ID) return { agent_id: process.env.AGENT_ID, environment_id: process.env.AGENT_ENVIRONMENT_ID };
  if (!existsSync(/*turbopackIgnore: true*/ AGENT_FILE)) { if (required) throw new Error(SETUP_HINT); return null; }
  let ids;
  try { ids = JSON.parse(readFileSync(/*turbopackIgnore: true*/ AGENT_FILE, 'utf8')); } catch { throw new Error(`${AGENT_FILE} is not valid JSON. Delete it and run: npm run agent:setup`); }
  if (required && (!ids.agent_id || !ids.environment_id)) throw new Error(SETUP_HINT);
  return ids;
}

export function saveAgentIds(ids) {
  mkdirSync(dirname(AGENT_FILE), { recursive: true });
  writeFileSync(AGENT_FILE, JSON.stringify({ ...ids, updated_at: new Date().toISOString() }, null, 2) + '\n');
}

/** The agent's configuration. Facts are not baked in: the agent reads them live with get_platform_facts. */
export function agentDefinition() {
  const def = {
    name: AGENT_NAME,
    description: 'Plans and drafts marketing, outreach and ad tests for Monthwick only. Every output goes to a human review queue.',
    model: { id: 'claude-opus-5-5', effort: 'high' },
    system: readFileSync(new URL('./prompts/system.md', import.meta.url), 'utf8'),
    tools: TOOL_DEFS
  };
  // def_hash lets `agent:setup --sync` tell whether the saved agent already has this prompt and these tools.
  return { ...def, metadata: { app: 'monthwick', role: 'marketing', def_hash: definitionHash(def) } };
}

export function definitionHash(def) {
  return createHash('sha256').update(JSON.stringify(def)).digest('hex').slice(0, 16);
}

/** Turns SDK errors into one plain sentence for people running the CLI or the admin panel. */
export function plainError(e) {
  const msg = String(e?.message || e);
  if (e?.name === 'CredentialsError' || /authentication method|api[_ ]?key|x-api-key/i.test(msg) || e?.status === 401)
    return 'No Anthropic sign-in found. Run `ant auth login` (or set ANTHROPIC_API_KEY in .env), then try again.';
  if (e?.status === 403) return 'Your Anthropic account cannot use Managed Agents yet (403). Check that the workspace has access to the beta.';
  if (e?.status === 404 && /agent|environment/i.test(msg)) return 'The saved agent or environment no longer exists. Delete data/agent.json and run: npm run agent:setup';
  if (e?.status === 429) return 'Anthropic rate limit reached. Wait a minute and try again.';
  if (e?.status >= 500) return `Anthropic had a server error (${e.status}). Try again shortly.`;
  return msg;
}
