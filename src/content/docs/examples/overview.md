---
title: サンプル
description: Cerune本体で管理するサンプルプログラムと実行方法。
---

Ceruneの実行可能なサンプルは、本体リポジトリの[examples/](https://github.com/Cerune-Lang/Cerune/tree/v0.11.0/examples)で管理されています。このサイトではコードを複製せず、用途と実行方法を説明します。

[作品ギャラリー](/examples/gallery/)で花の形を変え、波を動かし、8K の惑星を原寸で眺められます。

## サンプル一覧

| サンプル | 内容 |
| --- | --- |
| [cells.ceru](/guide/compute/) | 色の合成、分岐、熱拡散を CPU と GPU で照合 |
| [hello.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/hello.ceru) | 変数と整数の加算。出力は`42` |
| [functions.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/functions.ceru) | 引数、戻り値、関数呼び出し |
| [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/array_iteration.ceru) | 配列の反復 |
| [floating_point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/floating_point.ceru) | `f32`と`f64`の計算 |
| [hypot.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/ffi/hypot.ceru) | 登録した C 関数に 3 と 4 を渡し、斜辺の長さ `5` を表示します。[Windows・Linux のライブラリ登録手順](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/ffi/README.md) |
| [factorial.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/recursion/factorial.ceru) | 再帰で階乗を計算。出力は `120` と `1` |
| [reserve_retry.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/dynamic_arrays/reserve_retry.ceru) | 配列が満杯なら容量を確保して再試行 |
| [field_slice.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/dynamic_arrays/field_slice.ceru) | 配列全体、末尾2バイト、空の範囲を借りて合計を比較 |
| [search.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/repolarium/search.ceru) | `std:bytes` で NUL と先頭の一致を検索 |
| [hello_cerune.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/runtime_failures/hello_cerune.ceru) | [桁あふれの位置と停止前の出力](/internals/overview/) |
| [async_echo.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/network/async_echo.ceru) | 挨拶を受け取って4バイトを送信。時間切れなら受信済みの分を確認 |
| [async_registered.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/process_execution/async_registered.ceru) | 受付番号から登録済みの子プロセスの終了コードと出力を確認 |

## 実行方法

Ceruneリポジトリのルートで、インストール済みのCLIを使います。

```sh
cerune run examples/hello.ceru
cerune run examples/functions.ceru
```

## 操作別の手順

- [値と停止理由](/reference/results/)
- [入出力、TCP と SQLite](/reference/io/)
- [C 関数の登録と実行](/reference/ffi/)
- [サンプル全件](https://github.com/Cerune-Lang/Cerune/tree/v0.11.0/examples)
- [CLIリファレンス](https://github.com/Cerune-Lang/Cerune/blob/master/docs/reference/cli.ja.md)
- [Tint](https://tint.hokutaka.dev/)
