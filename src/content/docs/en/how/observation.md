---
title: Observability and execution traces
description: Use a trace to locate a call, a return and an expression that stopped a calculation.
---

## How it works

**Observability** describes how much you can learn about a program’s internal activity from evidence such as output and records.

A [trace](/en/internals/components/#trace) records events in the order they occur. For example, recording the function name and call site at each call lets you reconstruct the order of calls. To understand the arithmetic, look at the corresponding expression or instructions as well. [GDB tracepoints](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Tracepoints.html) are another way to collect data during a run and examine it later.

## Cerune traces and source locations

The following program prints a price of `14`. Use the trace to find the function that computed it and the line that called that function.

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

`file` identifies the source file. `start` and `end` count UTF-8 bytes from zero. Reading from offset `65` up to but excluding `73` gives `price(4)`. Spaces and line endings affect these positions. The `node` field holds a [node identifier](/en/internals/components/#node-id) assigned during compilation. Keep the source used for that run.

To match these events to the [intermediate representation](/en/how/ir/), use the same source file.

```sh
cerune emit-ir price.ceru
```

```text
#6 print.i64 #7 call %price@0(#8 4i64):i64
```

The trace's `node=7` points to `#7 call`. The surrounding `#6 print.i64` takes the returned value and displays it.

## Reviewing an existing trace

```sh
cerune debug-trace price.jsonl --event 1
```

[The reader](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/debug_trace.rs) takes the saved file as input. Its `event` field shows the selected call and `calls` shows the **call stack**, the sequence of calls that have yet to return at that point. For programs that create files or send data, start with the existing record to avoid repeating those actions.

## Trace completion and program failure

What does `complete` mean? Use the version of `fail.ceru` with `return 2 + units * (1 / 0);` from the [constant folding example](/en/how/optimization/).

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

Try [two calls to the same function](/en/cli/trace/) to see which call led to a failure.

Next, [verify execution results](/en/how/verification/) by comparing the output, stop reason and source location across four ways of running the same program.
