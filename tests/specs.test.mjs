import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const specFiles = readdirSync(new URL('content/specs/', root)).filter(f => f.endsWith('.md') && f !== '_index.md');
const specs = Object.fromEntries(specFiles.map(f => [f.replace(/\.md$/, ''), read(`content/specs/${f}`)]));
const prefixOf = { 'table-spec': 'T', 'rest-api': 'R', 'kepty': 'P', 'link-tool-spec': 'S', 'spec-format': 'F', 'skill-format': 'K', 'qref-specs-article-format': 'Q', 'qref-skills-article-format': 'W', 'browser-tool-spec': 'B', 'handover-spec': 'H', 'web-app-spec': 'E', 'android-app-spec': 'A', 'compose-multiplatform-app-spec': 'M', 'ios-app-spec': 'I', 'macos-app-spec': 'O', 'windows-app-spec': 'D', 'command-line-tool-spec': 'N' };
const rulesOf = text => [...text.matchAll(/^- \*\*([RTPSFKQWBHEAMIODN])-(\d+)\.\*\*/gm)].map(m => ({ prefix: m[1], n: Number(m[2]) }));
const body = text => text.replace(/^---[\s\S]*?---\n/, '').replace(/<!--[\s\S]*?-->/g, '');

test('every spec has the front matter a spec page shows', () => {
  for (const [name, text] of Object.entries(specs)) {
    const front = text.match(/^---\n([\s\S]*?)\n---/)[1];
    for (const key of ['title', 'description', 'date', 'weight', 'spec_version', 'spec_status', 'tags']) assert.match(front, new RegExp(`^${key}:`, 'm'), `${name} lacks ${key}`);
    assert.match(front, /^spec_status: "(draft|stable|deprecated)"/m, `${name} has an unknown status`);
  }
});

test('the specs list in the order they are meant to be read', () => {
  const weights = Object.values(specs).map(t => Number(t.match(/^weight: (\d+)/m)[1]));
  assert.equal(new Set(weights).size, weights.length, 'two specs share a weight');
});

test('rules are numbered 1, 2, 3 in order, with the spec\'s own letter', () => {
  for (const [name, text] of Object.entries(specs)) {
    const rules = rulesOf(body(text));
    assert.ok(rules.length > 0, `${name} has no rules`);
    assert.ok(rules.every(r => r.prefix === prefixOf[name]), `${name} has a rule with the wrong letter`);
    assert.deepEqual(rules.map(r => r.n), rules.map((_, i) => i + 1), `${name} rules are out of order or skip a number`);
  }
});

test('checklist items are numbered in order and every one can be ticked', () => {
  for (const [name, text] of Object.entries(specs)) {
    const items = [...body(text).matchAll(/^- \[ \] C-(\d+) /gm)].map(m => Number(m[1]));
    assert.ok(items.length > 0, `${name} has no checklist`);
    assert.deepEqual(items, items.map((_, i) => i + 1), `${name} checklist is out of order`);
  }
});

test('every rule a spec mentions exists', () => {
  const count = Object.fromEntries(Object.entries(specs).map(([name, t]) => [prefixOf[name], rulesOf(body(t)).length]));
  for (const [name, text] of Object.entries(specs)) {
    // Rules inside a code block are the example of someone else's spec; only prose is checked.
    const prose = body(text).replace(/```[\s\S]*?```/g, '');
    for (const [, prefix, n] of prose.matchAll(/\b([RTPSFKQWBHEAMIODN])-(\d+)\b/g)) {
      assert.ok(Number(n) <= count[prefix], `${name} mentions ${prefix}-${n}, which does not exist`);
    }
  }
});

test('the page script and the spec layout agree on the hooks', () => {
  const app = read('themes/quickref/static/js/app.js');
  const layout = read('themes/quickref/layouts/specs/single.html');
  for (const hook of ['data-spec-rules', 'data-copy-spec-link', 'data-print-spec', 'class="spec-sheet"']) {
    assert.ok(layout.includes(hook), `the layout lacks ${hook}`);
  }
  for (const hook of ['data-spec-rules', 'data-copy-spec-link', 'data-print-spec']) assert.ok(app.includes(hook), `the script does not use ${hook}`);
  // The script turns these prefixes into links; every letter a spec uses must be one of them.
  const accepted = app.match(/\/\^\(\[([A-Z]+)\]\)-/)?.[1] ?? '';
  for (const letter of Object.values(prefixOf)) assert.ok(accepted.includes(letter), `the script does not link ${letter}- rules`);
});

test('a personal spec is titled "<Site or tool>: <Subject>" and a general one is not (Spec Format F-3, F-22)', () => {
  for (const [name, text] of Object.entries(specs)) {
    const front = text.match(/^---\n([\s\S]*?)\n---/)[1];
    const personal = /^tags: \[.*"personal"/m.test(front), title = (front.match(/^title: "(.*)"/m) ?? [])[1] ?? '';
    if (personal) assert.match(title, /^[A-Za-z][\w ]*: \S/, `${name} is personal, so its title must name the site or tool: "Site: Subject"`);
    else assert.doesNotMatch(title, /^[A-Za-z][\w ]*: \S/, `${name} has a "Site: Subject" title but is not tagged personal`);
  }
});
