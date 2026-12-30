---
title: プロジェクト
description: ターゲットの登録、アプリの実行、出力と停止位置のテスト、エディタの設定、依存ライブラリの固定から配布までを説明します。
---

Cerune の**プロジェクト**では、アプリやテストを実行するための設定を `Cerune.toml` にまとめます。どのディレクトリにソースがあるか、どのファイルから実行を始めるかをここで指定します。以下では公開版 v0.13.0 を使います。

## ターゲットと入口のファイル

**ターゲット**は、名前を付けて登録したアプリやテストです。`Cerune.toml` の `[targets.count]` は、アプリ名 `count` と入口のファイル `src/main.ceru` を結びます。

[最初のプロジェクト](/guide/getting-started/#プロジェクトの作成)で作成した `my-counter` の親ディレクトリから、ターゲットの一覧を表示します。

```sh
cd my-counter
cerune project list --manifest Cerune.toml
```

`count` は既定のアプリです。ほかに `count-test` と `count-overflow` の二つのテスト用ターゲットがあります。

## アプリの実行とテストの期待値

`Cerune.test.toml` には、テストごとに実行するターゲット、引数、期待する出力と終了のしかたを記します。実行時エラーを確かめるテストでは、停止の理由や位置も指定できます。

`project test preview` で対象と実行経路を確認し、`project check` で各ターゲットを検査します。続いて `project run` でアプリを 1 回実行し、`project test` でテストをまとめて実行します。

```sh
cerune project test preview --manifest Cerune.toml --tests Cerune.test.toml
cerune project check --manifest Cerune.toml --allow-read .
cerune project run count --manifest Cerune.toml --allow-read . -- -2
cerune project test --manifest Cerune.toml --tests Cerune.test.toml --allow-read .
```

`--allow-read .` は、現在のディレクトリ内でプロジェクトが指定したソースの読み取りを許可します。`--` の後の `-2` がアプリに届き、1 を足した `-1` が表示されます。

| テスト | 何を確かめるか |
| --- | --- |
| `count-unit` | HIR で `counter::next(4) == 5` の結果が `true` になること |
| `next-negative` | VM で引数 `-2` を渡すと `-1` が表示されること |
| `next-overflow` | `counting` と表示した後、`i64` の最大値に 1 を足すと桁あふれで停止すること |

`next-overflow` は HIR、MIR、SSA、VM の 4 経路で実行します。ひな形の `src/counter.ceru` の 2 行 12 列で `integer-overflow` が起き、停止前の出力も一致すれば合格です。3 件のテストがすべて成功すると `PASS` が 6 行表示されます。

## 構文プロファイルと宣言の整形

`Cerune.toml` の `[syntax]` で指定した表記は、[プロジェクトの検査と整形](/syntax/projects/)やエディタでの整形に使われます。例えば `let = "required"` と `infer = "forbidden"` を指定すると、宣言に `let` を付け、型を推論するときに `infer` を省きます。

`my-counter` でこの設定を試すには、`src/main.ceru` の `print(counter::next(4));` を `x: infer = 4;` と `print(counter::next(x));` の 2 行に置き換えます。次のコマンドで整形案を確認します。

```sh
cerune project fmt src/main.ceru --manifest Cerune.toml --allow-read .
```

整形案では宣言が `let x: = 4;` になります。保存するにはコマンドの末尾に `--write` を加えます。

## 言語サーバーによる依存ファイルの検査

`project lsp` で起動した言語サーバーは、選んだターゲットとそこから読み込むファイルを、保存前の編集も含めて検査します。`count` なら `src/main.ceru` と、そこから読み込む `src/counter.ceru` が対象です。

エディタの LSP クライアントで、`.ceru` の言語 ID を `cerune`、作業ディレクトリを `my-counter` に設定します。起動コマンドには次の 1 行を指定します。

```sh
cerune project lsp count --manifest Cerune.toml --allow-read .
```

サーバーは許可されたディレクトリ内で、プロジェクトが宣言したソースを読みます。編集中の本文と同梱モジュールだけを使う場合は `cerune lsp` で起動できます。[エディタの設定](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md)

## 時刻を指定した実行テスト

テストの `clock_samples_ns` に時刻をナノ秒単位で並べると、`time::monotonic_ns()` を呼ぶたびに、先頭から順にその値を受け取れます。毎回同じ値を使って、経過時間の計算や、用意した時刻を使い切ったときの動作を確かめられます。

[v0.13.0 のソースを取得](/guide/getting-started/#本体のサンプル)し、リポジトリ直下で[2 件のテスト](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/project_timing/Cerune.test.toml)を実行します。それぞれ HIR、MIR、SSA、4 種類の最適化を個別に施した SSA、VM の 8 経路で実行します。

```sh
cerune project test --manifest examples/project_timing/Cerune.toml --tests examples/project_timing/Cerune.test.toml --allow-read examples/project_timing
```

`elapsed` は 0 と 77 を渡します。`sum`、合計の `5550`、経過時間の `77` が順に出力されれば合格です。`short` は 0 だけを渡します。`sum` と表示した後、2 回目の時刻の読み取りで 16 行 15 列の `clock-samples-exhausted` が起きれば合格です。すべて一致すると `PASS` が 16 行表示されます。

## 依存ライブラリの取得とバージョンの固定

`project pack` で公開するライブラリを `.cerupkg` にまとめ、`project catalog` で名前・版・SHA-256 の一覧を作ります。利用側は `project fetch` で許可した HTTPS 配布元から取得できます。`project lock` は選んだ版やソースの SHA-256 を `Cerune.lock` に記録します。

## ビルドと配布

`project build native` の `--plan` で入口・対象・リンカ・出力先を確認できます。`project release` では `plan` で対象を決め、`verify` で必須テストと実行ファイルを検査し、`package` で梱包後の実行結果も照合します。

[設定・依存パッケージ・配布手順](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/project-core.ja.md) · [CLI](/cli/overview/)
