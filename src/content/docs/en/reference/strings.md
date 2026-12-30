---
title: Strings
description: Cerune UTF-8 strings, immutability, concatenation, byte lengths, escapes, and equality.
---

Cerune's `string` is an **immutable UTF-8 value**. Write string literals in double quotes, as in `""` and `"こんにちは"`.

## Immutability and reassignment

```cerune
mut greeting: string = "こんにちは";
saved: string = greeting;
greeting = "こんばんは";

print(saved);    // こんにちは
print(greeting); // こんばんは
```

With `mut`, you can assign a new string to `greeting`. The variable `saved` keeps the original value, `"こんにちは"`.

Strings can be function arguments and results, named-type fields, array elements, and `const` values. To edit part of a string in a mutable array, build the revised string and assign it to that element.

## Concatenation (concat)

`concat(left, right)` evaluates both strings **once each, from left to right**, and returns the concatenated immutable value.

```cerune
fn greet(name: string) -> string {
    return concat("Hello, ", name);
}

mut message: string = greet("Cerune");
previous: string = message;
message = concat(message, "!");

print(previous); // Hello, Cerune
print(message);  // Hello, Cerune!
```

Reassignment can use the old value on its right-hand side. Concatenation preserves line breaks and NUL. An empty result uses static empty-string storage; a nonempty result uses a new allocation.

## UTF-8 byte length (byte_len)

`byte_len(value)` returns an `i64` counting **UTF-8 bytes, not characters**.

```cerune
print(byte_len(""));          // 0
print(byte_len("日本語"));    // 9
print(byte_len("😀"));        // 4
print(byte_len("\u{e9}"));    // 2
print(byte_len("e\u{301}"));  // 3
```

The three characters in "日本語" occupy nine bytes. Two spellings that look like "é" can also differ in length. `"\u{e9}"` occupies two bytes and `"e\u{301}"` occupies three. Cerune preserves the input sequence of Unicode scalar values.

The argument expression is evaluated once. The operation works with literals, function results, array elements, and concatenated strings.

