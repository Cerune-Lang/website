---
title: Standard modules
description: Find the right module for a task among the 51 standard modules bundled with Cerune v0.13.0.
---

Put a module name from the tables in quotes after `import`. Use the alias after `as` to refer to its functions and constants. Each module link opens the Cerune source bundled with v0.13.0.

## Read a shelf number from a label

```cerune title="label.ceru"
import "std:string::edit" as edit;
import "std:num" as num;
import "std:num::range" as field;

fn main() -> void {
    label: = edit::trim_ascii("  shelf=007  ");
    print(label);
    num::ParseI64::Value { value: shelf } = field::parse_i64(label, 6, 9) else {
        print("bad label");
        return;
    };
    print(shelf);
}
```

```sh
cerune run label.ceru
```

```text
shelf=007
7
```

After `edit::trim_ascii` removes the surrounding spaces, `shelf=` takes the first six bytes. The call to `field::parse_i64` reads `007` from byte 6 up to but excluding byte 9. Change the digits to `A07` and the `else` block prints `bad label`.

Run `cerune emit-sources label.ceru` to see the text and origin of the standard modules loaded for this program.

## Text and bytes

[Work with strings](/en/reference/strings/) · [Read a file name and binary data](/en/reference/bytes/)

| Module | Use it to |
| --- | --- |
| [`std:string`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/string.ceru) | Count Unicode scalars, find byte offsets and slice strings |
| [`std:string::split`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/string_split.ceru) | Split once, or get the first separator’s start and end offsets with `range` |
| [`std:string::edit`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/string_edit.ceru) | Trim ASCII whitespace or replace all occurrences of a substring |
| [`std:string::order`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/string_order.ceru) | Compare strings in UTF-8 byte order |
| [`std:ascii`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/ascii.ceru) | Use byte constants such as `LF`, `SPACE` and `ZERO` |
| [`std:bytes`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/bytes.ceru) | Search bytes and decode or encode little-endian integers |
| [`std:bytes::units`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/bytes_units.ceru) | Convert sizes using constants such as `BYTES_PER_KIB` |
| [`std:path`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/path.ceru) | Choose the separators and extract a file name or extension from text |

## Numbers and units

[Try the math and random examples](/en/reference/math/)

| Module | Use it to |
| --- | --- |
| [`std:num`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num.ceru) | Parse a decimal integer and distinguish bad syntax from a value outside its range |
| [`std:num::range`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num_range.ceru) | Parse a byte range within a string as `i64` or `u64` |
| [`std:num::limits`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num_limits.ceru) | Look up integer minima, maxima and bit widths |
| [`std:num::float`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num_float.ceru) | Read decimal text as `f32` or `f64` |
| [`std:num::float::limits`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num_float_limits.ceru) | Look up precision and the smallest positive normal value |
| [`std:num::format`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num_format.ceru) | Format integers as decimal or hexadecimal strings |
| [`std:math`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/math.ceru) | Find a minimum, maximum, sum or integer square root |
| [`std:math::constants`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/math_constants.ceru) | Use constants such as π at `f32` or `f64` precision |
| [`std:random`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/random.ceru) | Compute the next pseudorandom number from a seed |
| [`std:time::units`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/time_units.ceru) | Convert between seconds, milliseconds, nanoseconds and other time units |

## Working with arrays

[Work with repeated values](/en/reference/collections/)

| Module | Use it to |
| --- | --- |
| [`std:collections`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections.ceru) | Get an item by index, find the first occurrence or locate a lower bound |
| [`std:collections::search`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_search.ceru) | Locate a subsequence or the first or last item matching a predicate |
| [`std:collections::select`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_select.ceru) | Collect the indices of every matching item |
| [`std:collections::ordered`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_ordered.ceru) | Find the range of equal values in ascending order |
| [`std:collections::sort`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_sort.ceru) | Sort indices while preserving the order of ties |
| [`std:collections::fifo`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_fifo.ceru) | Plan the next write or read in a bounded queue |

### Examples for the v0.14.0 development build

- In `std:collections::transform`, [use `map` and `fold` to total weights](/en/examples/preview/#weigh-a-shipment-two-ways) or [select parcels with `filter`, `any` and `all`](/en/reference/development/#select-parcels-by-weight).
- [Check stock with `std:collections::map` and `std:collections::set`](/en/reference/development/#look-up-stock-by-warehouse-id). A map holds the number of stock movements per warehouse. A set lists the warehouses with records.

## Results, checks and timing

[Check values and elapsed time](/en/guide/testing/) · [Handle a failure](/en/reference/results/)

| Module | Use it to |
| --- | --- |
| [`std:option`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/option.ceru) | Represent a value with `Some` or its absence with `None` |
| [`std:result`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/result.ceru) | Return a value with `Ok` or a reason with `Err` |
| [`std:runtime`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/runtime.ceru) | Use `attempt` to catch supported failures during expression evaluation |
| [`std:test`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/test.ceru) | Check equality, inequality or a tolerance and inspect the result |
| [`std:time`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/time.ceru) | Read elapsed nanoseconds with `monotonic_ns` |

## Input, files and external programs

[Configure connections](/en/reference/io/) · [Call C functions](/en/reference/ffi/)

| Module | Use it to |
| --- | --- |
| [`std:io`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/io.ceru) | Read a line with a size limit that includes line endings |
| [`std:env`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/env.ceru) | Read the count and values of program arguments |
| [`std:fs`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/fs.ceru) | Read UTF-8 text or save it in a new file |
| [`std:fs::bytes`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/fs_bytes.ceru) | Read binary files or write bytes to a new file |
| [`std:process`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/process.ceru) | Describe subprocess requests and outcomes |
| [`std:process::run`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/process_run.ceru) | Run a registered program and receive its outcome |
| [`std:process::task`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/process_task.ceru) | Start a subprocess, poll, wait or request cancellation |
| [`std:process::session`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/process_session.ceru) | Wait for a line from a subprocess and close its standard input |
| [`std:task`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/task.ceru) | Work with task tickets and states such as pending, cancelling and ready |
| [`std:ffi`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/ffi.ceru) | Pass values or bytes to a registered C function |

## Networking and databases

[Connections and tasks](/en/guide/connections/)

| Module | Use it to |
| --- | --- |
| [`std:net::tcp`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/net_tcp.ceru) | Open a named TCP or TLS connection, exchange bytes and disconnect |
| [`std:net::tcp::server`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/net_tcp_server.ceru) | Listen for and accept connections |
| [`std:net::tcp::lease`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/net_tcp_lease.ceru) | Claim and transfer a ticket for a connection |
| [`std:net::tcp::task`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/net_tcp_task.ceru) | Start a send or receive operation and wait for it or cancel it |
| [`std:net::https`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/net_https.ceru) | Send an HTTPS GET to a registered destination |
| [`std:db`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/db.ceru) | Describe SQL statements, bound values, rows and transaction outcomes |
| [`std:db::run`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/db_run.ceru) | Execute database operations on a registered connection |

## Drawing and interaction

[Move a circle with a click](/en/guide/drawing/)

| Module | Use it to |
| --- | --- |
| [`std:draw`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw.ceru) | Draw frames with colors, shapes, curves and images |
| [`std:draw::space`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw_space.ceru) | Use a camera and vertices to draw lines and triangles in space |
| [`std:draw::batch`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw_batch.ceru) | Submit an array of shapes together |
| [`std:gui`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/gui.ceru) | Display controls and read the next action with `next_event` |
| [`std:gui::drag`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/gui_drag.ceru) | Track a drag from pickup through movement, drop or cancellation |
