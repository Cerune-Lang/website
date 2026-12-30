---
title: Values and stop reasons
description: Handle missing values and expression failures with Option, Result and attempt.
---

## Choose a return type

| Question | Type | Variants |
| --- | --- | --- |
| Where did the search match? | `Option<i64>` | `Some { value: 0 }` / `None {}` |
| What was the first value, or why was it missing? | `Result<i64, string>` | `Ok { value: 42 }` / `Err { error: "empty" }` |

`std:option` and `std:result` provide generic enums. The [first-element example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/option_result.ceru) turns `None` from an empty array into `Err` in the caller.

## Skip an unreadable entry

Add only the quantities that have been confirmed.

```cerune title="quantities.ceru"
import "std:num" as num;

mut total: i64 = 0;
for (text: in ["8", "pending", "3"]) {
    num::ParseI64::Value { value: n } = num::parse_i64(text) else {
        continue;
    };
    total = total + n;
}
print(total);
```

A `binding-else` statement gives a name to the value inside a matching variant. For `"8"` and `"3"`, the loop adds `n` to the total. For `"pending"`, parsing returns `InvalidFormat`, so `continue` moves to the next item. The program prints `11`.

Every path through `else` must exit with `return` or, inside a loop, `break` or `continue`. To give different messages for invalid text and numbers outside the allowed range, write a [`match` arm](/en/reference/enums-match/) for each variant.

## Return to the caller with ? on a miss

```cerune title="suffix.ceru"
import "std:string::split" as split;
import "std:option" as opt;

fn suffix_size(line: string) -> opt::Option<i64> {
    (_, text): (string, string) = split::once(line, "=")?;
    return opt::Option::<i64>::Some { value: byte_len(text) };
}

print(suffix_size("id=42"));
print(suffix_size("id="));
print(suffix_size("id"));
```

When a separator is present, `?` extracts the [tuple](/en/reference/tuples/) from `Some`. Write the success type `(string, string)` explicitly in the declaration. If the separator is missing, the function immediately returns `None`.

| Input | Output | Why |
| --- | --- | --- |
| `id=42` | `Some{value: 2}` | `42` takes two bytes. |
| `id=` | `Some{value: 0}` | The value is an empty string. |
| `id` | `None{}` | The separator is missing. |

[Calls registered with `defer`](/en/reference/control-flow/) also run on an early return via `?`.

## Check a name’s byte length

[packet_fields.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_fields.ceru) reads the first four bytes of a header as a little-endian integer. That number tells it how many bytes to take from `港町`.

```sh
cerune run examples/packet_fields.ceru
cerune run-vm examples/packet_fields.ceru
```

| Input | Output | Why |
| --- | --- | --- |
| Length 3 | `港` | The first character uses three bytes. |
| Length 2 | `invalid name length` | The range ends inside a character. |
| Three-byte header | `short header` | The length itself needs four bytes. |

Both `bytes::read_le` and `str::slice` return an `Option`. A `binding-else` statement gives the value in `Some` a name. On `None`, this example prints the reason and returns. In a loop, [total.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/total.ceru) uses `continue` to skip an invalid entry.

To pass an error back to the caller, [port.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/port.ceru) uses `n: i64 = decimal(text)?;`. An `Ok` supplies `n`. An `Err` returns immediately with the same error. The enclosing function must use the same error type. [Rules for `?` and `binding-else`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/error-handling.en.md)

## Continue after division by zero

```sh
cerune run examples/runtime_capture.ceru
```

```text
4
division-by-zero
continued
```

Integer division by zero normally stops execution. [This example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/runtime_capture.ceru) imports `std:runtime` as `rt` and matches the result of `rt::attempt::<i64>(divide(8, 0))`.

```text
divide(8, 2) → Ok  → 4
divide(8, 0) → Err → division-by-zero
                     ↓
                  continued
```

The `rt::Stop` in `Err` carries the reason, NodeId, SourceId and UTF-8 byte range of `n / d` inside `divide`. `attempt` handles failures in supported expressions. Earlier output and committed writes remain visible.

[Supported expressions and diagnostics](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/runtime-diagnostics.en.md) · [enum / match](/en/reference/enums-match/)
