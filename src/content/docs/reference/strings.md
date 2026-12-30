---
title: 文字列
description: CeruneのUTF-8文字列、不変性、連結、バイト数、エスケープと比較。
---

Cerune の `string` は **UTF-8 で表す不変の値**です。二重引用符で囲んで `""` や `"こんにちは"` と書きます。

## 不変性と再代入

```cerune
mut greeting: string = "こんにちは";
saved: string = greeting;
greeting = "こんばんは";

print(saved);    // こんにちは
print(greeting); // こんばんは
```

`mut` を付けた `greeting` には新しい文字列を代入できます。`saved` は代入前に受け取った「こんにちは」を保持します。

文字列は関数の引数や戻り値、名前付き型のフィールド、配列の要素、`const` にも使えます。`mut` を付けた配列で文字列の一部を直すときは、修正した文字列を作って要素に代入します。

## 文字列の連結（concat）

`concat(left, right)`は2つの文字列を**左から順に一度ずつ評価**し、連結した不変の文字列を返します。

```cerune
fn greet(name: string) -> string {
    return concat("こんにちは、", name);
}

mut message: string = greet("世界");
previous: string = message;
message = concat(message, "！");

print(previous); // こんにちは、世界
print(message);  // こんにちは、世界！
```

再代入する右辺では再代入前の文字列を利用できます。連結では改行やNULも保持します。空の結果は静的な空文字列を使い、それ以外は新しい領域に保存します。

## UTF-8のバイト数（byte_len）

`byte_len(value)`は、**文字数ではなくUTF-8のバイト数**を`i64`で返します。

```cerune
print(byte_len(""));          // 0
print(byte_len("日本語"));    // 9
print(byte_len("😀"));        // 4
print(byte_len("\u{e9}"));    // 2
print(byte_len("e\u{301}"));  // 3
```

「日本語」は 3 文字で 9 バイトです。同じ「é」に見える 2 通りの表記も、`"\u{e9}"` は 2 バイト、`"e\u{301}"` は 3 バイトです。Cerune は入力した Unicode スカラー値の並びをそのまま保ちます。

引数の式は一度だけ評価されます。リテラル、関数の戻り値、配列要素、`concat`の結果にも使用できます。

