---
title: 言語リファレンス
description: Cerune の型と値、式と制御、宣言とモジュール、外部とのやり取りに関する規則を調べるための目次です。
---

このリファレンスでは、公開版 v0.13.0 の文法と実行時の規則を扱います。コンパイラは実行前に名前の参照先と式の型を決めます。入力によって決まる配列の添字や演算結果は、実行時にも範囲を確かめます。

## 言語の設計と規則

| 項目 | 調べられること |
| --- | --- |
| [型システム](/types/overview/) | 式の型をどのように決め、引数や戻り値の型をどう確かめるか |
| [プログラミングパラダイム](/paradigms/overview/) | ループや関数をどう組み合わせるか。処理の書き方によって評価回数やメモリ使用量がどう変わるか |
| [構文プロファイル](/syntax/overview/) | 宣言の `let` や型推論の `infer` を書くかどうかをプロジェクトで指定する方法 |

[v0.14.0 開発版リファレンス](/reference/development/)では、型別名、名前付き積型の借用、辞書と集合、ハッシュ索引、字下げによるブロックや条件式の丸括弧の設定を扱います。

## 型と値

| 項目 | 主な規則 |
| --- | --- |
| [型の一覧](/reference/types/)・[数値変換](/reference/numeric-conversions/) | 値の範囲、リテラルの型、正確な変換、丸め、飽和 |
| [文字列](/reference/strings/) | UTF-8 のバイトと Unicode スカラー値、連結、比較、エスケープ |
| [配列](/reference/arrays/) | 固定長と動的な長さ、コピー、更新、スライスの借用 |
| [タプル](/reference/tuples/)・[名前付き積型](/reference/product-types/) | 複数の値をまとめる方法、分解束縛、フィールドの既定値と更新式 |
| [直和型と `match`](/reference/enums-match/) | 選択肢と付随する値、ガード、すべての場合を扱えているかの検査 |

## 宣言・式・制御

| 項目 | 主な規則 |
| --- | --- |
| [変数と束縛](/reference/variables/)・[定数と `const fn`](/reference/constants/) | 型注釈、再代入、名前を使える範囲、コンパイル時の計算 |
| [演算子](/reference/operators/) | 算術、比較、論理、ビット演算、優先順位と評価順序 |
| [制御構文](/reference/control-flow/) | 条件分岐、反復、`break`、`continue`、ブロックを抜けるときの `defer` |
| [関数](/reference/functions/)・[ジェネリクス](/reference/generics/) | 引数と戻り値、再帰、関数を値として渡す方法、型や配列長の指定 |
| [`Option`・`Result` と停止理由](/reference/results/) | `?` や `binding-else` による処理の継続や早期リターン、`attempt` で扱える失敗 |

## モジュールと入出力

[モジュール](/reference/modules/)の `import` で使う宣言を読み込み、`pub` で他のファイルに公開します。[標準モジュール一覧](/reference/standard-library/)から目的に合う関数を探せます。[入出力と外部接続](/reference/io/)と [C 関数の呼び出し](/reference/ffi/)では、プログラムが使う操作と実行時に許可する接続を確認できます。

## コメント

`//` から行末までが行コメントです。`/*` と `*/` で囲むコメントは入れ子にでき、`*/` は一番内側のコメントを閉じます。文字列の中では、同じ記号も文字として扱います。

次の例では「1人4枚」までがコメントです。`4` に続いて、`/* text */` がそのまま表示されます。

```cerune
/* カードを12枚配る。
   /* 3人で */ 1人4枚 */
print(12 / /* 人数 */ 3);
print("/* text */"); // 記号も表示する
```

## 実行と検証

ファイル名が付いた作例は表示された名前で保存します。例えば、定数の作例を `labels.ceru` に保存し、同じフォルダーで `cerune run labels.ceru` を実行すると、用紙ごとのラベル数を確認できます。[探索の作例](/examples/recipes/)では、同じ入力を使ってループ・再帰・クロージャを比較できます。

[プログラミング言語の仕組み](/how/overview/)では、式を解釈して実行するまでの流れを説明します。[言語処理系の構成要素索引](/internals/components/)から、名前解決や型検査を実装している箇所をたどれます。

## 一次資料

- [言語リファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)
- [CLIリファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md)
- [機能一覧とロードマップ](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.ja.md)
