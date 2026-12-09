// The glossary (/glossary) links every term to a real tool and, where set, a real guide.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TERMS } from '../lib/glossary.ts';
import { ARTICLES } from '../lib/articles.ts';
import { TOOLS } from '../web/js/tools.js';

test('every glossary term is complete and links to pages that exist', () => {
  const ids = new Set(), tools = new Set(TOOLS.map(t => t.id)), guides = new Set(ARTICLES.map(a => a.path));
  for (const t of TERMS) {
    assert.match(t.id, /^[a-z0-9-]+$/); assert.ok(!ids.has(t.id), `duplicate ${t.id}`); ids.add(t.id);
    assert.ok(t.definition.length >= 60 && t.definition.length <= 320, `${t.id} definition is ${t.definition.length} chars`);
    assert.ok(tools.has(t.tool), `${t.id} links to missing tool ${t.tool}`);
    if (t.guide) assert.ok(guides.has(t.guide), `${t.id} links to missing guide ${t.guide}`);
  }
  assert.ok(TERMS.length >= 25);
});
