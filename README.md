[![bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc) [![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/lih186452-droid/makefun-brackets/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc) [![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/lih186452-droid/makefun-brackets/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)

# Balanced brackets

`main.ts` checks each LF-terminated line independently. An empty line passes. The line `([)]` fails because the first closing bracket must be `]`.

## Run

The grader runs `node main.ts` on Node.js 22. It reads the only `.in` file in `/input` and writes the matching `.out` file in `/output`. No dependencies are required.

```sh
printf '([])\n([)]\n\n' > /tmp/sample.in
INPUT_FILE=/tmp/sample.in OUTPUT_FILE=/tmp/sample.out node main.ts
cat /tmp/sample.out
```

The three answers are `true`, `false`, and `true`, each followed by LF.

## How it works

The scanner reads raw UTF-8 bytes once. Only LF and the six ASCII brackets affect the result, even inside quotes. Each opener pushes its expected closer onto a 10,800-byte stack. A mismatch invalidates the line. At LF the scanner records whether the line stayed valid and the stack is empty, then resets both.

Runtime is linear in file size. Alongside the input and stack, the program reserves 3 MB for 500,000 answers of up to six bytes each. It writes the filled portion once.

## Tests

Run `node test.mjs` with the supplied kit at `../u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc-kit`.

Both versions matched all five public outputs byte for byte and passed 50,000 seeded random lines against a character-based reference. Other cases cover blank lines, control characters, Unicode lookalikes, quoted and escaped brackets, and depth 10,800.

Local wall times include startup on Node.js 24.22.1, one baseline run and the final retest.

| Input | Array and join | Output buffer |
| --- | ---: | ---: |
| p2, 500,000 lines | 331.1 ms | 269.0 ms |
| 12,000,000 bytes, 40,000 brackets per line | 417.7 ms | 358.3 ms |

[MIT license](LICENSE)
