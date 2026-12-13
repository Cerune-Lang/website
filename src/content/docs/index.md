---
title: Cerune Docs
description: Cerune のプログラムを実行し、計算や停止理由をソースと照合する方法。
template: splash
hero:
  title: Cerune Docs
  tagline: 同じプログラムを4通りに実行し、ソースの式がどの命令になるか確かめます。
  actions:
    - text: 最初のプログラム
      link: /guide/getting-started/
      icon: right-arrow
    - text: 作品ギャラリー
      link: /examples/gallery/
      icon: right-arrow
      variant: secondary
    - text: Tint で試す
      link: https://tint.hokutaka.dev/
      icon: external
      variant: minimal
---

Cerune は静的型付けの実験用プログラミング言語です。たとえば次の足し算はどこで実行されるでしょうか。

```cerune
count: i64 = 40;
additional: i64 = 2;
print(count + additional);
```

出力は **42** です。[生成過程を見る](/internals/overview/)では、足し算を表す `add.i64` を中間表現と VM の命令列で探します。

| 試したいこと | 手順 |
| --- | --- |
| 42 がいつ出力されるか調べる | [VM の11命令を追う](/guide/bytecode/) |
| 値の型やコピーの規則を調べる | [言語リファレンス](/reference/overview/) |
| アプリに名前を付け、入力と出力をテストする | [プロジェクト](/guide/projects/) |
| 実行・観測・ビルドを使い分ける | [CLI](/cli/overview/) |
| 配列の一部を読み、C 関数を呼ぶ | [サンプル](/examples/overview/) |
| 画素を比較する、処理を取り消す | [GPU 描画](/examples/gallery/) · [非同期処理](/reference/io/) |
| 色の成分ごとに計算をたどる | [色を混ぜて並列計算を試す](/guide/compute/) |
| 公開版と開発中の機能を見比べる | [ロードマップ](/guide/roadmap/) |

[Cerune v0.11.0](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.11.0-notes.ja.md) · [言語仕様](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/reference/language.ja.md) · [CLI 仕様](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/reference/cli.ja.md)
