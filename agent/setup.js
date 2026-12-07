// One-time setup: creates the agent's cloud environment and the agent itself on your Anthropic account,
// then saves their ids to data/agent.json. Safe to re-run: it never creates a second copy.
//   npm run agent:setup              create (skips anything that already exists)
//   npm run agent:setup -- --update  push edits to prompts/system.md or tools.js as a new agent version
import Anthropic from '@anthropic-ai/sdk';
import { readAgentIds, saveAgentIds, agentDefinition, plainError, AGENT_FILE } from './config.js';

const update = process.argv.includes('--update');

async function main() {
  const client = new Anthropic();
  const ids = readAgentIds({ required: false }) || {};

  if (ids.agent_id && ids.environment_id && !update) {
    console.log(`Already set up (agent ${ids.agent_id}, version ${ids.agent_version ?? '?'}).`);
    console.log('Changed the prompt or tools? Run: npm run agent:setup -- --update');
    return;
  }

  if (!ids.environment_id) {
    const env = await client.beta.environments.create({
      name: 'monthwick-marketing',
      description: 'Sandbox for the Monthwick marketing agent. It only uses custom tools, so the network stays closed.',
      config: { type: 'cloud', networking: { type: 'limited', allowed_hosts: [], allow_package_managers: false, allow_mcp_servers: false } }
    });
    ids.environment_id = env.id;
    saveAgentIds(ids); // saved straight away so a failure below does not leave an orphan
    console.log(`Created environment ${env.id}`);
  }

  const def = agentDefinition();
  if (!ids.agent_id) {
    const agent = await client.beta.agents.create(def);
    Object.assign(ids, { agent_id: agent.id, agent_version: agent.version });
    saveAgentIds(ids);
    console.log(`Created agent ${agent.id} (version ${agent.version})`);
  } else if (update) {
    const agent = await client.beta.agents.update(ids.agent_id, def);
    ids.agent_version = agent.version;
    saveAgentIds(ids);
    console.log(`Updated agent ${agent.id}: now version ${agent.version}. New runs use it; running ones finish on the old version.`);
  }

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
