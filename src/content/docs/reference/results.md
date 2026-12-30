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

呼出し元にエラーを返す [port.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/port.ceru) では `n: i64 = decimal(text)?;` と書きます。`Ok` なら値を `n` に入れ、`Err` ならすぐに同じエラーを返します。[`?` と `binding-else` の規則](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/error-handling.ja.md)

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
