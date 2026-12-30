---
title: Strings
description: Immutable UTF-8 strings, byte offsets, Unicode scalar values, concatenation, search, replacement and comparison.
---

Cerune's `string` is an **immutable UTF-8 value**. Write string literals in double quotes, as in `""` and `"こんにちは"`.

## Immutability and reassignment

A string retains its contents for its lifetime. A variable declared with `mut` can be reassigned to a new string.

```cerune
mut greeting: string = "こんにちは";
saved: string = greeting;
greeting = "こんばんは";

print(saved);    // こんにちは
print(greeting); // こんばんは
```

After `greeting` receives `"こんばんは"`, `saved` still holds its original value, `"こんにちは"`.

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

The right-hand side of an assignment can use the previous value. Concatenation preserves line breaks and NUL. An empty result uses static empty-string storage. A nonempty result uses a new allocation.

## UTF-8 byte length (byte_len)

`byte_len(value)` returns the number of **UTF-8 bytes** in a string as an `i64`. One Unicode scalar value occupies one to four bytes in UTF-8.

```cerune
print(byte_len(""));          // 0
print(byte_len("日本語"));    // 9
print(byte_len("😀"));        // 4
print(byte_len("\u{e9}"));    // 2
print(byte_len("e\u{301}"));  // 3
```

The three characters in "日本語" occupy nine bytes. Two spellings that look like "é" can also differ in length. `"\u{e9}"` occupies two bytes and `"e\u{301}"` occupies three. Cerune preserves the input sequence of Unicode scalar values.

The argument expression is evaluated once. The operation works with literals, function results, array elements, and concatenated strings.

