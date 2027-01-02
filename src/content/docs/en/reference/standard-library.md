---
title: Standard modules
description: How to import and use the 51 standard modules bundled with Cerune v0.13.0.
---

The **standard library** provides functions, types and constants for common tasks such as text processing and I/O. Each module name begins with `std:`. The tables link to the source of all 51 standard modules bundled with Cerune v0.13.0.

## Importing standard modules and using aliases

Put the module name in quotes after `import` and give it an alias with `as`. To refer to a public function, type or constant, join the module alias and the item name with `::`.

Here, `edit::trim_ascii` calls a function from `std:string::edit`. The numeric parser comes from `std:num::range` and its result type comes from `std:num`.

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

[String searches](/en/reference/strings/) use UTF-8 byte offsets. The [paths and bytes reference](/en/reference/bytes/) covers extracting file names and reading binary data.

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

`std:num` and related modules convert between text and numbers. See [math functions and pseudorandom numbers](/en/reference/math/) for calculations and reproducible sequences.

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

## Array search, sorting and queues

The [collection modules](/en/reference/collections/) provide search and sort functions that return indices. Use those indices to retrieve values from the original array.

| Module | Use it to |
| --- | --- |
| [`std:collections`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections.ceru) | Get an item by index, find the first occurrence or locate a lower bound |
| [`std:collections::search`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_search.ceru) | Locate a subsequence or the first or last item matching a predicate |
| [`std:collections::select`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_select.ceru) | Collect the indices of every matching item |
| [`std:collections::ordered`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_ordered.ceru) | Find the range of equal values in ascending order |
| [`std:collections::sort`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_sort.ceru) | Sort indices while preserving the order of ties |
| [`std:collections::fifo`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_fifo.ceru) | Plan the next write or read in a bounded queue |

In the v0.14.0 development build, [`std:collections::deque`](https://github.com/Cerune-Lang/Cerune/blob/2ac32e230413a56428dd99cc746f66d6ac2510d3/src/standard/collections_deque.ceru) finds the slot to read or write at either end of a [double-ended queue](/en/reference/development/#double-ended-queues).

### Array transformations, maps and sets in the v0.14.0 development build

- In `std:collections::transform`, [`map` and `fold`](/en/examples/preview/#array-totals-with-loops-map-and-fold) transform each element or accumulate a result in order. [`filter`, `any` and `all`](/en/reference/development/#filtering-and-short-circuiting-with-predicates) select matching elements or test whether any or all elements match.
- [`std:collections::map` and `std:collections::set`](/en/reference/development/#maps-and-sets) provide maps and sets. In the inventory example, a map holds the number of stock movements per warehouse. A set lists the warehouses with records.
- [`std:collections::hash`](/en/reference/collections/#hash-indexes-and-key-equality) provides `HashMap` and `HashSet`. Each key determines a starting slot for lookup. The inventory example retrieves the latest counts for two warehouse IDs that start at the same slot.
- [`std:collections::bitset`](https://github.com/Cerune-Lang/Cerune/blob/2ac32e230413a56428dd99cc746f66d6ac2510d3/src/standard/collections_bitset.ceru) uses one bit per ID to [record which blocks you have visited](/en/reference/collections/#tracking-visits-with-a-bitset).
- [`std:collections::arena`](https://github.com/Cerune-Lang/Cerune/blob/bd1904fef90ffecbeaacff77e5691db59c361159/src/standard/collections_arena.ceru) uses [typed IDs](/en/reference/collections/#arenas-and-typed-ids) to look up array elements. A block can store the ID of the next block to execute.

## Results, checks and timing

[`Option` and `Result`](/en/reference/results/) represent the presence or absence of a value and the success or failure of an operation. [Testing and timing](/en/guide/testing/) covers checking expected values and measuring elapsed time.

| Module | Use it to |
| --- | --- |
| [`std:option`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/option.ceru) | Represent a value with `Some` or its absence with `None` |
| [`std:result`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/result.ceru) | Return a value with `Ok` or a reason with `Err` |
| [`std:runtime`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/runtime.ceru) | Use `attempt` to catch supported failures during expression evaluation |
| [`std:test`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/test.ceru) | Check equality, inequality or a tolerance and inspect the result |
| [`std:time`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/time.ceru) | Read elapsed nanoseconds with `monotonic_ns` |

## Input, files and external programs

[I/O](/en/reference/io/) covers arguments, standard input and launch settings for files and child processes. Use `std:ffi` to [call C functions](/en/reference/ffi/).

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

Network and database operations refer to connections by their registered names. The [guide to connections and asynchronous tasks](/en/guide/connections/) follows a TCP transfer from the initial request to the final result.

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

The [GUI drawing and events guide](/en/guide/drawing/) shows how to draw a frame, present it and update the display in response to the next event.

| Module | Use it to |
| --- | --- |
| [`std:draw`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw.ceru) | Draw frames with colors, shapes, curves and images |
| [`std:draw::space`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw_space.ceru) | Use a camera and vertices to draw lines and triangles in space |
| [`std:draw::batch`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw_batch.ceru) | Submit an array of shapes together |
| [`std:gui`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/gui.ceru) | Display controls and read the next action with `next_event` |
| [`std:gui::drag`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/gui_drag.ceru) | Track a drag from pickup through movement, drop or cancellation |
