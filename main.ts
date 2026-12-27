import { chmodSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'

const input = process.env.INPUT_FILE ?? '/input/' + readdirSync('/input').find(name => name.endsWith('.in'))
const output = process.env.OUTPUT_FILE ?? '/output/' + basename(input, '.in') + '.out'
const bytes = readFileSync(input)
// Reserve one slot per possible bracket so depths above 10,800 still fit.
const expected = new Uint8Array(40_000)
let depth = 0
let valid = true
// At most 500,000 lines, each producing at most six bytes.
const answers = Buffer.allocUnsafe(500_000 * 6)
let used = 0

// UTF-8 continuation bytes cannot equal LF or an ASCII bracket.
for (const byte of bytes) {
  if (byte === 10) {
    used += answers.write(valid && depth === 0 ? 'true\n' : 'false\n', used, 'ascii')
    depth = 0
    valid = true
  } else if (valid) {
    switch (byte) {
      case 40: expected[depth++] = 41; break  // ()
      case 91: expected[depth++] = 93; break  // []
      case 123: expected[depth++] = 125; break // {}
      case 41:
      case 93:
      case 125:
        valid = depth > 0 && expected[--depth] === byte
    }
  }
}

writeFileSync(output, answers.subarray(0, used), { mode: 0o644 })
chmodSync(output, 0o644) // Restore permissions masked by the process umask.
