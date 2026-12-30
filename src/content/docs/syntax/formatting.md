---
title: 整形の前後で実行結果を比べる
description: cerune fmt で宣言と条件を整え、もう一度整形したときの差、関数を呼ぶ順番、ゼロ除算で止まる位置を確かめます。
---

[公開版 v0.13.0](/guide/getting-started/) の `cerune fmt` で、宣言に `let` と `infer` を付けます。元のファイルを手元に残して、同じ入力に対してどの関数がどの順に呼ばれるかを比べましょう。

## 呼び出された順に重さを表示する

荷物を 2 個ずつ調べ、両方とも 500 g を超えたら `both` と表示します。`weigh` は受け取った重さを表示し、その値を返します。`weigh` を呼ぶ箇所は 4 つです。実際に表示される重さを予想してみてください。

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

最初の組は 550 g が条件に合うので、次の 500 g も調べます。500 g は上限と同じなので、`both` を表示する条件から外れます。

次の組は 480 g の時点で結果が決まります。`&&` の左側が `false` なので右側の `weigh(700)` を省き、`done` に進みます。これが[短絡評価](/how/evaluation/)です。

## 整形案を表示してから保存する

単独の `fmt` はコマンドで指定した表記を使います。まず、整形案を画面に表示します。

```sh
cerune fmt syntax_order.ceru --let show --infer show
```

`limit: = 500;` が `let limit: infer = 500;` になります。`weigh` の引数 `grams: i64` や条件に使った `&&` はそのままです。

`-o` の後に新しいファイル名を指定して保存します。次に、保存したファイルを同じ設定でもう一度整形したら差が出るかを `--check` で確かめます。

```sh
cerune fmt syntax_order.ceru --let show --infer show -o syntax_words.ceru
cerune fmt syntax_words.ceru --let show --infer show --check
cerune check syntax_words.ceru
cerune run syntax_words.ceru
```

- `fmt --check` は差がなければ何も表示せず、終了コード 0 を返します。差があれば `needs formatting` と表示し、終了コード 1 を返します。同じ操作を何度繰り返しても最初の結果と同じになる性質を冪等性と呼びます。
- `cerune check` は変数名や型も検査し、ここでは `OK syntax_words.ceru` と表示します。
- `cerune run` の出力は `550`、`500`、`480`、`done` の順です。整形前と同じ順番で重さを調べ、700 g の判定を省いています。

入力ファイルを直接更新するときは `-o syntax_words.ceru` を `--write` に置き換えます。`Cerune.toml` の設定に合わせるときは [`project fmt`](/syntax/projects/) を使います。

## 停止した式を探す

荷物の平均の重さを求める計算で、試しに個数を 0 にします。位置の変化を見るため、すべての文を 1 行に書きます。

```cerune title="syntax_stop.ceru"
count: = 0; print(550); print(550 / count); print("done");
```

整形後のファイルを作り、二つの `run` を一つずつ実行します。どちらもゼロ除算で止まる例です。

```sh
cerune fmt syntax_stop.ceru --let show --infer show -o syntax_stopped.ceru
cerune run syntax_stop.ceru
cerune run syntax_stopped.ceru
```

| 実行したファイル | 停止前の出力 | `division-by-zero` の位置 |
| --- | --- | --- |
| `syntax_stop.ceru` | `550` | 1 行 31 列 |
| `syntax_stopped.ceru` | `550` | 3 行 7 列 |

どちらの位置も `550 / count` の先頭を指します。整形後は文ごとに改行が入り、割り算は 3 行目の `print(` に続きます。どちらも `print("done");` に進む前に同じ計算で止まります。[停止した式を追う](/cli/trace/)では、実行の記録から原因を探せます。

## 開発版で字下げと丸括弧を変える

[v0.14.0 開発版を用意](/examples/preview/#ソースから開発版を実行する)し、最初の `syntax_order.ceru` を `Cargo.toml` と同じ場所に置きます。今度は宣言を元のままにして、ブロックを字下げにし、条件全体を丸括弧で囲みます。

```sh
cargo run --locked --bin cerune -- fmt syntax_order.ceru --blocks indent --conditions parenthesized -o syntax_checks.ceru
cargo run --locked --bin cerune -- fmt syntax_checks.ceru --blocks indent --conditions parenthesized --check
cargo run --locked --bin cerune -- run syntax_checks.ceru
```

最初の条件は `if (weigh(550) > limit && weigh(500) > limit):` になります。`--check` の終了コードは 0、実行結果は同じ 4 行です。

今度は波括弧に戻し、条件全体を囲む省略可能な丸括弧を外した結果を表示します。

```sh
cargo run --locked --bin cerune -- fmt syntax_checks.ceru --blocks braces --conditions bare
```

`weigh(550)` のように関数の呼び出しに使う丸括弧は残ります。[値を選ぶ `if` 式](/reference/development/#条件の括弧を選ぶ)でも条件の丸括弧を変えられます。各分岐の値を囲む波括弧は、`--blocks indent` でも残ります。

## 設定とコマンドを対応させる

`Cerune.toml` の `[syntax]` に指定する値と、同じ表記に整える単独の `fmt` のオプションを示します。`let` と `infer` は公開版 v0.13.0 で使えます。v0.14.0 開発版では `blocks` と `conditions` も選べます。

| 項目 | `[syntax]` の値 | 単独ファイルの整形 |
| --- | --- | --- |
| `let` または `infer` | `optional`（既定） | `--let preserve` または `--infer preserve` |
| `let` または `infer` | `required` | `--let show` または `--infer show` |
| `let` または `infer` | `forbidden` | `--let hide` または `--infer hide` |
| `blocks` | `either`（既定） | `--blocks preserve` |
| `blocks` | `braces` | `--blocks braces` |
| `blocks` | `indent` | `--blocks indent` |
| `conditions` | `either`（既定） | `--conditions preserve` |
| `conditions` | `parenthesized` | `--conditions parenthesized` |
| `conditions` | `bare` | `--conditions bare` |

`optional` と `either` はどちらの書き方も受け付けます。対応する `preserve` は、空白や改行を整えながら、宣言、ブロック、条件ごとに選んだ書き方を保ちます。

例えば `let = "required"` と `infer = "forbidden"` なら `--let show --infer hide` に相当します。[4 項目の組み合わせ](/syntax/playground/)を選ぶと、設定、コマンド、整形後のコードをまとめて確認できます。
