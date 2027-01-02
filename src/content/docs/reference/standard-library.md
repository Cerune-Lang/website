---
title: 標準モジュール一覧
description: Cerune v0.13.0 に同梱された 51 個の標準モジュールの用途と読み込み方。
---

**標準ライブラリ**は、文字列の処理や入出力などによく使う関数・型・定数をまとめたものです。`std:` で始まるモジュール名を指定して読み込みます。表の各リンクから、v0.13.0 に同梱された 51 個の標準モジュールのソースを読めます。

## 標準モジュールの読み込みと別名

`import` の後にモジュール名を引用符で囲んで書き、`as` で別名を付けます。公開されている関数・型・定数を参照するときは、別名と名前を `::` でつなぎます。

次の例では、`std:string::edit` の関数を `edit::trim_ascii` と書きます。数値を読み取る関数は `std:num::range` から、結果を表す型は `std:num` から読み込みます。

```cerune title="label.ceru"
import "std:string::edit" as edit;
import "std:num" as num;
import "std:num::range" as field;

fn main() -> void {
    label: = edit::trim_ascii("  shelf=007  ");
    print(label);
    num::ParseI64::Value { value: shelf } = field::parse_i64(label, 6, 9) else {
        print("bad label");
        return;
    };
    print(shelf);
}
```

```sh
cerune run label.ceru
```

```text
shelf=007
7
```

`edit::trim_ascii` で前後の空白を取ると、`shelf=` が先頭の6バイトを占めます。`field::parse_i64` は位置6から位置9の手前までの `007` を読みます。数字を `A07` に変えると `else` に進み、`bad label` と表示します。

`cerune emit-sources label.ceru` で、プログラムが読み込んだ標準モジュールの本文と出自を確かめられます。

## テキストとバイト列

[文字列](/reference/strings/)の検索には UTF-8 のバイト位置を使います。[パスとバイト列](/reference/bytes/)では、ファイル名の取り出し方やバイナリデータの読み方を説明します。

| モジュール | 使い方 |
| --- | --- |
| [`std:string`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/string.ceru) | Unicode スカラー値を数え、バイト位置で文字列を検索したり切り出したりする |
| [`std:string::split`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/string_split.ceru) | 最初の区切りで 2 つに分割する。`range` なら区切りの開始・終了位置を得る |
| [`std:string::edit`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/string_edit.ceru) | `trim_ascii` で両端の空白を取り、`replace_all` で置換する |
| [`std:string::order`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/string_order.ceru) | UTF-8 のバイト順で2つの文字列を比べる |
| [`std:ascii`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/ascii.ceru) | `LF`、`SPACE`、`ZERO` などの文字コードを使う |
| [`std:bytes`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/bytes.ceru) | バイト列を検索し、リトルエンディアンの整数を読み書きする |
| [`std:bytes::units`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/bytes_units.ceru) | `BYTES_PER_KIB` などを使って容量を換算する |
| [`std:path`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/path.ceru) | 区切り文字の規則を選んで、文字列からファイル名や拡張子を取り出す |

## 数値と単位

`std:num` とその関連モジュールは、文字列と数値を相互に変換します。[数値計算と疑似乱数](/reference/math/)では、数値の計算方法や同じ乱数列を再現する方法を説明します。

| モジュール | 使い方 |
| --- | --- |
| [`std:num`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num.ceru) | 10進の文字列を整数に変換し、書式の誤りや桁あふれを調べる |
| [`std:num::range`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num_range.ceru) | 文字列の一部をバイト位置で指定し、`i64` または `u64` として読む |
| [`std:num::limits`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num_limits.ceru) | 整数型の最小値、最大値、ビット数を使う |
| [`std:num::float`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num_float.ceru) | 10進表記から `f32` や `f64` を読み取る |
| [`std:num::float::limits`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num_float_limits.ceru) | 精度や正規化された最小の正の数を調べる |
| [`std:num::format`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/num_format.ceru) | 整数を10進数や16進数の文字列にする |
| [`std:math`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/math.ceru) | 最小値、最大値、合計、整数平方根を求める |
| [`std:math::constants`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/math_constants.ceru) | `f32` と `f64` で円周率などの定数を使う |
| [`std:random`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/random.ceru) | シードを渡して次の疑似乱数を計算する |
| [`std:time::units`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/time_units.ceru) | 秒、ミリ秒、ナノ秒などの単位を換算する |

## 配列の検索・並べ替え・待ち行列

[コレクションの操作](/reference/collections/)では、検索や並べ替えの結果を添字で受け取り、元の配列から必要な値を取り出せます。

| モジュール | 使い方 |
| --- | --- |
| [`std:collections`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections.ceru) | 添字で値を取り、値が最初に現れる位置や挿入位置を求める |
| [`std:collections::search`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_search.ceru) | 連続した並びや、条件を満たす最初と最後の位置を探す |
| [`std:collections::select`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_select.ceru) | 条件に合う要素の添字をすべて集める |
| [`std:collections::ordered`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_ordered.ceru) | 昇順の列で同じ値が続く範囲を探す |
| [`std:collections::sort`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_sort.ceru) | 等しい要素の順序を保って添字を並べる |
| [`std:collections::fifo`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/collections_fifo.ceru) | 待ち行列の次の書き込み位置や読み取り位置を計算する |

