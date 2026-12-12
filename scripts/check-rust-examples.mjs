#!/usr/bin/env node
// Checks the Rust examples in a QuickRef page: every ```rust block is compiled (and run) with each toolchain and edition, so the page cannot teach code that does not work.
//
//   node scripts/check-rust-examples.mjs [file] [--toolchains 1.100.1,stable] [--editions 2021,2024] [--jobs 2]
//
// Block tags, after "rust" and a space (```rust compile_fail): compile_fail (must NOT compile, and if the code mentions error[E0123] the compiler must report it), ignore (skipped), no_run (compiled, not run),
// since=1.88 (skipped on older toolchains), edition=2024 (only that edition). A block with #[test] is compiled with --test and its tests are run.
// A block with no fn main is wrapped in one. Lines like "// Output: text" are compared, in order, with what the program prints.
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';

export function parseBlocks(md) {
  const blocks = []; const re = /^```(rust[^\n]*)\n([\s\S]*?)\n```$/gm; let m;
  while ((m = re.exec(md))) {
    // the tags follow the language after a space, so the highlighter still sees plain "rust"
    const [, info, code] = m, tags = info.split(/[ ,]+/).slice(1).filter(Boolean), line = md.slice(0, m.index).split('\n').length + 1;
    const get = k => tags.find(t => t.startsWith(k + '='))?.split('=')[1];
    blocks.push({ line, code, compileFail: tags.includes('compile_fail'), ignore: tags.includes('ignore'), noRun: tags.includes('no_run'), since: get('since'), edition: get('edition') });
  }
  return blocks;
}
export const expectedOutput = code => { const l = code.split('\n').filter(x => /^\/\/ Output:/.test(x)).map(x => x.replace(/^\/\/ Output: ?/, '')); return l.length ? l.join('\n') : null; };
export const errorCodes = code => [...code.matchAll(/error\[(E\d{4})\]/g)].map(m => m[1]);
const versionLess = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) < (y[i] ?? 0); } return false; };
const run = (cmd, args, opts = {}) => new Promise(res => { const c = spawn(cmd, args, opts); let out = '', err = ''; const t = setTimeout(() => { c.kill('SIGKILL'); err += '\n[timed out]'; }, opts.timeout ?? 60000); c.stdout.on('data', d => out += d); c.stderr.on('data', d => err += d); c.on('close', code => { clearTimeout(t); res({ code, out, err }); }); c.on('error', e => { clearTimeout(t); res({ code: -1, out, err: String(e) }); }); });
const PRELUDE = '#![allow(unused, dead_code, unused_variables, unused_mut, unreachable_code, irrefutable_let_patterns, static_mut_refs)]\n';

export async function checkBlock(block, toolchain, edition, dir, version) {
  const tag = `${toolchain} ed.${edition}`, isTest = /#\[test\]/.test(block.code), hasMain = /\bfn main\s*\(/.test(block.code);
  const src = PRELUDE + (isTest || hasMain ? block.code : `fn main() {\n${block.code}\n}\n`), file = path.join(dir, `b${block.line}-${edition}.rs`), exe = file.replace(/\.rs$/, '');
  writeFileSync(file, src);
  const c = await run('rustup', ['run', toolchain, 'rustc', '--edition', edition, ...(isTest ? ['--test'] : []), '-o', exe, file]);
  if (block.compileFail) {
    if (c.code === 0) return { ok: false, tag, why: 'it compiled, but the page says it should not' };
    const want = errorCodes(block.code), missing = want.filter(e => !c.err.includes(`error[${e}]`));
    return missing.length ? { ok: false, tag, why: `it failed, but not with ${missing.join(', ')}:\n${c.err.split('\n').filter(l => /^error/.test(l)).slice(0, 4).join('\n')}` } : { ok: true, tag };
  }
  if (c.code !== 0) return { ok: false, tag, why: 'it does not compile:\n' + c.err.split('\n').slice(0, 14).join('\n') };
  if (block.noRun) return { ok: true, tag };
  const r = await run(exe, [], { timeout: 20000 });
  if (r.code !== 0) return { ok: false, tag, why: `it exited with ${r.code}:\n${(r.err || r.out).split('\n').slice(0, 8).join('\n')}` };
  const want = expectedOutput(block.code);
  if (want !== null && !isTest) { const got = r.out.replace(/\n$/, ''); if (got !== want) { const g = got.split('\n'), w = want.split('\n'), i = w.findIndex((x, k) => x !== g[k]); return { ok: false, tag, why: `the output differs at line ${(i < 0 ? Math.min(w.length, g.length) : i) + 1}:\n  page says: ${JSON.stringify(w[i < 0 ? g.length : i])}\n  program printed: ${JSON.stringify(g[i < 0 ? w.length : i])}` }; } }
  return { ok: true, tag };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
  const file = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--')) ?? 'content/programming/rust.md';
  const toolchains = opt('toolchains', '1.100.1,stable').split(','), editions = opt('editions', '2021,2024').split(','), jobs = Number(opt('jobs', '2'));
  const blocks = parseBlocks(readFileSync(file, 'utf8')), dir = mkdtempSync(path.join(tmpdir(), 'rust-ex-'));
  const versions = {}; for (const t of toolchains) versions[t] = ((await run('rustup', ['run', t, 'rustc', '--version'])).out.match(/rustc (\d+\.\d+\.\d+)/) ?? [])[1] ?? '0.0.0';
  const todo = []; let skipped = 0;
  for (const b of blocks) { if (b.ignore) { skipped++; continue; } for (const t of toolchains) for (const e of editions) { if ((b.since && versionLess(versions[t], b.since)) || (b.edition && b.edition !== e)) continue; todo.push([b, t, e]); } }
  const failures = []; let next = 0, done = 0;
  await Promise.all(Array.from({ length: jobs }, async () => { while (next < todo.length) { const [b, t, e] = todo[next++]; const r = await checkBlock(b, t, e, dir, versions[t]); done++; if (!r.ok) failures.push({ line: b.line, ...r }); } }));
  rmSync(dir, { recursive: true, force: true });
  console.log(`${file}: ${blocks.length} rust blocks (${skipped} ignored), ${todo.length} checks on ${toolchains.map(t => `${t} = ${versions[t]}`).join(', ')}, editions ${editions.join(' and ')}`);
  if (failures.length) { for (const f of failures.sort((a, b) => a.line - b.line)) console.log(`\nLINE ${f.line} (${f.tag}): ${f.why}`); console.log(`\n${failures.length} FAILED`); process.exit(1); }
  console.log('ALL PASSED');
}
