---
title: 言語リファレンス
description: Ceruneの型、構文、対応機能の概要。
---

Cerune v0.13.0 の書き方を調べられます。関数を目的から探すには[標準モジュール一覧](/reference/standard-library/)、式がどう計算されるかを学ぶには[プログラミング言語の仕組み](/how/overview/)をご覧ください。

[在庫検索を3通りに書く](/examples/recipes/)では、同じ入力でループ、再帰、クロージャの実行結果を比べられます。

型の別名、配列の `filter`・`any`・`all`、条件の括弧の指定は [v0.14.0 開発版リファレンス](/reference/development/)で試せます。

コード欄にファイル名がある場合はその名前で保存します。例えば[ラベル印刷の例](/reference/constants/)を `labels.ceru` に保存し、同じフォルダーで `cerune run labels.ceru` を実行すると、用紙ごとのラベル数を確認できます。

[言語処理系の構成要素索引](/internals/components/)では、[名前解決](/internals/components/#name-resolution)や[型検査](/internals/components/#type-checker)を例に、言語の規則をコードのどこで確かめているか調べられます。

## 型

整数、浮動小数点、真偽値、文字列、配列、ユーザー定義型の種類と基本的な規則は[型](/reference/types/)にまとめています。

## 演算子

算術、比較、論理、ビット演算、式の評価順、優先順位、停止条件は[演算子](/reference/operators/)を参照してください。

## 数値変換

値を正確に保持する変換、浮動小数点の切り捨て・丸め・飽和、失敗条件は[数値変換](/reference/numeric-conversions/)を参照してください。

## 文字列

UTF-8、文字列の連結、バイト数、エスケープ、比較と不変性については[文字列](/reference/strings/)を参照してください。

## 束縛と再代入

宣言、`mut`による再代入、`infer`による型推論、ブロックスコープの規則は[変数と束縛](/reference/variables/)にまとめています。

## 定数

[定数と const fn](/reference/constants/) では、印刷するラベルの数から用紙の枚数を求め、その値を固定長配列の長さに使います。

## 関数

[関数](/reference/functions/)では引数と戻り値、実行開始点、関数を値として渡す方法を説明します。[ジェネリクスと型の制約](/reference/generics/)では、1つの関数で整数と浮動小数点数の範囲を調べます。

## 配列

固定長配列と動的配列の生成、コピー、更新、反復、制限事項は[配列](/reference/arrays/)にまとめています。

## タプル

[タプルと分解束縛](/reference/tuples/)では、関数から複数の値を返し、宣言や `match` で各要素に名前を付けます。

## 名前付き積型

`type`、フィールドの既定値、値の構築、`..base`を使った更新式は[名前付き積型](/reference/product-types/)を参照してください。

## 直和型とmatch

`enum`、値付きの選択肢、`match`文・式、ガードと網羅性は[直和型とmatch](/reference/enums-match/)を参照してください。

## 制御構文

[制御構文](/reference/control-flow/)では、`if` 文と `if` 式、繰り返し、`break`・`continue`、`match`、`defer` でブロックを抜けるときに関数を呼ぶ方法を説明します。

## モジュール

ファイルの`import`、公開指定の`pub`、名前空間、依存ファイルの規則は[モジュール](/reference/modules/)を参照してください。

## 主な構文と規則

- 数値の型を変えるときは変換先の型を指定します。
- 整数の桁あふれや配列の範囲外参照などでは実行を停止します。

### コメント

`//` から行末までが行コメントです。`/*` が入れ子になっているときは、`*/` が一番内側のコメントを閉じます。次の例では「1人4枚」までがコメントです。`4` に続いて、文字列に書いた `/* text */` がそのまま表示されます。

```cerune
/* カードを12枚配る。
   /* 3人で */ 1人4枚 */
print(12 / /* 人数 */ 3);
print("/* text */"); // 記号も表示する
```

## 値と外部とのやり取り

[配列](/reference/arrays/)では、保存用のコピーと関数内だけで読むスライスを扱います。[関数](/reference/functions/)では再帰と呼出し深さを説明します。[値と停止理由](/reference/results/)では、`Option` や `Result` を調べ、`?` で呼び出し元に戻る方法と `binding-else` で処理を続ける方法を比べます。

入力、ファイル、子プロセス、SQLite、TCP、C 関数は[標準モジュール](/reference/modules/)と、起動時に渡す接続設定を確認してください。

## 一次資料

- [言語リファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)
- [CLIリファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md)
- [機能一覧とロードマップ](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.ja.md)

## 実行例

[Option / Result / attempt](/reference/results/) · [入出力 / TCP / SQLite](/reference/io/) · [C / FFI](/reference/ffi/)
