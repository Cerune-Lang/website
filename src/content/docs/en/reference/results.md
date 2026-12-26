---
title: Values and stop reasons
description: Handle missing values and expression failures with Option, Result and attempt.
---

## Choose a return type

| Question | Type | Variants |
| --- | --- | --- |
| Where did the search match? | `Option<i64>` | `Some { value: 0 }` / `None {}` |
| What was the first value, or why was it missing? | `Result<i64, string>` | `Ok { value: 42 }` / `Err { error: "empty" }` |

`std:option` and `std:result` provide generic enums. The [first-element example](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/modules/option_result.ceru) turns `None` from an empty array into `Err` in the caller.

## Check a name’s byte length

[packet_fields.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/packet_fields.ceru) reads the first four bytes of a header as a little-endian integer. That number tells it how many bytes to take from `港町`.

```sh
cerune run examples/packet_fields.ceru
cerune run-vm examples/packet_fields.ceru
```

| Input | Output | Why |
| --- | --- | --- |
| Length 3 | `港` | The first character uses three bytes. |
| Length 2 | `invalid name length` | The range ends inside a character. |
| Three-byte header | `short header` | The length itself needs four bytes. |

Both `bytes::read_le` and `str::slice` return an `Option`. A `binding-else` statement gives the value in `Some` a name. On `None`, this example prints the reason and returns. In a loop, [total.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/modules/total.ceru) uses `continue` to skip an invalid entry.

To pass an error back to the caller, [port.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/modules/port.ceru) uses `n: i64 = decimal(text)?;`. An `Ok` supplies `n`. An `Err` returns immediately with the same error. [Rules for `?` and `binding-else`](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/design/error-handling.en.md)

## Continue after division by zero

```sh
cerune run examples/runtime_capture.ceru
```

```text
4
division-by-zero
continued
```

Integer division by zero normally stops execution. [This example](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/runtime_capture.ceru) imports `std:runtime` as `rt` and matches the result of `rt::attempt::<i64>(divide(8, 0))`.

```text
divide(8, 2) → Ok  → 4
divide(8, 0) → Err → division-by-zero
                     ↓
                  continued
```

The `rt::Stop` in `Err` carries the reason, NodeId, SourceId and UTF-8 byte range of `n / d` inside `divide`. `attempt` handles failures in supported expressions. Earlier output and committed writes remain visible.

[Supported expressions and diagnostics](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/design/runtime-diagnostics.en.md) · [enum / match](/en/reference/enums-match/)
