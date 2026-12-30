---
title: Verifying execution results
description: Check execution against expected results and use differential testing to compare output, exit status, failure reasons and source locations across execution models.
---

## How it works

Before testing a language implementation, decide what to compare. You can check the content and order of the output, the exit status and the cause and location of any error.

- **Checking expected results** compares a run with a prediction from the specification or a calculation by hand.
- [Differential testing](/en/internals/components/#verification) runs the same program with the same input on multiple implementations. If one produces a different result, investigate where the difference first appears.

In [the example that added an item](/en/how/semantics/), moving an assignment changed the first price printed and left the final price unchanged. Comparing both prices in order catches this difference.

All implementations could use the same incorrect formula and agree on the wrong price. Computing an expected price independently can catch a mistake they share.

## Differential testing across four Cerune execution paths

Save `receipt.ceru` from [the runtime example](/en/how/runtime/) as UTF-8 with LF line endings. This example prints the order quantity and the price using Cerune v0.13.0.

```cerune title="receipt.ceru"
import "std:env" as env;

fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

units: i64 = env::arg_count();
print(units);
receipt: [i64] = array_copy([units, price(units)]);
print(receipt[1]);
```

The four words after `--` stand for the items in the order. We expect a quantity of `4` and a price of `2 + 4 × 3 = 14`. The receipt is a dynamic array with two `i64` elements. Under [Cerune’s array accounting rules](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/owned-arrays.en.md#L136-L150), it requires `8 × 2 = 16` bytes.

### Successful array allocation

Run the program on HIR, MIR, MIR in SSA form and the bytecode VM, in that order. Keep the input and limit the same.

```sh
cerune run receipt.ceru --array-heap-limit 16 -- tea milk bread rice
cerune run-mir receipt.ceru --array-heap-limit 16 -- tea milk bread rice
cerune run-mir receipt.ceru --ssa --array-heap-limit 16 -- tea milk bread rice
cerune run-vm receipt.ceru --array-heap-limit 16 -- tea milk bread rice
```

Each command exits with status `0` and writes two lines to standard output.

```text
4
14
```

### Array allocation failure

Lower the limit to 15 bytes. Select `runtime-v1` for a consistent diagnostic format.

```sh
cerune run receipt.ceru --array-heap-limit 15 --diagnostic-format runtime-v1 -- tea milk bread rice
cerune run-mir receipt.ceru --array-heap-limit 15 --diagnostic-format runtime-v1 -- tea milk bread rice
cerune run-mir receipt.ceru --ssa --array-heap-limit 15 --diagnostic-format runtime-v1 -- tea milk bread rice
cerune run-vm receipt.ceru --array-heap-limit 15 --diagnostic-format runtime-v1 -- tea milk bread rice
```

Each command writes `4` and a newline to standard output, then exits with status `1`. Standard error contains this line.

```text
cerune: runtime-v1 code=allocation-limit-exceeded node=118 file=1 bytes=147..180
```

The range `bytes=147..180` covers `array_copy([units, price(units)])`. Suppose just one execution path left standard output empty. Even if it stopped at the expected expression for the expected reason, it would have lost the quantity printed earlier. Preserving that output is part of the test.

## Output and exit status with and without tracing

Record the 15-byte case, then compare the output and exit status with the earlier run. Choose a fresh filename for `receipt.jsonl`.

```sh
cerune run receipt.ceru --array-heap-limit 15 --trace receipt.jsonl --diagnostic-format runtime-v1 -- tea milk bread rice
```

The quantity, diagnostic and exit status match the earlier run. The trace ends with these two lines.

```text
{"schema":"trace-v1","seq":5,"event":"stop","code":"allocation-limit-exceeded","node":118,"file":1,"start":147,"end":180}
{"schema":"trace-v1","event":"end","status":"complete"}
```

The preceding `return` event shows that `price` returned. The program **computed** the price, then stopped while storing the receipt, before it could **print** the price.

Use a fresh filename for each of the other three paths to compare their records. [Cerune’s regression tests](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/tests/execution_output_cli/trace.rs#L438-L452) show how to compare both the usual results and the traces.

## What the evidence covers

We checked a four-item order under two limits. Remove the last argument, `rice`, and try a three-item order. The price falls to 11. The receipt still stores two values, the quantity and the price, so it still needs 16 bytes.

For a program that actually submits orders, use fictional orders and recorded test responses for repeatable checks. To investigate a run that contacted a real service, start with the [existing trace](/en/how/observation/).

Return to the [guide overview](/en/how/overview/) or turn the expected output and reason for stopping into [automated project tests](/en/guide/testing/).
