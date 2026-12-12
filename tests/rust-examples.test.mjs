// The Rust page's examples. The parsing is always checked; compiling every example takes minutes, so it runs only when asked:
//   RUST_EXAMPLES=1 node --test sites/quickref/tests/rust-examples.test.mjs      (needs rustup with the toolchains named below)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseBlocks, expectedOutput, errorCodes } from '../scripts/check-rust-examples.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), page = path.join(root, 'content/programming/rust.md');

test('the checker reads block tags, expected output and error codes', () => {
  const md = 'x\n```rust\nfn main() {}\n// Output: a\n// Output:   b \n```\n```rust compile_fail\nlet x = 1; x = 2; // error[E0384]\n```\n```rust since=1.88 edition=2024 no_run\nfn main() {}\n```\n```bash\nls\n```\n```rust ignore\nnope\n```';
  const b = parseBlocks(md); assert.equal(b.length, 4);
  assert.equal(expectedOutput(b[0].code), 'a\n  b '); assert.equal(expectedOutput(b[1].code), null);
  assert.equal(b[1].compileFail, true); assert.deepEqual(errorCodes(b[1].code), ['E0384']);
  assert.equal(b[2].since, '1.88'); assert.equal(b[2].edition, '2024'); assert.equal(b[2].noRun, true); assert.equal(b[3].ignore, true);
  assert.equal(b[0].line, 3, 'the line of the first code line, for error messages');
});
test('the Rust page keeps its examples: most blocks are checked, none use a tag the highlighter cannot read, and the fragments left unchecked are few', () => {
  const md = readFileSync(page, 'utf8'), blocks = parseBlocks(md);
  assert.ok(blocks.length >= 60, `${blocks.length} Rust blocks`);
  assert.equal((md.match(/^```rust,/gm) ?? []).length, 0, 'a comma after "rust" stops the site from colouring the code: put tags after a space');
  assert.ok(blocks.filter(b => b.ignore).length <= 10, 'too many unchecked examples');
  assert.ok(blocks.filter(b => b.compileFail).length >= 4 && blocks.filter(b => expectedOutput(b.code) !== null).length >= 40, 'the page should show errors, and check printed output');
  assert.match(md, /^categories: \["programming"\]$/m); assert.match(md, /^title: "Rust"$/m);
});
test('every example compiles and runs (set RUST_EXAMPLES=1: slow)', { skip: process.env.RUST_EXAMPLES !== '1' && 'set RUST_EXAMPLES=1 to compile every example', timeout: 1800000 }, () => {
  const r = spawnSync('node', [path.join(root, 'scripts/check-rust-examples.mjs'), page, '--toolchains', process.env.RUST_TOOLCHAINS ?? 'stable'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  assert.equal(r.status, 0, r.stdout.slice(-3000));
});
