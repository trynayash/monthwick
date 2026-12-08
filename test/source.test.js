// Traffic channel labels (web/js/source.js): what each kind of visit is counted as.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, SOURCE_KEY } from '../web/js/source.js';

const own = 'www.monthwick.cv';
test('search engines, AI assistants, social sites and other sites', () => {
  const cases = [
    ['https://www.google.com/', '', 'search:google'], ['https://www.google.co.in/', '', 'search:google'], ['https://www.bing.com/search?q=x', '', 'search:bing'],
    ['https://duckduckgo.com/', '', 'search:duckduckgo'], ['https://chatgpt.com/', '', 'ai:chatgpt'], ['https://www.perplexity.ai/search/x', '', 'ai:perplexity'],
    ['https://claude.ai/chat/x', '', 'ai:claude'], ['https://gemini.google.com/app', '', 'ai:gemini'], ['https://copilot.microsoft.com/', '', 'ai:copilot'],
    ['https://t.co/abc', '', 'social:x'], ['https://www.linkedin.com/feed/', '', 'social:linkedin'], ['https://news.ycombinator.com/item?id=1', '', 'social:hn'],
    ['https://blog.example.com/post', '', 'site:blog.example.com'], ['', '', 'direct'],
  ];
  for (const [r, q, want] of cases) { assert.equal(classify(r, q, own), want, r); assert.match(want, SOURCE_KEY); }
});
test('ad and link tags win over the referrer', () => {
  assert.equal(classify('https://www.google.com/', '?ref=g-runway', own), 'ad:g-runway');
  assert.equal(classify('https://www.google.com/', '?gclid=abc', own), 'ad:google');
  assert.equal(classify('', '?ref=badge', own), 'ref:badge');
  assert.equal(classify('', '?utm_source=chatgpt.com', own), 'ai:chatgpt'); // ChatGPT tags the links it cites
  assert.equal(classify('', '?utm_source=newsletter', own), 'ref:newsletter');
  assert.equal(classify('', '?ref=<script>', own), 'direct', 'junk tags are ignored');
});
test('moving between our own pages is not an arrival', () => {
  assert.equal(classify('https://www.monthwick.cv/tools', '', own), null);
  assert.equal(classify('https://monthwick.cv/', '', own), null);
});