`港のCafé🌙` のバイト位置 12 には何があるでしょうか。[開発版の作例](/reference/development/#店名の中で月の印を探す)では、数字を選ぶと、その位置がスカラー値の先頭か途中かを確かめられます。

## エスケープ

| 表記 | 内容 |
| --- | --- |
| `\"` | 二重引用符 |
| `\\` | バックスラッシュ |
| `\n` / `\r` / `\t` | LF / CR / タブ |
| `\0` | NULバイト |
| `\u{...}` | 1〜6桁の16進数で書くUnicodeスカラー値 |

`\u{...}`の値は`0`〜`10FFFF`で、サロゲート領域`D800`〜`DFFF`を除きます。無効なエスケープと閉じていない引用符はコンパイル時に診断します。ソース中の改行を引用符の中へ直接書かず、`\n`を使ってください。

**NUL も 1 バイト分のデータです。** `byte_len("A\0B")` は `A`、NUL、`B` を数えて `3` を返します。

## 比較と出力

`==` と `!=` は **UTF-8 の全バイト**を比較します。大文字と小文字、Unicode の表記が異なる 2 通りの「é」はそれぞれ区別されます。

```cerune
composed: string = "\u{e9}";
decomposed: string = "e\u{301}";

print(composed == decomposed); // false
print("Hello" == "hello");     // false
print("A\0B" == "A");          // false
```

`print(value);`は文字列の内容をそのまま書き出し、末尾にLFを1つ追加します。文字列に含まれる改行・NULは取り除きません。一方、IRやBytecodeの観測用テキストでは制御文字をエスケープ表示します。

## 文字列をつなぎ、位置を探す

```cerune title="fields.ceru"
import "std:string" as str;

fields: = ["A", "", "B"];
row: = str::join(borrow fields, ",");
print(row);
print(str::find_in(row, 1, byte_len(row), "B"));
```

空の要素にも区切り文字が付くため、1行目は `A,,B` です。`find_in` はバイト位置 1 から末尾の直前までを探し、元の文字列での位置 `Some{value: 3}` を返します。例えば `"海,B"` の `B` は、`海` が3バイトなので位置 4 です。[区切った範囲を比較する例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_range.ceru)

## 最初の区切りでラベルを分け、値を書き換える

駅の案内を最初の `=` で項目名と値に分けます。両端の空白を取り、値の中の「港」を「港駅」に置き換えます。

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

`split::once` は最初の `=` の前後を `Some` に入れて返します。2つ目以降の `=` は値に残ります。`"案内"` だけの行は `None` になるので、`else` で `missing =` を表示します。

`trim_ascii` は両端の半角スペース、タブ、改行など（`0x20` と `0x09`〜`0x0D`）を取り除きます。この例では項目名の後の空白、値の前の `\t`、末尾の `\r\n` が取れます。途中の空白や改行、全角スペースは残ります。

`replace_all` は元の文字列を左から探し、一致した部分の直後から検索を続けます。「港駅」に含まれる「港」はそのまま残ります。

### 空の区切り文字と空の検索語を試す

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

| 呼び出し | 結果の読み方 |
| --- | --- |
| `split::range` | 「海」は UTF-8 で3バイトです。`=` は元の文字列のバイト位置 3 から始まり、直後が 4 です。指定した範囲に区切りがない場合や、範囲の端が文字の途中にある場合は `None` です |
| `split::once` | 空の区切り文字は先頭で一致するので、左側が空文字列、右側が全文になります |
| `edit::replace_all` | 「空」が見つからないときは元の文字列を `Ok` に入れて返します。検索語に空文字列を渡すと `Err` に `EmptyNeedle` が入ります |

[区切りを順に探して空の項目も読む](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/split_fields.ceru) · [Option と Result を扱う](/reference/results/)

## UTF-8 のバイト順に並べる

```cerune title="names.ceru"
import "std:string::order" as order;
import "std:collections::sort" as sort;

names: = ["bay", "arch", "bay", "archer"];
indices: = sort::stable_indices_by(borrow names, fn order::less);
print(indices);
print(names[0]);
```

`order::less` は先頭から UTF-8 のバイトを比較します。一方が他方の先頭に一致する場合は、短い `"arch"` が `"archer"` より先です。`stable_indices_by` は元の配列を読む順番 `[1, 3, 0, 2]` を返します。2つの `"bay"` は元の順に並び、`names[0]` は `bay` のままです。

[関数を値として渡す](/reference/functions/) · [同名の記号を行番号順に保つ例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/symbol_order.ceru)

## 10進数を読み、16進数で表示する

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

`parse_u8` は文字列全体を調べます。`255` は1バイトに収まるため、`u64` に変換し、`hex_u64` で小文字の16進数にします。`0x` は表示するときに付けます。出力は順に `0xff`、`outside 0..255`、`invalid digits` です。

10進数の文字列には `decimal_i64` や `decimal_u64` を使います。[整数の表示例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/integer_format.ceru) · [整数の読取り規則](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/integer-parsing.ja.md)

## 文字列に使う容量

`concat` などで作り、まだ使っている文字列の合計は既定で **64 MiB** までです。`--string-heap-limit <bytes>` で変更できます。`const` の評価には専用の上限があります。

## バイト数と Unicode スカラー値

```cerune
import "std:string" as str;
text: string = "空";
print(byte_len(text));           // 3
print(str::scalar_count(text));  // 1
```

`str::slice(text, start, end)` は `start` から `end` の直前までのバイトを文字列として取り出します。`港町` の `0..3` は `港` を含む `Some`、文字の途中で終わる `0..2` は `None` です。[2通りの範囲を試す](/reference/results/)

`str::byte_at(text, 0)` は UTF-8 の先頭バイトを読みます。結合文字を含む見た目の1文字が複数のスカラー値を持つこともあります。数値の読取りには `std:num` または `std:num::float` を使います。

文字列は各生成経路で使用できますが、LLVM・QBEへの出力では文字列を使う場合に`--target`が必要です。詳しくは[CLI](/cli/overview/)を参照してください。

## サンプルと一次資料

- [string_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_values.ceru) — 再代入と比較
- [string_concat.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_concat.ceru) — 連結、コピー、改行・NUL
- [string_byte_length.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_byte_length.ceru) — UTF-8バイト数と評価順
- [string_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_lookup.ceru) — 文字列をキーにした検索
- [言語リファレンス（一次資料）](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md#文字列)
- [文字列の設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/strings.ja.md)

このページは仕様の要約です。詳細な評価順、メモリの管理、停止条件は一次資料を参照してください。