What happens at byte 12 in `港のCafé🌙`? In the [development example](/en/reference/development/#find-the-moon-in-a-shop-name), select a byte and see whether it starts a scalar or lies inside one.

## Escape sequences

| Syntax | Meaning |
| --- | --- |
| `\"` | Double quote |
| `\\` | Backslash |
| `\n` / `\r` / `\t` | LF / CR / tab |
| `\0` | NUL byte |
| `\u{...}` | Unicode scalar value in 1–6 hexadecimal digits |

The `\u{...}` value ranges from `0` through `10FFFF`, excluding surrogates `D800`–`DFFF`. Invalid escapes and unclosed quotes are compilation errors. Use `\n` instead of placing a physical line break inside a string literal.

**NUL is one byte of data.** `byte_len("A\0B")` counts `A`, NUL and `B`, returning `3`.

## Equality and output

`==` and `!=` compare **all UTF-8 bytes**. They distinguish uppercase from lowercase and the two Unicode spellings of "é".

```cerune
composed: string = "\u{e9}";
decomposed: string = "e\u{301}";

print(composed == decomposed); // false
print("Hello" == "hello");     // false
print("A\0B" == "A");          // false
```

`print(value);` writes the string contents unchanged and appends one LF. Existing line breaks and NUL bytes are preserved. By contrast, observation text for IR and bytecode escapes control characters.

## Join fields and find a byte position

```cerune title="fields.ceru"
import "std:string" as str;

fields: = ["A", "", "B"];
row: = str::join(borrow fields, ",");
print(row);
print(str::find_in(row, 1, byte_len(row), "B"));
```

The empty field still gets a place between the separators, so the first line is `A,,B`. The search starts at byte 1 and runs up to the end of the string. The result `Some{value: 3}` gives the position in the original string. In `"海,B"`, `B` starts at byte 4 because `海` occupies three bytes. [Compare fields by range](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_range.ceru)

## Split a label at the first separator and edit its value

Split a station notice at the first `=` to get the field name and value. Trim the ends of both fields and replace each occurrence of `港` in the value with `港駅`.

```cerune title="station_label.ceru"
import "std:option" as opt;
import "std:string::split" as split;
import "std:string::edit" as edit;

for (line: in ["案内 =\t港=北口 港=南口\r\n", "案内"]) {
    opt::Option::<(string, string)>::Some { value: (key, value) } = split::once(line, "=") else {
        print("missing =");
        continue;
    };
    print(edit::trim_ascii(key));
    print(edit::replace_all(edit::trim_ascii(value), "港", "港駅"));
}
```

```text
案内
Ok{value: "港駅=北口 港駅=南口"}
missing =
```

`split::once` returns the text on either side of the first `=` in `Some`. Later `=` characters stay in the value. The line containing only `"案内"` gives `None`, so the `else` block prints `missing =`.

`trim_ascii` removes ASCII whitespace (`0x20` and `0x09` through `0x0D`) from both ends. Here it removes the space after the name, the `\t` before the value and the trailing `\r\n`. Interior spaces and line breaks stay in place, as do full-width spaces.

`replace_all` scans the original string from left to right, resuming after each match. The `港` in the replacement `港駅` stays as written.

### Try an empty separator and an empty search string

```cerune title="label_fields.ceru"
import "std:string::split" as split;
import "std:string::edit" as edit;

text: = "海=青";
print(split::range(text, 0, byte_len(text), "="));
print(split::once(text, ""));
print(edit::replace_all(text, "空", "白"));
print(edit::replace_all(text, "", "白"));
```

```text
Some{value: (3, 4)}
Some{value: ("", "海=青")}
Ok{value: "海=青"}
Err{error: EmptyNeedle{}}
```

| Call | How to read the result |
| --- | --- |
| `split::range` | `海` occupies three UTF-8 bytes. In the original string, `=` starts at byte 3 and ends just before byte 4. The result is `None` if the range contains no separator or either endpoint falls inside a multibyte character |
| `split::once` | An empty separator matches at the start, leaving an empty string on the left and the entire text on the right |
| `edit::replace_all` | A search for `空` finds no match, so `Ok` contains the original text. An empty search string gives `Err` containing `EmptyNeedle` |

[Scan successive separators and keep empty fields](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/split_fields.ceru) · [Handle Option and Result](/en/reference/results/)

## Sort in UTF-8 byte order

```cerune title="names.ceru"
import "std:string::order" as order;
import "std:collections::sort" as sort;

names: = ["bay", "arch", "bay", "archer"];
indices: = sort::stable_indices_by(borrow names, fn order::less);
print(indices);
print(names[0]);
```

`order::less` compares UTF-8 bytes from the start. A prefix comes first, so `"arch"` precedes `"archer"`. The function `stable_indices_by` returns the order in which to read the array, `[1, 3, 0, 2]`. The two copies of `"bay"` retain their original order and `names[0]` still prints `bay`.

[Pass a function as a value](/en/reference/functions/) · [Keep repeated symbols in line order](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/symbol_order.ceru)

## Parse decimal text and print hexadecimal

```cerune title="byte.ceru"
import "std:num" as num;
import "std:num::format" as fmt;

for (text: in ["255", "256", "25x"]) {
    match num::parse_u8(text) {
        num::ParseU8::Value { value: n } => {
            print(concat("0x", fmt::hex_u64(u64(n))));
        },
        num::ParseU8::OutOfRange {} => { print("outside 0..255"); },
        num::ParseU8::InvalidFormat {} => { print("invalid digits"); },
    }
}
```

`parse_u8` checks the whole string. Since `255` fits in one byte, the program converts it to `u64` and uses `hex_u64` to get lowercase digits. It adds the `0x` prefix for display. The three lines read `0xff`, `outside 0..255` and `invalid digits`.

For decimal strings use `decimal_i64` or `decimal_u64`. [Format integers](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/integer_format.ceru) · [Integer parsing rules](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/integer-parsing.en.md)

## String storage

Dynamic strings created with `concat` have a default **64 MiB** live-data limit, configurable with `--string-heap-limit <bytes>`. Compile-time `const` evaluation uses a separate limit.

## Bytes and Unicode scalar values

```cerune
import "std:string" as str;
text: string = "空";
print(byte_len(text));           // 3
print(str::scalar_count(text));  // 1
```

`str::slice(text, start, end)` returns the text from byte offset `start` up to, but excluding, `end`. For `港町`, the range `0..3` gives `Some` containing `港`. The range `0..2` ends inside the character and gives `None`. [Try both ranges](/en/reference/results/).

`str::byte_at(text, 0)` reads the first UTF-8 byte. A visible character with combining marks can contain several scalar values. Use `std:num` or `std:num::float` to parse numbers.

Strings are supported across generation routes, but LLVM and QBE emission require `--target` when strings are used. See the [CLI guide](/en/cli/overview/).

## Examples and primary sources

- [string_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_values.ceru) — Reassignment and equality
- [string_concat.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_concat.ceru) — Concatenation, copies, line breaks, and NUL
- [string_byte_length.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_byte_length.ceru) — UTF-8 byte length and evaluation order
- [string_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_lookup.ceru) — String-based lookup
- [Language reference (primary source)](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md#strings)
- [String design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/strings.en.md)

This page summarizes implemented behavior. See the primary sources for exact evaluation order, memory management, and runtime failure conditions.
