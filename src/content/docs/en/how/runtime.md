---
title: What the runtime does
description: Pass item names as arguments and store the count and total in an array. Reduce the array budget by one byte and see what prints and where execution stops.
---

## How it works

Let’s use the price function to prepare a receipt. The program takes item names, records the count and price, then displays the result. The [runtime](/en/internals/components/#runtime) provides services such as memory allocation and I/O while the program runs.

| Program operation | Example of runtime support |
| --- | --- |
| Read item names | Make the arguments supplied at startup available to the program. |
| Record the count and price in an array | Allocate memory for the elements and release it when the program finishes using it. |
| Display the price | Convert the integer to text and write it to standard output. |

Languages and implementations differ in how they handle a failed allocation. Some return an error that the caller can handle. Others report the cause and location and stop execution.

## The runtime in Cerune v0.13.0

Pass the item count to the `price` function from [Execution models](/en/how/execution/). Save this example as `receipt.ceru` in UTF-8 with LF line endings so the byte offsets will match the diagnostic below.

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

### Program arguments and standard output

Using the [released compiler](/en/guide/getting-started/), supply four item names after `--`. The function [`env::arg_count()`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/env.ceru) counts these four arguments, and the first `print` displays the count. Each command uses the `runtime-v1` diagnostic format so we can see where execution stops if an error occurs.

```sh
cerune run receipt.ceru --array-heap-limit 16 --diagnostic-format runtime-v1 -- tea milk bread rice
```

The `array_copy` call copies the count and price into a dynamic array. The count `4` goes into `receipt[0]` and the total `14` goes into `receipt[1]`. Standard output contains two lines.

```text
4
14
```

### Array capacity and failure location

The `--array-heap-limit` option sets a byte limit on the [total space allocated for dynamic array elements](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/runtime/array_heap.rs). This array needs exactly 16 bytes for two `i64` values of 8 bytes each.

Keep the limit at 16 bytes and change `run` to `run-vm` to try the program on the virtual machine.

```sh
cerune run-vm receipt.ceru --array-heap-limit 16 --diagnostic-format runtime-v1 -- tea milk bread rice
```

The VM also prints `4` and `14`. Now change just the limit to 15 bytes.

```sh
cerune run-vm receipt.ceru --array-heap-limit 15 --diagnostic-format runtime-v1 -- tea milk bread rice
```

The first `4` remains on standard output. The `array_copy` call exceeds the limit, so execution stops before the second `print`. Cerune writes this diagnostic to standard error.

```text
cerune: runtime-v1 code=allocation-limit-exceeded node=118 file=1 bytes=147..180
```

In `bytes=147..180`, offsets start at zero and the range includes byte 147 up to, but excluding, byte 180. The expression in that range is `array_copy([units, price(units)])`.

Next, use [execution traces](/en/how/observation/) to locate the call and the return in the source.
