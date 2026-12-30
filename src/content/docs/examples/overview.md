---
title: サンプル
description: Cerune本体で管理するサンプルプログラムと実行方法。
---

[v0.13.0 のソースを取得](/guide/getting-started/#本体のサンプル)し、リポジトリ直下でコマンドを実行します。表のリンクから [examples/](https://github.com/Cerune-Lang/Cerune/tree/v0.13.0/examples) のプログラムを読めます。

[在庫検索を3通りに書く](/examples/recipes/)では、同じ棚をループ、再帰、クロージャで探します。各プログラムを1ファイルに保存して実行できます。

[作品ギャラリー](/examples/gallery/)で花の形を変え、波を動かし、8K の惑星を原寸で眺められます。

## サンプル一覧

| サンプル | 内容 |
| --- | --- |
| [cells.ceru](/guide/compute/) | 色の合成、分岐、熱拡散を CPU と GPU で照合 |
| [hello.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/hello.ceru) | 変数と整数の加算。出力は`42` |
| [matching_rows.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/matching_rows.ceru) | 時刻表で「港」を含む行を検索。先頭から数えた添字は `[1, 3, 4]` |
| [packet_fields.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_fields.ceru) | [ヘッダーが短いときと UTF-8 の文字が途中で切れたときの処理](/reference/results/) |
| [packet_counter.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_counter.ceru) | [プログラムを保存し、コピー後の番号を検査](/cli/overview/#run-image) |
| [thresholds.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/thresholds.ceru) | [2つのクロージャで基準を超える測定値を数える](/reference/functions/) |
| [sample_window.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sample_window.ceru) | `--array-heap-limit 0` で配列の一部を借りて検索・集計 |
| [functions.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/functions.ceru) | 引数、戻り値、関数呼び出し |
| [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_iteration.ceru) | 配列の反復 |
| [floating_point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/floating_point.ceru) | `f32`と`f64`の計算 |
| [hypot.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ffi/hypot.ceru) | 登録した C 関数に 3 と 4 を渡し、斜辺の長さ `5` を表示します。[Windows・Linux のライブラリ登録手順](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ffi/README.md) |
| [factorial.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/recursion/factorial.ceru) | 再帰で階乗を計算。出力は `120` と `1` |
| [reserve_retry.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/reserve_retry.ceru) | 配列が満杯なら容量を確保して再試行 |
| [field_slice.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/field_slice.ceru) | 配列全体、末尾2バイト、空の範囲を借りて合計を比較 |
| [search.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/repolarium/search.ceru) | `std:bytes` で NUL と先頭の一致を検索 |
| [hello_cerune.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/runtime_failures/hello_cerune.ceru) | [桁あふれの位置と停止前の出力](/internals/overview/) |
| [async_echo.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/async_echo.ceru) | 挨拶を受け取って4バイトを送信。時間切れなら受信済みの分を確認 |
| [async_registered.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/process_execution/async_registered.ceru) | 受付番号から登録済みの子プロセスの終了コードと出力を確認 |

## 実行方法

```sh
cerune run examples/hello.ceru
cerune run examples/functions.ceru
cerune run examples/sample_window.ceru --array-heap-limit 0
```

## 開発中のサンプル

[v0.14.0 開発版の例](/examples/preview/)では、波括弧と字下げを切り替え、`map`・`fold` で重さを合計します。`move_right(start, 5)` と `start.move_right(5)` で同じ点を動かす例もあります。

## 操作別の手順

- [値と停止理由](/reference/results/)
- [入出力、TCP と SQLite](/reference/io/)
- [C 関数の登録と実行](/reference/ffi/)
- [サンプル全件](https://github.com/Cerune-Lang/Cerune/tree/v0.13.0/examples)
- [CLIリファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md)
- [Tint* でブラウザから試す](https://tint.hokutaka.dev/)
