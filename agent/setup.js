// One-time setup: creates the agent's cloud environment and the agent itself on your Anthropic account,
// then saves their ids to data/agent.json. Safe to re-run: it never creates a second copy, because it
// looks for an existing environment and agent by name before creating one.
//   npm run agent:setup              create (skips anything that already exists)
//   npm run agent:setup -- --update  push edits to prompts/system.md or tools.js as a new agent version
//   npm run agent:setup -- --sync    find or create, then update only if the prompt or tools changed
//                                    (what the scheduled GitHub run does, so it needs no saved ids)
import Anthropic from '@anthropic-ai/sdk';
import { readAgentIds, saveAgentIds, agentDefinition, plainError, AGENT_FILE, AGENT_NAME, ENVIRONMENT_NAME } from './config.js';

const update = process.argv.includes('--update');
const sync = process.argv.includes('--sync');

async function findEnvironment(client) {
  for await (const e of client.beta.environments.list()) if (e.name === ENVIRONMENT_NAME && !e.archived_at) return e;
  return null;
}

async function findAgent(client) {
  for await (const a of client.beta.agents.list())
    if (!a.archived_at && (a.metadata?.app === 'monthwick' && a.metadata?.role === 'marketing' || a.name === AGENT_NAME)) return a;
  return null;
}

async function main() {
  const client = new Anthropic();
  const ids = readAgentIds({ required: false }) || {};

  if (ids.agent_id && ids.environment_id && !update && !sync) {
    console.log(`Already set up (agent ${ids.agent_id}, version ${ids.agent_version ?? '?'}).`);
    console.log('Changed the prompt or tools? Run: npm run agent:setup -- --update');
    return;
  }

  if (!ids.environment_id) {
    const found = await findEnvironment(client);
    const env = found || await client.beta.environments.create({
      name: ENVIRONMENT_NAME,
      description: 'Sandbox for the Monthwick marketing agent. It only uses custom tools, so the network stays closed.',
      config: { type: 'cloud', networking: { type: 'limited', allowed_hosts: [], allow_package_managers: false, allow_mcp_servers: false } }
    });
    ids.environment_id = env.id;
    saveAgentIds(ids); // saved straight away so a failure below does not leave an orphan
    console.log(`${found ? 'Found' : 'Created'} environment ${env.id}`);
  }

  const def = agentDefinition();
  let agent = ids.agent_id ? null : await findAgent(client);
  if (!ids.agent_id && !agent) {
    agent = await client.beta.agents.create(def);
    console.log(`Created agent ${agent.id} (version ${agent.version})`);
  } else {
    agent ||= await client.beta.agents.retrieve(ids.agent_id);
    const stale = agent.metadata?.def_hash !== def.metadata.def_hash;
    if (update || (sync && stale)) {
      agent = await client.beta.agents.update(agent.id, def);
      console.log(`Updated agent ${agent.id}: now version ${agent.version}. New runs use it; running ones finish on the old version.`);
    } else console.log(`Found agent ${agent.id} (version ${agent.version})${stale ? '. Its prompt or tools are older than this checkout: run with --update.' : ', up to date'}`);
  }
  Object.assign(ids, { agent_id: agent.id, agent_version: agent.version });
  saveAgentIds(ids);
  if (sync) return;

  console.log(`
Saved to ${AGENT_FILE}.

Next:
  1. Add prospects:     npm run agent -- prospects import prospects.csv
  2. Run a task:        npm run agent -- run outreach
  3. Review the queue:  npm run agent -- queue   (or the admin page at /admin)
Nothing is sent, posted or bought until you approve it.`);
}

main().catch(e => {
  console.error(`Setup failed: ${plainError(e)}`);
  if (/sign-in/.test(plainError(e))) console.error('\n  ant auth login   # or set ANTHROPIC_API_KEY\n');
  process.exitCode = 1;
});
