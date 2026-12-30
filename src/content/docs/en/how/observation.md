---
title: Observability and execution traces
description: Use a trace to locate a call, a return and an expression that stopped a calculation.
---

## The general idea

Can you tell which function ran just by seeing `14`? A practical way to think about **observability** is to pair each question with the evidence that could answer it.

To recover the order of calls, record the function name and call site each time a function is called. To understand the arithmetic, look at the corresponding expression or instructions as well. [GDB tracepoints](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Tracepoints.html) are another way to collect data during a run and examine it later.

## Trace one calculation in Cerune

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

Compare the output of Cerune v0.13.0 with and without tracing. Use a [new filename](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/runtime/trace/file.rs#L479) for the recording. This example just computes a price from fixed numbers, so it is safe to run twice.

```sh
cerune run price.ceru
cerune run price.ceru --trace price.jsonl
```

Both commands print `14`. With LF line endings, `price.jsonl` contains the following three lines, one record per line.

```text
{"schema":"trace-v1","seq":1,"event":"call","function":"price","node":7,"file":0,"start":65,"end":73}
{"schema":"trace-v1","seq":2,"event":"return","function":"price","node":0,"file":0,"start":34,"end":55}
{"schema":"trace-v1","event":"end","status":"complete"}
```

| Question | Fields | Evidence in this run |
| --- | --- | --- |
| Where was the function called? | `seq=1`, `call`, `node=7` | `price(4)` on line 5 |
| Where did it return? | `seq=2`, `return`, `node=0` | `return 2 + units * 3;` on line 2 |
| Did the recording reach the end? | `end`, `status` | The recorder wrote `complete` |

`file` identifies the source file. `start` and `end` count UTF-8 bytes from zero. Reading from offset `65` up to but excluding `73` gives `price(4)`. Spaces and line endings affect these positions. Each compilation assigns its own `node` identifiers, so keep the source used for that run.

To match these events to the [intermediate representation](/en/how/ir/), use the same source file.

```sh
cerune emit-ir price.ceru
```

```text
#6 print.i64 #7 call %price@0(#8 4i64):i64
```

The trace's `node=7` points to `#7 call`. The surrounding `#6 print.i64` takes the returned value and displays it.

## Inspect the record without running the program again

```sh
cerune debug-trace price.jsonl --event 1
```

[The reader](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/debug_trace.rs) takes the saved file as input. Its `event` field shows the selected call and `calls` shows the call stack at that point. Inspection requires no change to live program values. For programs that create files or send data, start with the existing record to avoid repeating those actions.

**Does `complete` tell you that the price was printed?** Try `fail.ceru` from the [optimization chapter](/en/how/optimization/).

```sh
cerune run fail.ceru --trace failure.jsonl --diagnostic-format runtime-v1
```

The last two lines of `failure.jsonl` are these records.

```text
{"schema":"trace-v1","seq":2,"event":"stop","code":"division-by-zero","node":5,"file":0,"start":53,"end":60}
{"schema":"trace-v1","event":"end","status":"complete"}
```

The recording is complete. The calculation stopped at the division by zero reported by `stop`, leaving the price unprinted. To judge the run, compare the exit status, output and recorded reason for stopping.

Read more about [recorded events](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/runtime/trace.rs#L11-L50) and [recording limits](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/observability.en.md). Review names and data before sharing a trace and use examples suitable for publication.

Next, try [two calls to the same function](/en/cli/trace/) and find which call led to the failure.
