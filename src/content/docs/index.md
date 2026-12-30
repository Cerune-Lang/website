---
title: Cerune Docs
description: Cerune の型、プログラミングパラダイム、構文プロファイルと、ソースから実行結果をたどる方法を紹介します。
template: splash
hero:
  title: Cerune Docs
  tagline: ソースに書いた式が、どの命令になり、どの順に実行されるかをたどれます。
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

Cerune は、静的型付けの汎用プログラミング言語です。コンパイラは名前の参照先や式の型、評価順序を決め、共通の中間表現 Cerune IR（HIR）に記録します。HIR を直接実行する場合も、仮想マシン（VM）や実行ファイルを使う場合も、同じ言語の規則に従います。

| 言語の設計 | 何を決めるか |
| --- | --- |
| [型システム](/types/overview/) | 式が表す値と、その値に使える演算。型の推論と検査の規則 |
| [プログラミングパラダイム](/paradigms/overview/) | 変数の更新、関数の組み合わせ、データの配置など、処理をどう表すか |
| [構文プロファイル](/syntax/overview/) | 同じ意味を表す複数の書き方のうち、プロジェクトでどれを受け付けるか |

例えば、次の式は整数の加算を行い、`42` を表示します。

```cerune
print(40 + 2);
```

[コンパイラ内部](/internals/overview/)では、加算を表す `add.i64` が HIR と VM の命令列にどのように現れるかを確認できます。[バイトコードと VM の実行](/guide/bytecode/)では、命令を一つずつ進めて、計算した値が出力されるまでを追えます。

| 分野 | 資料 |
| --- | --- |
| 言語の規則と処理系 | [プログラミング言語の仕組み](/how/overview/) · [言語処理系の構成要素索引](/internals/components/) |
| 構文・型・関数 | [言語リファレンス](/reference/overview/) · [標準モジュール一覧](/reference/standard-library/) |
| 実行・検証・配布 | [CLI](/cli/overview/) · [プロジェクト管理](/guide/projects/) · [実行記録と停止理由](/cli/trace/) |
| 書き方の比較 | [プログラムの作例](/examples/overview/) · [探索と集計](/examples/recipes/) · [結果とエラー処理](/reference/results/) |
| 入出力と計算 | [外部接続と非同期処理](/reference/io/) · [描画とイベント](/guide/drawing/) · [並列計算](/guide/compute/) |
| 対応状況 | [ロードマップ](/guide/roadmap/) · [開発版リファレンス](/reference/development/) |

[v0.13.0 の変更点](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/v0.13.0-notes.ja.md) · [言語仕様](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md) · [CLI 仕様](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md)
