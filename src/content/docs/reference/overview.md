---
title: 言語リファレンス
description: Ceruneの型、構文、対応機能の概要。
---

ここではCeruneの主要な言語機能をまとめます。型の厳密な意味、評価順、停止条件は[言語リファレンス（一次資料）](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)で定義されています。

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

## 関数

関数の定義、引数、戻り値、ジェネリクス、実行開始点については[関数](/reference/functions/)を参照してください。

## 配列

固定長配列と動的配列の生成、コピー、更新、反復、制限事項は[配列](/reference/arrays/)にまとめています。

## 名前付き積型

`type`、フィールドの既定値、値の構築、`..base`を使った更新式は[名前付き積型](/reference/product-types/)を参照してください。

## 直和型とmatch

`enum`、値付きの選択肢、`match`文・式、ガードと網羅性は[直和型とmatch](/reference/enums-match/)を参照してください。

## 制御構文

条件分岐、繰り返し、`break`・`continue`、`enum`の分岐は[制御構文](/reference/control-flow/)を参照してください。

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

[配列](/reference/arrays/)では、保存用のコピーと関数内だけで読むスライスを扱います。[関数](/reference/functions/)では再帰と呼出し深さを説明します。値の有無や処理結果には [Option と Result](/reference/enums-match/) を使えます。

入力、ファイル、子プロセス、SQLite、TCP、C 関数は[標準モジュール](/reference/modules/)と、起動時に渡す接続設定を確認してください。

## 一次資料

- [言語リファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)
- [CLIリファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md)
- [機能一覧とロードマップ](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.ja.md)

## 実行例

[Option / Result / attempt](/reference/results/) · [入出力 / TCP / SQLite](/reference/io/) · [C / FFI](/reference/ffi/)
