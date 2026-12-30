---
title: ファイルの名前と中身を調べる
description: パスの区切りを選んでファイル名と拡張子を取り出し、バイト列からリトルエンディアンの整数を読みます。
---

潮位の記録 `tide.bin` を例に、名前と先頭の7バイトを調べます。文字列と配列にデータを入れてあるので、[Cerune v0.13.0](/guide/getting-started/) と試したい例の `.ceru` ファイルだけで実行できます。

## パスの区切りを選ぶ

[`std:path`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/path.ceru) には入力元の書き方に合う区切りを指定します。`/` だけで区切る一覧には `Slash`、Windows のパスのように `\` も区切りとして扱う場合には `SlashOrBackslash` を使います。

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

ソースと出力の `\\` は、文字列中の1個の `\` を表します。`Slash` では最後の `/` の後にある `2026\tide.bin` がファイル名です。`SlashOrBackslash` では `2026` もフォルダー名になり、ファイル名は `tide.bin` です。

`extension` はファイル名の最後のドットより後を返します。`tide.bin` なら `bin`、`map.tar.gz` なら `gz` です。先頭にだけドットがある `.profile` や、ドットで終わる `tide.` の拡張子は `None{}` です。`logs/` は末尾が区切りなので、ファイル名も `None{}` になります。

## 改行の後の2バイトを読む

この例ではファイルの先頭に観測地点の名前、改行、1ブロックのバイト数を順に記録します。位置は 0 から数えます。

| バイト位置 | 値（10進） | 意味 |
| --- | --- | --- |
| 0〜2 | `230, 184, 175` | [UTF-8](/reference/strings/) で書いた「港」 |
| 3〜4 | `13, 10` | [`std:ascii`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/ascii.ceru) の `CR` と `LF` |
| 5〜6 | `0, 4` | 下位バイトから記録した整数 |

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

[`bytes::find`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/bytes.ceru) は最初に一致した位置を `Option<i64>` で返します。「港」は1文字で3バイトなので `end` は `3` です。改行の2バイトを足すと読み始めは `5` になります。検索位置は渡した範囲の先頭から数えるので、`header[3 .. 7]` で改行を探すと `0` です。

`read_le` はリトルエンディアンで1〜8バイトを読み、`Option<u64>` を返します。2バイトなら最初の値に次の値の256倍を足します。`[0, 4]` は `0 + 4 × 256 = 1024`、順を逆にした `[4, 0]` は `4` です。最後の行では [`units::BYTES_PER_KIB`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/bytes_units.ceru) の値（1 KiB は 1024 バイト）を `u16` に変換し、`encode_u16_le` で元の並び `[0, 4]` に戻します。

## 長さが足りないとき

- `header[0 .. 6]` には改行の後に1バイトだけ残ります。`read_le` は2バイト読めないため `None{}` を返します。
- `header[0 .. 3]` には「港」だけが入っています。改行が見つからず、[`?`](/reference/results/) がその場で `None{}` を呼び出し元に返します。

末尾の2バイトを `0, 0` に変えると、最初の出力は `Some{value: 0}` です。長さが 0 と記録されていたことが分かります。

実際のファイルには [`std:fs::bytes` と `--file-root`](/reference/io/#ファイルと子プロセス) を使います。[`read_bytes`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/file-io.ja.md) の第2引数には、ファイル全体のバイト数の上限を指定します。戻り値の `[u8]` を `block_size` に渡せます。
