---
title: ソースの整形と検査
description: cerune fmt のオプションと構文プロファイルの対応、整形結果を検査する方法、整形の前後で評価順とエラーの位置を確かめる方法を説明します。
---

**整形**は、プログラムの意味を保ちながら、宣言の書き方や空白、改行をそろえる処理です。`cerune fmt` は一つのファイルを構文解析し、宣言や条件がどこにあるかを調べてから表記を変えます。型検査の前にも使えます。

## 構文プロファイルと整形オプション

単独の `cerune fmt` はコマンドで指定した書き方を使います。[プロジェクトの整形](/syntax/projects/)には `cerune project fmt` を使い、`Cerune.toml` の `[syntax]` から同じ指定を読み取ります。

公開版 v0.13.0 では、宣言を始める `let` と、型推論を表す `infer` を個別に指定できます。

| `[syntax]` の値 | `let` の整形 | `infer` の整形 | 結果 |
| --- | --- | --- | --- |
| `optional`（既定） | `--let preserve` | `--infer preserve` | 各宣言の表記を保つ |
| `required` | `--let show` | `--infer show` | 省略されている語を補う |
| `forbidden` | `--let hide` | `--infer hide` | 対象の語を取り除く |

例えば `let = "required"` と `infer = "forbidden"` の組み合わせは `--let show --infer hide` に相当します。`let: i64 = 1;` では、`let` は変数名です。この宣言に `--let show` を使うと `let let: i64 = 1;` になります。先頭の `let` が宣言を示し、次の `let` は変数名のままです。

v0.14.0 開発版では、ブロックの書き方と条件全体の丸括弧も指定できます。

| 項目 | `[syntax]` の値 | 単独ファイルの整形 |
| --- | --- | --- |
| `blocks` | `either`（既定） | `--blocks preserve` |
| `blocks` | `braces` | `--blocks braces` |
| `blocks` | `indent` | `--blocks indent` |
| `conditions` | `either`（既定） | `--conditions preserve` |
| `conditions` | `parenthesized` | `--conditions parenthesized` |
| `conditions` | `bare` | `--conditions bare` |

各オプションの既定値は `preserve` です。宣言、ブロック、条件ごとに元の表記を保ちながら、演算子の前後の空白、改行、字下げを整えます。字下げは 1 段につきスペース 4 個です。文字列の中身やコメントの本文、`import` の順番は保ちます。

## 整形案の表示、保存、検査

整形案を見るときは、ファイル名と整形オプションを指定します。出力先を省くと画面に表示されます。次の指定を一つ加えると、結果を保存したり、差があるかを調べたりできます。

| 指定 | 動作 |
| --- | --- |
| `-o <file>` | 単独の `fmt` で、指定した出力先に保存する |
| `--write` | 変更があれば入力ファイルを更新する |
| `--check` | 元のファイルと整形案が一致すれば終了コード 0 を返す。差があれば `needs formatting` と表示し、終了コード 1 を返す |

`fmt` に `--check` を付けると、元のファイルを保ったまま整形結果との差を調べられます。名前や型が正しいかを調べるには `cerune check` を使います。整形済みのファイルを同じ設定でもう一度整形すると、結果は最初と同じです。この性質を**冪等性**と呼びます。

## 整形前後の評価順と短絡評価

[公開版 v0.13.0](/guide/getting-started/) で、荷物を 2 個ずつ調べます。両方とも 500 g を超えたときに `both` と表示します。`weigh` は受け取った重さを表示してその値を返すので、表示順から呼び出しの順番が分かります。

```cerune title="syntax_order.ceru"
fn weigh(grams: i64) -> i64 {
    print(grams);
    return grams;
}

limit: = 500;
if weigh(550) > limit && weigh(500) > limit {
    print("both");
}
if weigh(480) > limit && weigh(700) > limit {
    print("both");
}
print("done");
```

```sh
cerune run syntax_order.ceru
```

```text
550
500
480
done
```

最初の組は 550 g が条件に合うので、次の 500 g も調べます。500 g は上限と同じなので、条件全体は `false` です。

次の組は 480 g の時点で結果が決まります。`&&` の左側が `false` なので右側の `weigh(700)` を省き、`done` に進みます。これが[短絡評価](/how/evaluation/)です。

### 宣言の整形と再実行

次のコマンドで整形案を表示します。

```sh
cerune fmt syntax_order.ceru --let show --infer show
```

`limit: = 500;` が `let limit: infer = 500;` になります。`weigh` の引数 `grams: i64` や条件に使った `&&` はそのままです。

整形結果を `syntax_words.ceru` に保存し、同じ設定で整形結果を検査します。続いて型を検査し、実行します。

```sh
cerune fmt syntax_order.ceru --let show --infer show -o syntax_words.ceru
cerune fmt syntax_words.ceru --let show --infer show --check
cerune check syntax_words.ceru
cerune run syntax_words.ceru
```

`fmt` の検査は何も表示せず終了コード 0 を返します。`cerune check` は `OK syntax_words.ceru` と表示します。実行すると `550`、`500`、`480`、`done` の順に表示され、整形後も 700 g の判定を省いたことが分かります。

## 実行時エラーとソースの位置

整形で文の位置が変わると、同じ計算で停止しても診断の行や列が変わります。荷物の平均を求める計算で個数を 0 にし、すべての文を 1 行に書いてみます。

```cerune title="syntax_stop.ceru"
count: = 0; print(550); print(550 / count); print("done");
```

整形後のファイルを作り、二つの `run` を一つずつ実行します。

```sh
cerune fmt syntax_stop.ceru --let show --infer show -o syntax_stopped.ceru
cerune run syntax_stop.ceru
cerune run syntax_stopped.ceru
```

| 実行したファイル | 停止前の出力 | `division-by-zero` の位置 |
| --- | --- | --- |
| `syntax_stop.ceru` | `550` | 1 行 31 列 |
| `syntax_stopped.ceru` | `550` | 3 行 7 列 |

どちらも `550 / count` の先頭を指します。整形後は文ごとに改行が入り、割り算は 3 行目の `print(` に続きます。どちらも `print("done");` に進む前に同じ計算で止まります。[実行の記録](/cli/trace/)からも停止した式を調べられます。

## 開発版でのブロックと条件の整形

[v0.14.0 開発版を用意](/examples/preview/#ソースから開発版を実行する)し、最初の `syntax_order.ceru` を `Cargo.toml` と同じ場所に置きます。今度は宣言を元のままにして、ブロックを字下げにし、条件全体を丸括弧で囲みます。

```sh
cargo run --locked --bin cerune -- fmt syntax_order.ceru --blocks indent --conditions parenthesized -o syntax_checks.ceru
cargo run --locked --bin cerune -- fmt syntax_checks.ceru --blocks indent --conditions parenthesized --check
cargo run --locked --bin cerune -- run syntax_checks.ceru
```

最初の条件は `if (weigh(550) > limit && weigh(500) > limit):` になります。`--check` の終了コードは 0、実行結果は同じ 4 行です。

次に波括弧に戻し、条件全体を囲む省略可能な丸括弧を外した結果を表示します。

```sh
cargo run --locked --bin cerune -- fmt syntax_checks.ceru --blocks braces --conditions bare
```

`weigh(550)` のように関数を呼び出す丸括弧は残ります。[条件の丸括弧](/reference/development/#条件式を囲む丸括弧)は、値を選ぶ `if` 式でも指定できます。各分岐の値を囲む波括弧は `--blocks indent` でも残ります。
