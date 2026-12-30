---
title: モジュール
description: Ceruneのimport、pub、名前空間、ファイルの読み込みと公開範囲。
---

`import` で[モジュールを読み込み](/internals/components/#modules)、別の `.ceru` ファイルで公開している型・関数・定数を使えます。`as` に続けてモジュールの別名を指定すると、同じ名前の関数を複数のモジュールから呼び出せます。

## ファイルの読み込みと名前空間

`import "相対パス.ceru" as 別名;`を、関数や型の定義、実行文より前に書きます。

以下の2つのコードを `main.ceru` と `values.ceru` に保存し、同じディレクトリで `cerune run main.ceru` を実行すると `7` が表示されます。

```cerune
// main.ceru
import "values.ceru" as values;

item: values::Reading = values::reading(7);
print(item.amount);
```

読み込む側の定義には、外部へ公開するものだけ`pub`を付けます。

```cerune
// values.ceru
pub type Reading { amount: u64, }

pub fn reading(amount: u64) -> Reading {
    return Reading { amount: amount };
}
```

`values::Reading` は型、`values::reading` は関数です。通常の `import` の別名はそのファイルで使います。別名も公開するには `pub import "values.ceru" as values;` と書きます。このファイルを `api` として読み込むと `api::values::Reading` で同じ型を参照できます。

## 公開範囲（pub）

定義は、既定でそのファイルの内部からのみ参照できます。

| 構文 | 外部から使える定義 |
| --- | --- |
| `pub fn` | 関数 |
| `pub type` | 名前付き積型と全フィールド |
| `pub enum` | 直和型の全選択肢とフィールド |
| `pub const` | [コンパイル時定数](/reference/constants/) |
| `pub const fn` | 定数の初期値の計算にも使える関数 |

公開関数から同じファイルの非公開補助関数を呼び出すことはできますが、import先からその補助関数を直接呼ぶことはできません。

公開関数の引数・戻り値、公開型のフィールドには、非公開型を含められません。フィールド単位の公開範囲は指定できません。

外部の`enum`の選択肢は`alias::Enum::Variant`、公開された配列長の定数は`alias::COUNT`の形式で参照できます。選択肢と`match`については[直和型とmatch](/reference/enums-match/)を参照してください。

## パスと読み込み順

- import先は、**importを宣言したファイルがあるディレクトリ**からの相対パスで解決します。
- パスには`/`区切りと`.ceru`拡張子が必要です。親ディレクトリを参照する`..`も使えます。
- 絶対パス、ドライブ指定、バックスラッシュは認められません。
- 循環参照、同じ別名の重複、名前の衝突はコンパイル時に診断します。

CLIを実行した作業ディレクトリや環境変数から、import先を追加検索することはありません。

## importしたファイルは実行しない

**importするだけでは初期化処理は実行されません。** 読み込まれるファイルのトップレベルに書けるのは、importと型・関数・定数の定義だけです。

トップレベルの変数宣言や`print`などの実行文は、依存ファイル内では認められません。初期化処理が必要な場合は関数として定義し、プログラムの入口から明示的に呼び出します。

import先に`main`関数があっても自動実行しません。プログラムの入口には、従来どおりトップレベル実行文か引数なしの`fn main() -> void`を使います。

## 同梱の標準モジュール

`std:` で始まるモジュールはコンパイラが提供します。`emit-sources` で利用したモジュールの本文と利用者のファイルを確認できます。

```cerune
import "std:bytes" as scan;
data: [u8] = array_copy([65u8, 0u8, 66u8]);
needle: [u8] = array_copy([0u8]);
print(scan::find(borrow data, borrow needle));
```

真ん中の NUL バイトは位置1にあります。`find` は位置を `Option<i64>` で返します。空の検索語は位置0で一致します。

| モジュール | 用途と起動時の指定 |
| --- | --- |
| `std:draw` / `std:draw::space` / `std:draw::batch` / `std:gui` / `std:gui::drag` | [描画、投影、命令の一括転送と入力](/examples/gallery/) |
| `std:option` / `std:result` / `std:runtime` | 値の有無、成功・失敗、`attempt` による対応式の停止理由 |
| `std:string` / `std:bytes` | UTF-8 の変換、バイト列の検索、[整数の読取りと文字列の切出し](/reference/results/) |
| `std:string::split` / `std:string::order` | [文字列を最初の区切りで切り出す](/reference/tuples/)・[UTF-8 のバイト順で比較する](/reference/strings/) |
| `std:num` / `std:num::float` / `std:num::format` | [整数の読取りと表示](/reference/strings/)・浮動小数点数の読取り |
| `std:collections` / `std:math` | [配列の一部を借りて検索・集計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sample_window.ceru) |
| `std:collections::search` / `std:collections::select` | [最初の1件](/examples/recipes/)や[該当する行すべて](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/matching_rows.ceru)の添字を返す |
| `std:collections::sort` / `std:collections::ordered` | [添字を並べ替える](/reference/strings/)・[昇順に並んだ配列で同じ値の範囲を探す](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ordered_lookup.ceru) |
| `std:collections::fifo` | [配列を待ち行列に使う](/reference/arrays/) |
| `std:random` | [同じ初期値から同じ乱数列を再現](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/arguments/seed.ceru) |
| `std:path` | [文字列からファイル名や拡張子を取得](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/path_record.ceru) |
| `std:test` | [値の一致と浮動小数点数の許容誤差を検査](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/checks.ceru) |
| `std:time` | `monotonic_ns` で経過時間を測る。[テストで同じ時刻を再生](/guide/projects/) |
| `std:env` / `std:io` | 引数と `read_line` による行入力。Windows はファイルかパイプを使用 |
| `std:fs` / `std:fs::bytes` | テキスト・バイナリファイル · `--file-root` |
| `std:process` / `std:process::run` | 登録した子プロセス · `--process-config` |
| `std:db` / `std:db::run` | SQLite · `--db-config` |
| `std:net::tcp` / `std:net::tcp::server` | TCP 接続・待受け · `--tcp-config` |
| `std:net::tcp` / `std:net::https` | [TLS による TCP 通信と HTTPS GET](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/secure-clients.ja.md) には `--features tls` を指定したソースビルドと `--tcp-config` での接続先の登録が必要 |
| `std:task` / `std:process::task` / `std:net::tcp::task` | [受付番号で進捗を調べて取り消す](/reference/io/)。子プロセスや TCP と同じ登録を使用 |
| `std:ffi` | 登録した C 関数 · `--ffi-config` |

接続先と操作の許可は実行者が指定します。各経路で使える機能は[本体のサンプル一覧](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/README.md)で確認してください。外部ライブラリの版とソースの記録には[プロジェクト](/guide/projects/)を使います。

v0.14.0 開発版では `std:string::scalars` も使えます。[店名から月の印を探す例](/reference/development/#店名の中で月の印を探す)で、`next` を使って記号を読み、`fold` でスカラー値を数えます。

## サンプルと一次資料

- [modules/main.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/main.ceru) — `import`と公開型・公開関数の使用
- [modules/values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/values.ceru) — `pub`と非公開関数
- [modules/sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/sum_lookup.ceru) — 別ファイルの`enum`と`match`
- [modules/constant_array_lengths.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/constant_array_lengths.ceru) — 公開定数を使う配列長
- [モジュールのサンプル一覧](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/README.md)

このページは仕様の要約です。名前解決、公開範囲、パスの検査、依存ファイルの扱いは[言語リファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)と[モジュールの設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/modules.ja.md)を参照してください。

## 実行例

[Option / Result / attempt](/reference/results/) · [入出力 / TCP / SQLite](/reference/io/) · [C / FFI](/reference/ffi/)
