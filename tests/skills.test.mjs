// The Skill Format (K-4 to K-10, K-22) as a test: every skill page has the front matter an agent file needs, stays within the
// limits of the Agent Skills format, has its sections in order, and every step has an output and a guard.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const files = readdirSync(new URL('content/skills/', root)).filter(f => f.endsWith('.md') && f !== '_index.md');
const skills = files.map(f => { const text = readFileSync(new URL(`content/skills/${f}`, root), 'utf8'); return { file: f, text, fm: text.match(/^---\n([\s\S]*?)\n---/)[1], body: text.replace(/^---[\s\S]*?---\n/, '') }; });
const field = (fm, key) => (fm.match(new RegExp(`^${key}: "?(.*?)"?$`, 'm')) ?? [])[1];

test('there are skills to check', () => assert.ok(skills.length >= 10));
for (const s of skills) {
  test(`${s.file}: front matter and limits of the skill file`, () => {
    assert.match(s.fm, /^outputs: \["HTML", "Markdown", "Skill"\]/m, 'K-22: three outputs');
    for (const key of ['title', 'name', 'date', 'description', 'skill_description', 'categories', 'tags']) assert.match(s.fm, new RegExp(`^${key}:`, 'm'), `K-22: lacks ${key}`);
    assert.match(s.fm, /^categories: \["skills"\]/m);
    assert.match(s.fm, /^tags: \[.*"skill"/m, 'K-22: tags include skill');
    assert.match(field(s.fm, 'name'), /^[a-z0-9-]{1,64}$/, 'K-4: name');
    const desc = field(s.fm, 'skill_description');
    assert.ok(desc.length > 0 && desc.length <= 1024, `K-5: description is ${desc.length} characters`);
    assert.ok(!/[<>]/.test(desc), 'K-5: no angle brackets in the description');
    assert.ok(s.text.split('\n').length < 500, `K-6: ${s.text.split('\n').length} lines`);
  });
  test(`${s.file}: a personal skill is titled "<Site or tool>: <Job>", a general one is not (K-3, K-22)`, () => {
    const personal = /^tags: \[.*"personal"/m.test(s.fm), title = field(s.fm, 'title');
    if (personal) assert.match(title, /^[A-Za-z][\w ]*: \S/, 'a personal skill needs "Site: Job" as its title');
    else assert.doesNotMatch(title, /^[A-Za-z][\w ]*: \S/, 'a "Site: Job" title needs the personal tag');
  });
  test(`${s.file}: sections in order, agent section before the Quick Reference`, () => {
    const order = ['## Overview', '## Before You Begin', '## The Steps', '## If an AI Agent Runs This Skill', '## Quick Reference', '## See Also'];
    const at = order.map(h => s.body.indexOf(`\n${h}\n`));
    order.forEach((h, i) => assert.ok(at[i] >= 0, `K-7: lacks "${h}"`));
    for (let i = 1; i < at.length; i++) assert.ok(at[i] > at[i - 1], `K-7: "${order[i]}" is out of order`);
  });
  test(`${s.file}: steps are numbered from 0, no more than 12, each with an output and a guard`, () => {
    const steps = [...s.body.matchAll(/^### (\d+)\. (.+)$/gm)];
    assert.ok(steps.length > 0 && steps.length <= 12, `K-9: ${steps.length} steps`);
    assert.deepEqual(steps.map(m => Number(m[1])), steps.map((_, i) => i), 'K-9: numbered from 0 in order');
    const sections = s.body.split(/^### \d+\. /m).slice(1);
    sections.forEach((sec, i) => { assert.match(sec, /\*\*Output:\*\*/, `K-10: step ${i} lacks an Output`); assert.match(sec, /\*\*Guard:\*\*/, `K-10: step ${i} lacks a Guard`); });
  });
}
