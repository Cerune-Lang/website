---
title: Concurrency and parallelism
description: Handle input while waiting for a scale and test five parcel weights on the CPU with one worker and two workers.
sidebar:
  label: Concurrency and parallelism
---

A warehouse terminal receives weights from a scale. While waiting for the next reading, staff select parcels from the list and print labels. Once five readings arrive, the terminal can check which parcels weigh more than 500 g.

| Goal | Approach | Question for this example |
| --- | --- | --- |
| Make progress on several tasks over time | Concurrency | Can the screen handle input while waiting for data? |
| Run independent calculations at the same time | Parallelism | Can we read the results in input order when several workers run the tests? |

## Handle input while waiting for a reading

Suppose the scale sends readings over TCP. In Cerune v0.13.0, after connecting, start a receive operation with `receive` from `std:net::tcp::task` and save its ticket ID. Each time the screen timer fires, pass the ID to `poll` to check for a result.

| Example result from `poll` | What the screen can do |
| --- | --- |
| `Pending` | Handle input and check again on the next timer tick. |
| `Ready` | Collect the result once, then check the status and the number of bytes received. |
| `Cancelled` | Check how many bytes arrived before cancellation. |

Save the parcel ID with the ticket when you start receiving data. That way you can match the reading to the right parcel even if staff select a different row. The [asynchronous network example](/en/reference/io/#keep-handling-input-during-a-request) starts a local peer so you can try sending and receiving data.

## Isolate the calculation for one parcel

In the [counting loop](/en/paradigms/overview/) each update needs the previous count. But you can check whether 550 g exceeds the limit independently of the preceding parcel. Write a function called `mark` that returns 1 or 0 for one parcel. Use `i32` for the weight and result, a 32-bit integer type supported by `compute` in v0.13.0.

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

The `run` command tests one parcel at a time in the loop and prints the total. Now call the same `mark` function with `compute`. Save this JSON alongside `style_workers.ceru`. The outer array holds one column per argument. Here the only column is `grams`.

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

The `compute` command runs the named function at each input position and puts the result at the same position in the output. With one CPU worker or two, the first value is 0 for the 500 g parcel. Both lines contain three ones, matching the total from `run`.

## What the output tells you

The two lines show the test results and their order. To compare elapsed times, append `--observe` followed by a fresh directory name to each command. In `compute.json`, `workers` gives the worker count, `lanes` the number of elements tested and `cpu_ns` the CPU calculation time in nanoseconds. For just five elements, the time spent starting workers can matter.

In v0.13.0, replacing the body of `mark` with `return if grams > 500 { 1 } else { 0 };` still gives 3 with `run`, but `compute` reports `unsupported compute operation`. The example uses an `if` statement with explicit returns. The [color mixing example](/en/guide/compute/) reads matching positions from two columns and lets you inspect the [instructions generated for the GPU](/en/internals/components/#gpu).