v0.14.0 開発版の [`std:collections::deque`](https://github.com/Cerune-Lang/Cerune/blob/2ac32e230413a56428dd99cc746f66d6ac2510d3/src/standard/collections_deque.ceru) は、[両端キュー](/reference/development/#両端キュー)の先頭または末尾で読み書きする添字を求めます。

### 配列の変換・辞書・集合（v0.14.0 開発版）

- `std:collections::transform` の [`map` と `fold`](/examples/preview/#ループと-mapfold-による配列の集計) で、各要素の変換や順序に沿った集計ができます。[`filter`・`any`・`all`](/reference/development/#判定関数による配列の絞り込みと短絡評価) では、条件に合う要素を選んだり、条件を満たすのが 1 つ以上か全要素かを調べたりできます。
- [`std:collections::map` と `std:collections::set`](/reference/development/#辞書と集合) は辞書と集合を提供します。在庫の例では、辞書で倉庫ごとの入出庫の件数を読み、集合で記録のある倉庫を一覧にします。
- [`std:collections::hash`](/reference/collections/#ハッシュ索引とキーの照合) の `HashMap` と `HashSet` は、キーごとに検索を始める枠を計算します。棚卸の例では、同じ枠から探し始める 2 つの倉庫番号を照合し、それぞれの最新の在庫を読みます。
- [`std:collections::bitset`](https://github.com/Cerune-Lang/Cerune/blob/2ac32e230413a56428dd99cc746f66d6ac2510d3/src/standard/collections_bitset.ceru) は、グラフをたどるときに、番号ごとに 1 ビットで[訪問済みのブロック](/reference/collections/#ビット集合と訪問済みの番号)を記録できます。
- [`std:collections::arena`](https://github.com/Cerune-Lang/Cerune/blob/bd1904fef90ffecbeaacff77e5691db59c361159/src/standard/collections_arena.ceru) の[型付き ID](/reference/collections/#arena-と型付き-id)を使うと、配列の各ブロックに次の行き先を添字で記録できます。

## 結果・検査・計測

[`Option` と `Result`](/reference/results/) は値の有無や処理の成否を表します。[テストと計測](/guide/testing/)では、期待した値との照合や経過時間の測り方を説明します。

| モジュール | 使い方 |
| --- | --- |
| [`std:option`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/option.ceru) | 値があるときは `Some`、見つからないときは `None` で返す |
| [`std:result`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/result.ceru) | 成功した値を `Ok`、失敗した理由を `Err` で返す |
| [`std:runtime`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/runtime.ceru) | `attempt` で式の評価中に起きた対応する停止を値として受け取る |
| [`std:test`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/test.ceru) | 値の一致、不一致、許容誤差を調べ、結果を受け取る |
| [`std:time`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/time.ceru) | `monotonic_ns` で経過時間をナノ秒で読む |

## 入力・ファイル・外部プログラム

[入出力](/reference/io/)では、引数や標準入力の読み方と、ファイルや子プロセスを使うための設定を説明します。[C 関数の呼び出し](/reference/ffi/)には `std:ffi` を使います。

| モジュール | 使い方 |
| --- | --- |
| [`std:io`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/io.ceru) | 改行を含む長さに上限を設けて1行を読む |
| [`std:env`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/env.ceru) | プログラムに渡された引数の数と値を読む |
| [`std:fs`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/fs.ceru) | UTF-8 テキストを読む、新しいファイルに保存する |
| [`std:fs::bytes`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/fs_bytes.ceru) | バイナリファイルを読む、新しいファイルにバイト列を保存する |
| [`std:process`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/process.ceru) | 子プロセスの要求や終了結果を表す型を使う |
| [`std:process::run`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/process_run.ceru) | 登録されたプログラムを起動し、終了結果を受け取る |
| [`std:process::task`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/process_task.ceru) | 子プロセスを起動して、進捗を確認し、待機や取消を行う |
| [`std:process::session`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/process_session.ceru) | 子プロセスからの行を待ち、標準入力を閉じる |
| [`std:task`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/task.ceru) | 実行中、取消中、完了などの状態と受付番号を扱う |
| [`std:ffi`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/ffi.ceru) | 登録した C 関数に値やバイト列を渡す |

## 通信とデータベース

通信やデータベースの操作では、登録した名前で接続先を指定します。[外部接続と非同期タスク](/guide/connections/)では、TCP の送受信を始めてから結果を受け取るまでの手順を説明します。

| モジュール | 使い方 |
| --- | --- |
| [`std:net::tcp`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/net_tcp.ceru) | 名前を指定して TCP または TLS で接続し、送受信して切断する |
| [`std:net::tcp::server`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/net_tcp_server.ceru) | 接続を待ち受けて受け入れる |
| [`std:net::tcp::lease`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/net_tcp_lease.ceru) | 接続を扱う権利を取得し、引き渡す |
| [`std:net::tcp::task`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/net_tcp_task.ceru) | 送受信を開始し、完了を待つか取り消す |
| [`std:net::https`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/net_https.ceru) | 登録した宛先へ HTTPS の GET を送る |
| [`std:db`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/db.ceru) | SQL 文、埋め込む値、行、トランザクションの結果を表す |
| [`std:db::run`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/db_run.ceru) | 登録した接続でデータベース操作を実行する |

## 描画と操作

[GUI の描画とイベント](/guide/drawing/)では、図形を描いて画面に表示し、次に受け取った操作に応じて描き直します。

| モジュール | 使い方 |
| --- | --- |
| [`std:draw`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw.ceru) | 色、図形、曲線、画像を使ってフレームを描く |
| [`std:draw::space`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw_space.ceru) | カメラと頂点を指定して空間上の線や三角形を描く |
| [`std:draw::batch`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw_batch.ceru) | 図形を配列にまとめて渡す |
| [`std:gui`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/gui.ceru) | 部品を表示し、`next_event` で次の操作を読む |
| [`std:gui::drag`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/gui_drag.ceru) | ドラッグの開始、移動、ドロップ、取消を追う |
