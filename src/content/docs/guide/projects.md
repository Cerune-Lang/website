---
title: プロジェクト
description: アプリを名前で実行し、正常な出力と異常停止をテストします。
---

## カウンタを作る

`my-counter` がまだない場所で実行します。

```sh
cerune project init my-counter
cd my-counter
cerune project list --manifest Cerune.toml
```

`Cerune.toml` の `[targets.count]` が、名前 `count` と入口 `src/main.ceru` を結びます。テストする引数と期待値は `Cerune.test.toml` で確認できます。

## 入力と結果を照合する

```sh
cerune project check --manifest Cerune.toml --allow-read .
cerune project run count --manifest Cerune.toml --allow-read . -- -2
cerune project test --manifest Cerune.toml --tests Cerune.test.toml --allow-read .
```

`--allow-read .` は、このディレクトリにある宣言済みソースをコンパイラが読むための指定です。`--` の後の `-2` がアプリに届き、1を足した `-1` が表示されます。

| テスト | 何を確かめるか |
| --- | --- |
| `count-unit` | カウンタの計算を HIR で検査 |
| `next-negative` | 負の引数を VM で処理し、出力を照合 |
| `next-overflow` | 桁あふれの停止理由・位置と、停止前の出力を照合 |

`next-overflow` は HIR・MIR・SSA・VM で実行します。ひな形の `src/counter.ceru` の1行41列で `integer-overflow` が起き、それまでの出力も期待どおりなら `PASS` です。

## 参照するライブラリを固定する

`project pack` で公開するライブラリを `.cerupkg` にまとめ、`project catalog` で名前・版・SHA-256 の一覧を作ります。利用側は `project fetch` で許可した HTTPS 配布元から取得できます。`project lock` は選んだ版やソースの SHA-256 を `Cerune.lock` に記録します。

## ビルドと配布

`project build native` の `--plan` で入口・対象・リンカ・出力先を確認できます。`project release` では `plan` で対象を決め、`verify` で必須テストと実行ファイルを検査し、`package` で梱包後の実行結果も照合します。

[設定・依存パッケージ・配布手順](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/design/project-core.ja.md) · [CLI](/cli/overview/)
