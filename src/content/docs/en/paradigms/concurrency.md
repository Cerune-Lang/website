---
title: Concurrency and parallelism
description: Keep several tasks in progress and run independent calculations at the same time. Learn how to collect a network result and match output positions to inputs.
sidebar:
  label: Concurrency and parallelism
---

**Concurrency** lets one task make progress before another has finished. A program can handle screen input while it waits for a network request to complete. Even a single CPU core can do this by switching between tasks.

**Parallelism** runs several computations at the same time. To identify work that can run on several CPU cores, ask which calculations need the results of earlier ones.

Consider a warehouse terminal that receives weights from a scale. Letting staff select a parcel while waiting for the next reading uses concurrency. Once several readings have arrived, workers can test their weights against a limit in parallel.

## Asynchronous receives and result collection

An asynchronous operation lets you start work and collect its result later. In Cerune v0.13.0, once a TCP connection is open, call `receive` from `std:net::tcp::task`. It returns a `Ticket` with an `id` and a `state`. If the ID is zero, check the state to see why the operation could not start. Otherwise, save the ID and call `poll(id)` on each screen timer tick.

| Result of `poll` | What the screen can do |
| --- | --- |
| `Pending` | Handle input and check again on the next tick. |
| `Cancelling` | Check again on the next tick while cancellation finishes. |
| `Ready` | Collect the result once and check the transfer status and number of bytes received. |
| `Cancelled` | Check how many bytes arrived before cancellation. |
| `Unknown`, `Unavailable` | Check the ticket ID or the availability of the network service. |

Save the parcel ID when you start the receive operation. That lets you match the reading to the parcel even if someone selects a different row in the meantime. The [asynchronous network example](/en/reference/io/#tickets-and-results-for-asynchronous-tasks) starts a local peer so you can try collecting the result.

## Dependencies and parallel execution

Each addition to a running count needs the previous count. Testing whether a parcel weighs more than 500 g is independent of every other parcel. Put the test in `mark`, which returns 1 or 0 to add to the total. Use `i32` for the input and result, a 32-bit integer type that `compute` supports in v0.13.0.

```cerune title="style_workers.ceru"
fn mark(grams: i32) -> i32 {
    if grams > 500 {
        return 1;
    }
    return 0;
}

weights: [i32; 5] = [500, 550, 700, 480, 550];
mut total: i32 = 0;
for (grams: i32 in borrow weights) {
    total = total + mark(grams);
}
print(total);
```

```sh
cerune run style_workers.ceru
```

```text
3
```

The `run` command tests one parcel at a time in the loop and prints the total. The `compute` command runs the named function at each input position. Save this JSON alongside `style_workers.ceru`. The outer array has one column per argument, and all columns must have the same length. Here the only column is `grams`.

```json title="style_workers.json"
[[500, 550, 700, 480, 550]]
```

```sh
cerune compute style_workers.ceru --function mark --input style_workers.json --workers 1
cerune compute style_workers.ceru --function mark --input style_workers.json --workers 2
```

```text
[0,1,1,0,1]
[0,1,1,0,1]
```

## Output order and execution time

The `compute` command places each result at the same position as its input. Whichever test finishes first, the first output is 0 for the 500 g parcel. With one CPU worker or two, both lines contain three ones. Their sum matches the result of `run`.

To compare times, append `--observe` and a fresh directory name to each command. In `compute.json`, `workers` records the requested worker count and `lanes` the number of elements. `cpu_ns` is the elapsed time in nanoseconds for CPU execution, including worker setup. With only five elements, setup can account for much of that time.

## Supported expressions in parallel computations

In v0.13.0, `compute` supports a subset of Cerune operations. Replacing the body of `mark` with `return if grams > 500 { 1 } else { 0 };` still gives 3 with `run`, but `compute` reports `unsupported compute operation`. The example uses an `if` statement with explicit returns. The [color mixing example](/en/guide/compute/) reads matching positions from two columns and lets you inspect the instructions generated for the GPU.
