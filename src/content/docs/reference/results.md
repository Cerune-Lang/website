---
title: 値と停止理由
description: Option、Result、attempt で値の有無や式の失敗を扱います。
---

## 何を返すか

| 知りたいこと | 型 | 選択肢 |
| --- | --- | --- |
| 検索語が見つかった位置はどこか | `Option<i64>` | `Some { value: 0 }` / `None {}` |
| 先頭の値を返せたか、失敗の理由は何か | `Result<i64, string>` | `Ok { value: 42 }` / `Err { error: "empty" }` |

`std:option` と `std:result` は型引数を受け取る `enum` を提供します。[先頭要素を読む例](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/modules/option_result.ceru)では、空の配列の `None` を呼出し側で `Err` に変換します。

## ゼロ除算の後も処理を続ける

```sh
cerune run examples/runtime_capture.ceru
```

```text
4
division-by-zero
continued
```

通常の整数除算はゼロ除算で停止します。[この例](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/runtime_capture.ceru)は `std:runtime` を `rt` として読み込み、`rt::attempt::<i64>(divide(8, 0))` の結果を `match` で調べます。

```text
divide(8, 2) → Ok  → 4
divide(8, 0) → Err → division-by-zero
                     ↓
                  continued
```

`Err` の `rt::Stop` には理由、NodeId、SourceId と UTF-8 のバイト範囲が入ります。位置が指すのは `divide` の中の `n / d` です。`attempt` が扱えるのは対応する式の失敗です。それまでの出力やコミット済みの更新は残ります。

[対象の式と診断の仕様](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/design/runtime-diagnostics.ja.md) · [enum / match](/reference/enums-match/)
