import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { statSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const kit = '../u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc-kit/examples'
const dir = mkdtempSync(join(tmpdir(), 'brackets-'))
function check(name, input, expected) {
  const output = join(dir, name + '.out')
  const start = performance.now()
  execFileSync(process.execPath, ['main.ts'], {
    stdio: 'inherit',
    env: { ...process.env, INPUT_FILE: input, OUTPUT_FILE: output }
  })
  const elapsed = performance.now() - start
  assert.equal(statSync(output).mode & 0o777, 0o644)
  assert.ok(readFileSync(output).equals(expected), name)
  console.log(name, elapsed.toFixed(1), 'ms')
}
function sample(name, data, answers) {
  const input = join(dir, name + '.in')
  writeFileSync(input, data)
  check(name, input, Buffer.from(answers.join('\n') + '\n'))
}

function reference(line) {
  const stack = []
  for (const char of line) {
    if ('([{'.includes(char)) stack.push(char)
    const index = ')]}'.indexOf(char)
    if (index >= 0 && stack.pop() !== '([{'[index]) return false
  }
  return stack.length === 0
}

let seed = 617
function pick(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return Math.floor(seed * n / 2 ** 32)
}
try {
  for (const id of ['ex1-brief','ex2-brief','ex3-corners','p1-practice','p2-lines']) {
    check(id, kit + '/input/' + id + '.in', readFileSync(kit + '/reference/' + id + '.out'))
  }
  sample('blank', '\n\n\n', [true,true,true])
  const deep = '([{'.repeat(3600) + '}])'.repeat(3600)
  const edges = ['','([)]',deep,'\uFEFF\0（【❩&#40;','"("','\\]','   ',
    '(\v\f\u0085\u2028\u2029)',')','(', '']
  sample('edges', edges.join('\n') + '\n',
    [true,false,true,true,false,false,true,true,false,false,true])
  const alphabet = [...'()[]{}abc🔥＜\0\u2028  ']
  const lines = Array.from({length: 50000}, () =>
    Array.from({length: pick(65)}, () => alphabet[pick(alphabet.length)]).join(''))
  sample('fuzz', lines.join('\n') + '\n', lines.map(reference))
  const long = deep + '[]'.repeat(9200) + 'x'.repeat(960000)
  sample('limits', (long + '\n').repeat(11) + long.slice(0,-12) + '\n', Array(12).fill(true))
} finally {
  rmSync(dir, {recursive:true})
}
