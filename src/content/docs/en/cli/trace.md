---
title: Trace a failing expression
description: Use a saved recording to find which of two calls to the same function stopped the program.
---

Two calls use the same division expression. The first succeeds. The second gets zero boxes. Use a v0.13.0 execution trace to find the call that led to the failure.

## Record the output and the reason for stopping

Save `batches.ceru` in a fresh working directory. Give `--trace` a file name that does not already exist.

```cerune title="batches.ceru"
fn per_box(items: i64, boxes: i64) -> i64 {
    return items / boxes;
}

print(per_box(12, 3));
print(per_box(8, 0));
print("done");
```

```sh
cerune run batches.ceru --diagnostic-format runtime-v1 --trace batches.jsonl
```

The first result reaches standard output.

```text
4
```

The diagnostic on standard error points to the division expression. Exit code 1 is the expected outcome of this example.

```text
cerune: runtime-v1 code=division-by-zero node=1 bytes=55..68
```

Offsets count UTF-8 bytes from zero. With LF line endings, bytes 55 up to but excluding 68 contain `items / boxes`. With CRLF the range is 56 to 69, again excluding the end. The next step identifies the call that led here.

## Find the caller in the recording

```sh
cerune debug-trace batches.jsonl
cerune debug-trace batches.jsonl --event 3
```

The first command returns the last recorded event as JSON. Its `event.code` is `division-by-zero`. The `calls` list still holds the call to `per_box` at event 3. The second command selects that event.

| `seq` | `event.event` | What happened |
| ---: | --- | --- |
| 1 | `call` | Call `per_box(12, 3)` |
| 2 | `return` | Return 4 |
| 3 | `call` | Call `per_box(8, 0)` |
| 4 | `stop` | Stop at `items / boxes` |

With LF line endings, event 3 has `event.start` 102 and `event.end` 115. Reading those bytes identifies the second call as the one that supplied zero. The trace lists calls, returns and the stop. Standard output holds the printed value.

`recording: "complete"` means the recording finished. The program itself stopped early. You can run `debug-trace` repeatedly because it reads the saved events without executing the program or repeating any writes the program made.

## Compare the same source across routes

This example needs no input or external connections, so it is safe to run each route independently. Run these commands one at a time.

```sh
cerune run-mir batches.ceru --diagnostic-format runtime-v1 --trace mir.jsonl
cerune run-mir batches.ceru --ssa --diagnostic-format runtime-v1 --trace ssa.jsonl
cerune run-vm batches.ceru --diagnostic-format runtime-v1 --trace vm.jsonl
```

Each prints `4` and stops at the same expression. Now change `per_box(8, 0)` to `per_box(8, 2)` and try `cerune run batches.ceru`. The program prints `4`, `4`, then `done`. Keep a copy of the original source to interpret offsets in `batches.jsonl`.

[Recorded operations and limits](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/observability.en.md) · [Handle a failure while evaluating an expression](/en/reference/results/) · [Inspect compilation](/en/internals/overview/)
