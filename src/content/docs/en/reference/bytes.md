---
title: Paths and byte arrays
description: Choose path separators, extract file extensions, search byte arrays and read little-endian integers within the available range.
---

The `std:path` module extracts file names and extensions from strings using the separators you specify. The `std:bytes` module searches arrays of `u8` values for a byte sequence and reads several bytes as one integer.

## Path separators and file extensions

Choose a separator rule for [`std:path`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/path.ceru) based on how the paths were written. Use `Slash` for a list that separates names with `/` alone. Use `SlashOrBackslash` when `\` also separates names, as in Windows paths.

The examples use a tide record called `tide.bin`. The path and the first seven bytes are in the source, so you only need [Cerune v0.13.0](/en/guide/getting-started/) and the `.ceru` file for each example.

```cerune title="inspect_name.ceru"
import "std:path" as path;

name: = "logs/2026\\tide.bin";
slash: = path::Separators::Slash {};
both: = path::Separators::SlashOrBackslash {};

print(path::file_name(name, slash));
print(path::file_name(name, both));
print(path::extension(name, both));
print(path::extension("logs/.profile", slash));
print(path::file_name("logs/", slash));
```

```sh
cerune run inspect_name.ceru
```

```text
Some{value: "2026\\tide.bin"}
Some{value: "tide.bin"}
Some{value: "bin"}
None{}
None{}
```

In the source and output, `\\` represents one `\` in the string. With `Slash`, the name after the last `/` is `2026\tide.bin`. With `SlashOrBackslash`, `2026` is a directory and the file name is `tide.bin`.

The `extension` function returns the part after the last dot in the file name. You get `bin` for `tide.bin` and `gz` for `map.tar.gz`. The extension is `None{}` for `.profile`, whose only dot comes first, or `tide.`, whose dot comes last. The trailing separator in `logs/` makes the file name `None{}` too.

## Byte sequence search and little-endian integers

[`bytes::find`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/bytes.ceru) returns the first matching position as an `Option<i64>`, counting from zero at the start of the supplied range. The `read_le` function reads one to eight bytes at the given offset and returns an `Option<u64>`. Little-endian order puts the least significant byte first. For two bytes, add the first value to 256 times the second.

In this example the file starts with a station name, a line break and the number of bytes per block. Byte positions start at zero.

| Byte positions | Decimal values | Meaning |
| --- | --- | --- |
| 0–2 | `230, 184, 175` | The station name 港 in [UTF-8](/en/reference/strings/) |
| 3–4 | `13, 10` | `CR` and `LF` from [`std:ascii`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/ascii.ceru) |
| 5–6 | `0, 4` | An integer stored low byte first |

```cerune title="read_header.ceru"
import "std:ascii" as ascii;
import "std:bytes" as bytes;
import "std:bytes::units" as units;
import "std:option" as opt;

fn block_size(borrow data: [u8]) -> opt::Option<u64> {
    crlf: = [ascii::CR, ascii::LF];
    end: i64 = bytes::find(borrow data, borrow crlf)?;
    return bytes::read_le(borrow data, end + array_len(crlf), 2);
}

header: [u8; 7] = [230, 184, 175, ascii::CR, ascii::LF, 0, 4];
print(block_size(borrow header));
print(block_size(borrow header[0 .. 6]));
print(block_size(borrow header[0 .. 3]));
flipped: = [header[6], header[5]];
print(bytes::read_le(borrow flipped, 0, 2));
print(bytes::encode_u16_le(u16(units::BYTES_PER_KIB)));
```

```sh
cerune run read_header.ceru
```

```text
Some{value: 1024}
None{}
None{}
Some{value: 4}
[0, 4]
```

The character 港 takes three bytes, so `end` is `3`. Add two bytes for the line break to start reading at `5`. Searching `header[3 .. 7]` for the line break gives `0` because the match starts at the beginning of that slice.

`[0, 4]` gives `0 + 4 × 256 = 1024`. Reversing it to `[4, 0]` gives `4`. The last line converts [`units::BYTES_PER_KIB`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/bytes_units.ceru) (1024 bytes per KiB) to `u16`. The `encode_u16_le` function turns it back into the original pair `[0, 4]`.

## Range checks and None

The `read_le` function returns `None` for a negative offset, a width outside the range of one to eight bytes, or a range that extends past the available data.

- In `header[0 .. 6]`, only one byte follows the line break. The two-byte read returns `None{}`.
- The range `header[0 .. 3]` contains only 港. The search finds no line break, so [`?`](/en/reference/results/) returns `None{}` to the caller immediately.

Change the last two bytes to `0, 0` and the first output becomes `Some{value: 0}`. This tells you the file recorded a length of zero.

For real files, use [`std:fs::bytes` and `--file-root`](/en/reference/io/#files-and-subprocesses). The second argument to [`read_bytes`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/file-io.en.md) limits the size of the entire file in bytes. Pass the returned `[u8]` array to `block_size`.
