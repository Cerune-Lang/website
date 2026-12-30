---
title: Execution traces and runtime diagnostics
description: Use recorded calls, branches and source locations to identify the expression that stopped a program and the call that led to it.
---

An **execution trace** records events such as function calls and branch decisions in the order they occur. A **runtime diagnostic** identifies the cause of a stop and its source location. When the same expression runs several times, the trace lets you identify the call that led to the stop.

## Events and source locations

In Cerune v0.13.0, give `--trace` a new file name to [record events in JSON Lines format](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/observability.en.md). Each event takes one line. The final line gives the recording status.

- Sequence numbers in `seq` start at 1. The event `call` marks a function call, `branch` records a branch decision, `return` marks a return from a function and `stop` marks a runtime failure.
- The `file` field identifies a source file. The positions `start` and `end` count UTF-8 bytes from zero and cover the range from `start` up to but excluding `end`. Keep a copy of the source with its original line endings to interpret these positions.
- The `debug-trace` command reads a saved trace and shows the selected event and active calls. You can inspect the same recording repeatedly.

## Example recording

The function `per_box` divides a total by a box count. Call it twice to see which call causes the stop. Save `batches.ceru` in a fresh working directory. Use `--diagnostic-format runtime-v1` to print the reason and source location.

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

The diagnostic on standard error identifies the expression that attempted to divide by zero. The exit code for this example is 1.

```text
cerune: runtime-v1 code=division-by-zero node=1 bytes=55..68
```

The byte range of `items / boxes` is `55..68` with LF line endings and `56..69` with CRLF.

### Stop location and caller

```sh
cerune debug-trace batches.jsonl
cerune debug-trace batches.jsonl --event 3
```

By default, `debug-trace` selects the `stop` event if present, otherwise the last event, and returns JSON. In this example, `event.code` is `division-by-zero`. The `calls` list still holds the call to `per_box` at event 3. Use `--event 3` to select that call.

| `seq` | `event.event` | What happened |
| ---: | --- | --- |
| 1 | `call` | Call `per_box(12, 3)` |
| 2 | `return` | Return 4 |
| 3 | `call` | Call `per_box(8, 0)` |
| 4 | `stop` | Stop at `items / boxes` |

With LF line endings, event 3 has `event.start` 102 and `event.end` 115. Those bytes identify the second call as the one that supplied zero. The field `recording: "complete"` means Cerune recorded all events up to the stop.

### Comparing execution routes

Each command runs the same source and creates a new recording. Run them one at a time.

```sh
cerune run-mir batches.ceru --diagnostic-format runtime-v1 --trace mir.jsonl
cerune run-mir batches.ceru --ssa --diagnostic-format runtime-v1 --trace ssa.jsonl
cerune run-vm batches.ceru --diagnostic-format runtime-v1 --trace vm.jsonl
```

Each prints `4` and stops at the same expression. Change `per_box(8, 0)` to `per_box(8, 2)` and run `cerune run batches.ceru`. The output is now `4`, `4`, then `done`.
