---
title: Cerune Docs
description: Cerune のプログラムを実行し、計算や停止理由をソースと照合する方法。
template: splash
hero:
  title: Cerune Docs
  tagline: 同じプログラムを4通りに実行し、ソースの式がどの命令になるか確かめます。
  actions:
    - text: v0.13.0 の導入と実行
      link: /guide/getting-started/
      icon: right-arrow
    - text: 作品ギャラリー
      link: /examples/gallery/
      icon: right-arrow
      variant: secondary
    - text: Tint* で試す
      link: https://tint.hokutaka.dev/
      icon: external
      variant: minimal
---

Cerune は静的型付けの実験用プログラミング言語です。中間表現を直接実行したときと VM で実行したときの結果を比べ、命令から元の式をたどれます。たとえば、次の足し算はどこで実行されるでしょうか。

```cerune
print(40 + 2);
```

出力は **42** です。[生成過程を見る](/internals/overview/)では、足し算を表す `add.i64` を中間表現と VM の命令列で探します。

| 試したいこと | 手順 |
| --- | --- |
| 料金計算を例に、言語の規則からコンパイラの働き、実行結果の検証までを学ぶ | [プログラミング言語の仕組み](/how/overview/) |
| Lexer や SSA の役割と実装箇所を探す | [言語処理系の構成要素索引](/internals/components/) |
| はかりの値を関数に渡すときの型を調べる | [型システム](/types/overview/) |
| 荷物を数える方法を変え、結果やメモリの使用量を比べる | [プログラミングパラダイム](/paradigms/overview/) |
| 宣言や条件の書き方を選んで整形する | [構文プロファイル](/syntax/overview/) |
| 42 がいつ出力されるか調べる | [VM の11命令を追う](/guide/bytecode/) |
| 途中で切れた日本語の名前を見つける | [バイト数を読み、結果を調べる](/reference/results/) |
| プログラムを保存して実行する | [IR と VM 命令の読込み](/cli/overview/#run-image) |
| 在庫の少ない棚を探す | [ループ、再帰、クロージャを比べる](/examples/recipes/) |
| 値の型やコピーの規則を調べる | [言語リファレンス](/reference/overview/) |
| アプリに名前を付け、入力と出力をテストする | [プロジェクト](/guide/projects/) |
| 文字列、数値、時刻などの関数を探す | [標準モジュール一覧](/reference/standard-library/) |
| ゼロ除算が起きた呼出しを調べる | [停止した式を追う](/cli/trace/) |
| 実行・観測・ビルドを使い分ける | [CLI](/cli/overview/) |
| 配列の一部を読み、C 関数を呼ぶ | [サンプル](/examples/overview/) |
| 入力に合わせて絵を動かす | [描画とイベント](/guide/drawing/) |
| 画素を比較する、処理を取り消す | [GPU 描画](/examples/gallery/) · [非同期処理](/reference/io/) |
| 色の成分ごとに計算をたどる | [色を混ぜて並列計算を試す](/guide/compute/) |
| 公開版と開発中の機能を見比べる | [ロードマップ](/guide/roadmap/) |

[v0.13.0 の変更点](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/v0.13.0-notes.ja.md) · [言語仕様](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md) · [CLI 仕様](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md)
