---
title: Option, Result and runtime failures
description: Handle missing values and expression failures with Option, Result and attempt.
---

Use `Option<T>` to represent the presence or absence of a value and `Result<T, E>` when the caller also needs a reason for failure. The type `T` describes a successful value and `E` describes an error. The `attempt` operation in `std:runtime` can capture failures such as division by zero while evaluating an expression.

## Choosing between Option and Result

Index 0 is a valid search result. Returning it in `Some` distinguishes a match at the first position from a miss, represented by `None`.

| Question | Type | Variants |
| --- | --- | --- |
| Where did the search match? | `Option<i64>` | `Some { value: 0 }` / `None {}` |
| What was the first value, or why was it missing? | `Result<i64, string>` | `Ok { value: 42 }` / `Err { error: "empty" }` |

`std:option` and `std:result` provide generic enums. The [first-element example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/option_result.ceru) turns `None` from an empty array into `Err` in the caller.

## Extracting a value with binding-else

A `binding-else` statement names the value inside a matching variant. A different variant takes the `else` branch.

Every path through `else` must exit with `return` or, inside a loop, `break` or `continue`. To give different messages for invalid text and numbers outside the allowed range, write a [`match` arm](/en/reference/enums-match/) for each variant.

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

For `"8"` and `"3"`, the loop adds `n` to the total. For `"pending"`, parsing returns `InvalidFormat`, so `continue` moves to the next item. The program prints `11`.

## Propagating failure from a declaration

Inside a function, write the success type explicitly in a declaration and put `?` after the expression on the right. For `Some` or `Ok`, Cerune unpacks the value and proceeds to the next statement. For `None` or `Err`, the function immediately returns that outcome to its caller. For `Result`, the expression and the enclosing function must use the same error type.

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

When the separator is present, the declaration unpacks a [`(string, string)` tuple](/en/reference/tuples/) from the `Some` returned by `split::once`. The `_` pattern discards the first string. The function measures the byte length of the second string, `text`.

| Input | Output | Why |
| --- | --- | --- |
| `id=42` | `Some{value: 2}` | `42` takes two bytes. |
| `id=` | `Some{value: 0}` | The value is an empty string. |
| `id` | `None{}` | The separator is missing. |

[Calls registered with `defer`](/en/reference/control-flow/) also run on an early return via `?`.

To pass an error back to the caller, [port.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/port.ceru) uses `n: i64 = decimal(text)?;`. An `Ok` supplies `n`. An `Err` returns immediately with the same error. [Rules for `?` and `binding-else`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/error-handling.en.md)

## Identifying which operation failed

When several operations can return `None`, using `binding-else` on each one lets you report a reason specific to the operation that failed.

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

Both `bytes::read_le` and `str::slice` return an `Option`. On `None`, this example prints the reason and returns. In a loop, [total.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/total.ceru) uses `continue` to skip an invalid entry.

## Capturing runtime failures with attempt

The `attempt::<T>` operation in `std:runtime` evaluates a supported expression and returns a `Result<T, Stop>`. A successful evaluation gives `Ok` with the value. A captured failure gives `Err` with its reason and location.

Integer division by zero normally stops execution. [This example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/runtime_capture.ceru) imports `std:runtime` as `rt` and matches the result of `rt::attempt::<i64>(divide(8, 0))`.

```sh
cerune run examples/runtime_capture.ceru
```

```text
4
division-by-zero
continued
```

```text
divide(8, 2) → Ok  → 4
divide(8, 0) → Err → division-by-zero
                     ↓
                  continued
```

The `rt::Stop` in `Err` carries the reason, NodeId, SourceId and UTF-8 byte range of `n / d` inside `divide`. Earlier output and completed updates remain visible.

[Supported expressions and diagnostics](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/runtime-diagnostics.en.md) · [enum / match](/en/reference/enums-match/)

## Numeric conversion failures and replay in the development build

You can run the [numeric conversion example](https://github.com/Cerune-Lang/Cerune/blob/master/examples/runtime_float.ceru) with `cerune run examples/runtime_float.ceru` on the published v0.13.0 compiler. Its last three conversions test whether `f32` can represent each value exactly.

```cerune
show::<f32>(rt::attempt::<f32>(f32(0.5)));
show::<f32>(rt::attempt::<f32>(f32(0.0 / 0.0)));
show::<f32>(rt::attempt::<f32>(f32(16777217)));
print("continued");
```

| Input | Result and reason |
| --- | --- |
| `0.5` | One half has an exact `f32` representation, so the result is `0.5` |
| `0.0 / 0.0` | Floating-point zero divided by zero gives NaN (not a number). Cerune reports `conversion-nan` when converting NaN from `f64` to `f32` |
| `16777217` | The next `f32` above `16777216` is `16777218`. The integer in between has no exact representation, so the result is `conversion-inexact` |

`attempt` returns each conversion failure as an `Err`. The `show` function prints the reason and returns to the caller, so execution reaches `print("continued")`.

**Use the v0.14.0 development build to save and replay the complete example.** The development compiler may still report `0.13.0` for `--version`. [Get the development source](/en/examples/preview/#run-the-development-compiler-from-source) and run these commands from the directory containing `Cargo.toml`. Choose new filenames for `-o`. The `--include-sources` option stores the full source text in each file.

```sh
cargo run --locked --bin cerune -- run examples/runtime_float.ceru
cargo run --locked --bin cerune -- build ir examples/runtime_float.ceru --include-sources -o float.ir.json
cargo run --locked --bin cerune -- build vm examples/runtime_float.ceru --include-sources -o float.vm.json
cargo run --locked --bin cerune -- run-image ir float.ir.json
cargo run --locked --bin cerune -- run-image vm float.vm.json
```

Running the source, the saved IR and the saved VM bytecode gives the same last four lines.

```text
0.5
conversion-nan
conversion-inexact
continued
```
