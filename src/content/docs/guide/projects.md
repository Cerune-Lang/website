---
title: プロジェクト
description: アプリを名前で実行し、正常な出力と異常停止をテストします。
---

## カウンタを開く

[最初のプロジェクト](/guide/getting-started/#プロジェクトの作成)を作った場所で、カウンタの登録内容を確認します。

```sh
cd my-counter
cerune project list --manifest Cerune.toml
```

`Cerune.toml` の `[targets.count]` が、名前 `count` と入口 `src/main.ceru` を結びます。テストする引数と期待値は `Cerune.test.toml` で確認できます。

## 入力と結果を照合する

```sh
cerune project test preview --manifest Cerune.toml --tests Cerune.test.toml
cerune project check --manifest Cerune.toml --allow-read .
cerune project run count --manifest Cerune.toml --allow-read . -- -2
cerune project test --manifest Cerune.toml --tests Cerune.test.toml --allow-read .
```

`preview` で試験名と実行経路を確認できます。`--allow-read .` は、このディレクトリにある宣言済みソースをコンパイラが読むための指定です。`--` の後の `-2` がアプリに届き、1を足した `-1` が表示されます。

| テスト | 何を確かめるか |
| --- | --- |
| `count-unit` | カウンタの計算を HIR で検査 |
| `next-negative` | 負の引数を VM で処理し、出力を照合 |
| `next-overflow` | 桁あふれの停止理由・位置と、停止前の出力を照合 |

`next-overflow` は HIR・MIR・SSA・VM で実行します。ひな形の `src/counter.ceru` の2行12列で `integer-overflow` が起き、それまでの出力も期待どおりなら `PASS` です。

## 宣言の書き方をそろえる

`my-counter` で次のコマンドを実行すると、整形案を確認できます。保存するときは末尾に `--write` を加えます。

```sh
cerune project fmt src/main.ceru --manifest Cerune.toml --allow-read .
```

例えば `Cerune.toml` の `[syntax]` に `let = "required"` と `infer = "forbidden"` を指定すると、`x: infer = 0;` は `let x: = 0;` になります。検査とエディタの整形にもこの指定が適用されます。[表記の選び方](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/syntax-profile.ja.md)

## エディタで依存ファイルも検査する

エディタの LSP クライアントで、`.ceru` の言語 ID を `cerune`、作業ディレクトリを `my-counter` に設定します。起動コマンドには次の1行を指定します。

```sh
cerune project lsp count --manifest Cerune.toml --allow-read .
```

サーバーは許可されたディレクトリ内で、プロジェクトが宣言したソースを読みます。編集中の本文と同梱モジュールだけを使う場合は `cerune lsp` で起動できます。[エディタの設定](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md)

## 同じ時刻を渡して8通りの実行を比べる

[v0.13.0 のソースを取得](/guide/getting-started/#本体のサンプル)し、リポジトリ直下で[2件のテスト](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/project_timing/Cerune.test.toml)を実行します。HIR、MIR、SSA、4種類の SSA 最適化、VM を比べます。

```sh
cerune project test --manifest examples/project_timing/Cerune.toml --tests examples/project_timing/Cerune.test.toml --allow-read examples/project_timing
```

`elapsed` は 0 と 77 ナノ秒を渡し、経過時間が毎回 77 になることを調べます。`short` は 0 だけを渡します。`sum` を表示したあと、16行15列で `clock-samples-exhausted` により停止すれば合格です。全件が一致すると `PASS` が16件並びます。

## 参照するライブラリを固定する

`project pack` で公開するライブラリを `.cerupkg` にまとめ、`project catalog` で名前・版・SHA-256 の一覧を作ります。利用側は `project fetch` で許可した HTTPS 配布元から取得できます。`project lock` は選んだ版やソースの SHA-256 を `Cerune.lock` に記録します。

## ビルドと配布

`project build native` の `--plan` で入口・対象・リンカ・出力先を確認できます。`project release` では `plan` で対象を決め、`verify` で必須テストと実行ファイルを検査し、`package` で梱包後の実行結果も照合します。

[設定・依存パッケージ・配布手順](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/project-core.ja.md) · [CLI](/cli/overview/)
