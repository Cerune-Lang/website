---
title: 値と停止理由
description: Option、Result、attempt で値の有無や式の失敗を扱います。
---

## 何を返すか

| 知りたいこと | 型 | 選択肢 |
| --- | --- | --- |
| 検索語が見つかった位置はどこか | `Option<i64>` | `Some { value: 0 }` / `None {}` |
| 先頭の値を返せたか、失敗の理由は何か | `Result<i64, string>` | `Ok { value: 42 }` / `Err { error: "empty" }` |

`std:option` と `std:result` は型引数を受け取る `enum` を提供します。[先頭要素を読む例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/option_result.ceru)では、空の配列の `None` を呼出し側で `Err` に変換します。

## 読めない項目を飛ばす

数量が確定した商品だけを合計します。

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

`binding-else` は、指定した選択肢に一致したときに、その中の値に名前を付けます。`"8"` と `"3"` では `n` を合計に加えます。`"pending"` は `InvalidFormat` になるので、`continue` で次に進みます。出力は `11` です。

`else` のどの経路も `return`、ループ内なら `break` や `continue` で抜けます。形式の誤りと数値の範囲外で異なる案内を出すときは [`match`](/reference/enums-match/) に各選択肢を書きます。

## 見つからなければ ? で呼び出し元に戻る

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

区切り文字があると、`?` が `Some` から[タプル](/reference/tuples/)を取り出します。宣言には成功時の型 `(string, string)` を明記します。区切り文字がなければ、関数はすぐに `None` を返します。

| 入力 | 出力 | 理由 |
| --- | --- | --- |
| `id=42` | `Some{value: 2}` | `42` は2バイト |
| `id=` | `Some{value: 0}` | 値は空文字列 |
| `id` | `None{}` | 区切り文字がない |

[`defer` で登録した呼び出し](/reference/control-flow/)は `?` で途中から戻る場合も実行されます。

## 名前を何バイト読めるか調べる

[packet_fields.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_fields.ceru) はヘッダーの先頭4バイトをリトルエンディアンの整数として読み、その数だけ `港町` の先頭からバイトを取り出します。

```sh
cerune run examples/packet_fields.ceru
cerune run-vm examples/packet_fields.ceru
```

| 入力 | 出力 | 理由 |
| --- | --- | --- |
| 長さ 3 | `港` | 最初の1文字が3バイトに収まる |
| 長さ 2 | `invalid name length` | 読取りが文字の途中で終わる |
| ヘッダーが3バイト | `short header` | 長さを読むための4バイトがそろわない |

`bytes::read_le` と `str::slice` はどちらも `Option` を返します。`binding-else` で `Some` の中の値に名前を付けます。この例では `None` のときに理由を表示して関数を抜けます。[total.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/total.ceru) はループの中で `continue` を使い、読めなかった項目を飛ばします。

呼出し元にエラーを返す [port.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/port.ceru) では `n: i64 = decimal(text)?;` と書きます。`Ok` なら値を `n` に入れ、`Err` ならすぐに同じエラーを返します。呼び出し元に渡すエラーの型も同じにします。[`?` と `binding-else` の規則](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/error-handling.ja.md)

## ゼロ除算の後も処理を続ける

```sh
cerune run examples/runtime_capture.ceru
```

```text
4
division-by-zero
continued
```

通常の整数除算はゼロ除算で停止します。[この例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/runtime_capture.ceru)は `std:runtime` を `rt` として読み込み、`rt::attempt::<i64>(divide(8, 0))` の結果を `match` で調べます。

```text
divide(8, 2) → Ok  → 4
divide(8, 0) → Err → division-by-zero
                     ↓
                  continued
```

`Err` の `rt::Stop` には理由、NodeId、SourceId と UTF-8 のバイト範囲が入ります。位置が指すのは `divide` の中の `n / d` です。`attempt` が扱えるのは対応する式の失敗です。それまでの出力やコミット済みの更新は残ります。

[対象の式と診断の仕様](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/runtime-diagnostics.ja.md) · [enum / match](/reference/enums-match/)

## 数値変換の例を保存して再生する（開発版）

[数値変換の例](https://github.com/Cerune-Lang/Cerune/blob/master/examples/runtime_float.ceru)は、公開版 v0.13.0 でも `cerune run examples/runtime_float.ceru` で実行できます。末尾では 3 つの値を `f32` に正確に変換できるか試します。

```cerune
show::<f32>(rt::attempt::<f32>(f32(0.5)));
show::<f32>(rt::attempt::<f32>(f32(0.0 / 0.0)));
show::<f32>(rt::attempt::<f32>(f32(16777217)));
print("continued");
```

| 変換する値 | 結果と理由 |
| --- | --- |
| `0.5` | 2 分の 1 は `f32` で正確に表せるので `0.5` |
| `0.0 / 0.0` | 浮動小数点数のゼロ同士を割ると NaN（非数）になる。Cerune は NaN を `f64` から `f32` に変えるときに `conversion-nan` を返す |
| `16777217` | `f32` で `16777216` の次に大きい値は `16777218`。その間の整数を正確に表せないので `conversion-inexact` |

`attempt` が変換の失敗を `Err` にし、`show` が理由を表示して呼び出し元に戻るので、最後の `print("continued")` まで進みます。

**この例を丸ごと保存して再生するには v0.14.0 開発版を使います。** `--version` が `0.13.0` と表示される時期もあるので、[開発版のソースを取得](/examples/preview/#ソースから開発版を実行する)し、`Cargo.toml` があるフォルダーで実行します。`-o` には新しいファイル名を指定します。`--include-sources` でソース全文が保存ファイルに入ります。

```sh
cargo run --locked --bin cerune -- run examples/runtime_float.ceru
cargo run --locked --bin cerune -- build ir examples/runtime_float.ceru --include-sources -o float.ir.json
cargo run --locked --bin cerune -- build vm examples/runtime_float.ceru --include-sources -o float.vm.json
cargo run --locked --bin cerune -- run-image ir float.ir.json
cargo run --locked --bin cerune -- run-image vm float.vm.json
```

ソースから実行したときも、保存した IR と VM の命令を再生したときも、出力の最後の 4 行は同じです。

```text
0.5
conversion-nan
conversion-inexact
continued
```
