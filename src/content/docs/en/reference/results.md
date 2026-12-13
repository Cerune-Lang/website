---
title: Values and stop reasons
description: Handle missing values and expression failures with Option, Result and attempt.
---

## Choose a return type

| Question | Type | Variants |
| --- | --- | --- |
| Where did the search match? | `Option<i64>` | `Some { value: 0 }` / `None {}` |
| What was the first value, or why was it missing? | `Result<i64, string>` | `Ok { value: 42 }` / `Err { error: "empty" }` |

`std:option` and `std:result` provide generic enums. The [first-element example](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/modules/option_result.ceru) turns `None` from an empty array into `Err` in the caller.

## Continue after division by zero

```sh
cerune run examples/runtime_capture.ceru
```

```text
4
division-by-zero
continued
```

Integer division by zero normally stops execution. [This example](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/runtime_capture.ceru) imports `std:runtime` as `rt` and matches the result of `rt::attempt::<i64>(divide(8, 0))`.

```text
divide(8, 2) → Ok  → 4
divide(8, 0) → Err → division-by-zero
                     ↓
                  continued
```

The `rt::Stop` in `Err` carries the reason, NodeId, SourceId and UTF-8 byte range of `n / d` inside `divide`. `attempt` handles failures in supported expressions. Earlier output and committed writes remain visible.

[Supported expressions and diagnostics](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/design/runtime-diagnostics.en.md) · [enum / match](/en/reference/enums-match/)