What happens at byte 12 in `港のCafé🌙`? In the [development example](/en/reference/development/#utf-8-byte-offsets-and-unicode-scalar-values), select a byte and see whether it starts a scalar or lies inside one.

## Escape sequences in string literals

| Syntax | Meaning |
| --- | --- |
| `\"` | Double quote |
| `\\` | Backslash |
| `\n` / `\r` / `\t` | LF / CR / tab |
| `\0` | NUL byte |
| `\u{...}` | Unicode scalar value in 1–6 hexadecimal digits |

The `\u{...}` value ranges from `0` through `10FFFF`, excluding surrogates `D800`–`DFFF`. Write a line break inside a string literal as `\n`. Invalid escapes and unclosed quotes are compilation errors.

**NUL is one byte of data.** `byte_len("A\0B")` counts `A`, NUL and `B`, returning `3`.

## Equality and output

The `==` operator returns `true` when the UTF-8 byte sequences match exactly. The `!=` operator returns `true` when they differ. These comparisons distinguish letter case and the two Unicode spellings of “é”.

```cerune
composed: string = "\u{e9}";
decomposed: string = "e\u{301}";

print(composed == decomposed); // false
print("Hello" == "hello");     // false
print("A\0B" == "A");          // false
```

`print(value);` writes the string contents, including any line breaks and NUL bytes, and appends one LF. Text displays of IR and bytecode use escape sequences for control characters.

## Joining strings and searching a range

In `std:string`, `join` inserts the separator between adjacent array elements. An empty string still counts as an element. An empty array gives an empty string.

`find_in(text, start, end, needle)` searches from `start` up to but excluding `end`. It returns the first **byte offset in the original string** where the search text matches, wrapped in `Some`. The range must satisfy `0 <= start <= end <= byte_len(text)`, and each endpoint must fall at the start of a scalar value or the end of the string. An invalid range or a missing match gives `None`. In a valid range, an empty search string matches at `start`.

```cerune title="fields.ceru"
import "std:string" as str;

fields: = ["A", "", "B"];
row: = str::join(borrow fields, ",");
print(row);
print(str::find_in(row, 1, byte_len(row), "B"));
```

The empty field still gets a place between the separators, so the first line is `A,,B`. The search starts at byte 1 and runs up to the end of the string. The result `Some{value: 3}` gives the position in the original string. In `"海,B"`, `B` starts at byte 4 because `海` occupies three bytes. [Compare fields by range](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_range.ceru)

## Splitting, trimming and replacing text

`split::once` returns the text on either side of the first separator as a pair in `Some`. If the separator is absent, it returns `None`. `trim_ascii` removes ASCII whitespace (`0x20` and `0x09` through `0x0D`) from both ends. `replace_all` scans the original text from left to right, resuming just after each match.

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

Later `=` characters stay in the value. The line containing only `"案内"` gives `None`, so the `else` block prints `missing =`.

Here `trim_ascii` removes the space after the name, the `\t` before the value and the trailing `\r\n`. Interior spaces and line breaks stay in place, as do full-width spaces.

Because `replace_all` searches the original text, the `港` in the replacement `港駅` stays as written.

### Empty separators and empty search strings

In `split::once`, an empty separator matches at the start. `replace_all` requires a nonempty search string and returns `Err` containing `EmptyNeedle` for an empty one.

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

[Scan successive separators and keep empty fields](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/split_fields.ceru)

## UTF-8 byte order and stable sorting

`order::less` compares UTF-8 bytes from the start. If one string is a prefix of the other, the shorter one comes first. Given this comparison function, `stable_indices_by` returns the indices in sorted order while preserving the order of equal strings.

```cerune title="names.ceru"
import "std:string::order" as order;
import "std:collections::sort" as sort;

names: = ["bay", "arch", "bay", "archer"];
indices: = sort::stable_indices_by(borrow names, fn order::less);
print(indices);
print(names[0]);
```

The string `"arch"` precedes `"archer"`, so the indices are `[1, 3, 0, 2]`. The two copies of `"bay"` retain their original order and `names[0]` still prints `bay`.

[Pass a function as a value](/en/reference/functions/) · [Keep repeated symbols in line order](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/symbol_order.ceru)

## Decimal parsing and hexadecimal formatting

`parse_u8` reads an entire decimal string. It returns `Value` for a number from 0 through 255, `OutOfRange` for a number outside that range, and `InvalidFormat` for invalid syntax. `hex_u64` formats a `u64` using lowercase hexadecimal digits.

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

Since `255` fits in one byte, the program converts it to `u64` and passes it to `hex_u64`. It adds the `0x` prefix for display. The three lines read `0xff`, `outside 0..255` and `invalid digits`.

For decimal strings use `decimal_i64` or `decimal_u64`. [Format integers](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/integer_format.ceru) · [Integer parsing rules](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/integer-parsing.en.md)

## String storage and limits

Dynamic strings created with `concat` have a default **64 MiB** live-data limit, configurable with `--string-heap-limit <bytes>`. Compile-time `const` evaluation uses a separate limit.

## Bytes and Unicode scalar values

`byte_len` counts UTF-8 bytes and `str::scalar_count` counts Unicode scalar values. A single visible character can contain several scalar values, for example when a letter includes a combining mark.

```cerune
import "std:string" as str;
text: string = "空";
print(byte_len(text));           // 3
print(str::scalar_count(text));  // 1
```

`str::slice(text, start, end)` returns the text from byte offset `start` up to, but excluding, `end`. For `港町`, the range `0..3` gives `Some` containing `港`. The range `0..2` ends inside the character and gives `None`. [Try both ranges](/en/reference/results/).

`str::byte_at(text, 0)` reads the first UTF-8 byte. Use `std:num` or `std:num::float` to parse numbers.

To emit LLVM or QBE output for a program that uses strings, specify `--target`. See the [CLI guide](/en/cli/overview/).

## Examples and primary sources

- [string_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_values.ceru) — Reassignment and equality
- [string_concat.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_concat.ceru) — Concatenation, copies, line breaks, and NUL
- [string_byte_length.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_byte_length.ceru) — UTF-8 byte length and evaluation order
- [string_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_lookup.ceru) — String-based lookup
- [Language reference (primary source)](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md#strings)
- [String design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/strings.en.md)

This page summarizes implemented behavior. See the primary sources for exact evaluation order, memory management, and runtime failure conditions.
