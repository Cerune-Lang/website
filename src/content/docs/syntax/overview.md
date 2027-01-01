---
title: 構文プロファイル
description: Cerune のプロジェクトや対話入力で使う表記を選べます。宣言や条件、ブロック、関数の本体に使える表記と、型や実行への影響を説明します。
---

**構文プロファイル**（Syntax Profile）は、同じ意味を表す複数の書き方のうち、プロジェクトや対話入力でどれを認めるかを定める規則です。例えば、変数を宣言するたびに `let` を書くと、代入が続く中で新しい名前を見つけやすくなります。宣言を短く書きたいときは、名前の後の `:` を目印にして `let` を省けます。

## 文法とプロジェクトの規則

Cerune の文法は、宣言や条件に使える記号とその並びを定めます。プロジェクトで使う表記は `Cerune.toml` の `[syntax]` で、[対話入力で使う表記](#対話入力で使う表記を選ぶ)は `cerune repl syntax set` で指定します。プロジェクトで指定を省いた項目には既定値が適用されます。対話入力の `set` で省いた項目は、現在の設定を保ちます。

| 項目 | 選べる表記 | 対応する版 |
| --- | --- | --- |
| `let` | 宣言の先頭に `let` を付けるか、省くか | 公開版 v0.13.0 から |
| `infer` | 型を推論するときに `:` の後に `infer` を書くか、省くか | 公開版 v0.13.0 から |
| `blocks` | 本体を波括弧で囲むか、行末の `:` と字下げで示すか | v0.14.0 開発版 |
| `conditions` | 条件全体を丸括弧で囲むか、省略できる丸括弧を外すか | v0.14.0 開発版 |
| `function_bodies` | 関数が返す値を `return 式;` で書くか、`=> 式;` で書くか | v0.14.0 開発版 |

[プロジェクトの検査](/syntax/projects/)では、ソースを読んで各項目の規則に合うかを調べます。[整形](/syntax/formatting/)では、同じ規則に沿って表記をそろえます。どの表記を選んでも、[型の決まり方](/types/overview/)、変数を使える範囲、式を評価する順番は同じです。

## 宣言と型推論

次の四つの宣言は、いずれも初期値 `0` から `count` の型を `i64` と推論します。`let` と `infer` はそれぞれ独立に選べます。

| 宣言の先頭 | `infer` を省く | `infer` を書く |
| --- | --- | --- |
| `let` を省く | `mut count: = 0;` | `mut count: infer = 0;` |
| `let` を付ける | `let mut count: = 0;` | `let mut count: infer = 0;` |

`mut` は、後から `count` に新しい値を代入できるようにします。`count: = 0;` は新しい変数の宣言で、`count = 0;` はすでにある変数への代入です。`let` を省いても宣言の `:` は残ります。

- `let mut count: i64 = 0;` のように型名を明記した宣言には `let` の設定だけが効きます。関数の引数や定数には、それぞれの宣言の書き方を使います。
- タプルの各要素に名前を付ける `(x, y): = pair;` では、`let` は `(` の前、`infer` は `):` の後に置きます。
- `for` の初期化で変数を宣言するときも両方の設定が効きます。`for (i:, grams: in borrow weights)` では、添字 `i` と要素 `grams` がそれぞれ一つの宣言です。
- 列挙値からフィールドを取り出す `binding-else` では、`let` の設定が宣言の先頭に効きます。`E::A { x: n }` の `x: n` はフィールド `x` の値に `n` と名前を付ける指定なので、`infer` の設定にかかわらずこの形で書けます。

## ブロックと条件

公開版 v0.13.0 でも、`if grams > 500` と `if (grams > 500)` のどちらも使えます。v0.14.0 開発版では、`if (grams > 500):` のように、条件全体を囲む丸括弧と本体の始まりを示す `:` を組み合わせられます。`conditions` は条件に、`blocks` は本体に効きます。

| 対象 | `conditions` | `blocks` |
| --- | --- | --- |
| `if` 文とその `else if` | 条件全体 | `else` を含む各分岐の本体 |
| 値を選ぶ `if` 式とその `else if` | 条件全体 | 各分岐の値は波括弧で囲む |
| `while` | 条件全体 | ループの本体 |
| `for` | 見出し全体の丸括弧は必須 | ループの本体 |
| 名前付き関数（`const fn` を含む） | 引数の丸括弧は必須 | `return` などの文を含む本体 |

`blocks` は文が一つ以上ある本体で使えます。パターンに一致しないときに実行する `binding-else` の `else` 節も対象です。空の本体は `{}` と書き、無名関数や `match` の本体は波括弧で囲みます。

字下げにはスペースを使います。最初の文は見出しより深くし、同じ段の文は先頭をそろえます。空行やコメントだけの行を飛ばして、次の文の位置を読みます。代入や関数呼び出しの末尾には、字下げを使うときも `;` を書きます。整形器は 1 段をスペース 4 個にそろえます。

## 宣言と再代入の違い

[公開版 v0.13.0](/guide/getting-started/) で、500 g を超える荷物を数えます。`borrow weights` で配列を借り、`for` で先頭から順に重さを `grams` に取り出します。

```cerune title="syntax_count.ceru"
weights: = [500, 550, 700, 480, 550];
mut count: = 0;
for (grams: in borrow weights) {
    if grams > 500 {
        count = count + 1;
    }
}
print(count);
```

```sh
cerune run syntax_count.ceru
```

```text
3
```

500 g ちょうどの荷物は条件から外れます。550 g の荷物は 2 個とも数えるので、700 g の荷物と合わせて 3 個です。

2 行目を表の四つの宣言のどれに変えても、結果は `3` です。次に `mut` を外すと、5 行目の `count` を指して、変更できない変数への代入だと診断が出ます。

## 字下げで決まるブロックの範囲

[v0.14.0 開発版を用意](/examples/preview/#ソースから開発版を実行する)し、次のファイルを `Cargo.toml` と同じフォルダーに保存します。先ほどの宣言に `let` と `infer` を付け、条件を丸括弧で囲み、本体を字下げで示します。

```cerune title="syntax_indent.ceru"
let weights: infer = [500, 550, 700, 480, 550];
let mut count: infer = 0;
for (let grams: infer in borrow weights):
    if (grams > 500):
        count = count + 1;
print(count);
```

```sh
cargo run --locked --bin cerune -- run syntax_indent.ceru
```

```text
3
```

`print(count);` を `for` と同じ位置に置くと、ループが終わった後で一度だけ表示します。スペース 4 個分右に移して `if` とそろえると、荷物を一つ調べるたびに表示します。結果は `0`、`1`、`2`、`2`、`3` の 5 行です。

表示する位置を戻し、`grams > 500` を `grams >= 500` にすると、先頭の 500 g も数えて `4` になります。`print` を置く位置で表示の回数が変わり、比較演算子で数える荷物が変わります。

## 関数の戻り値を式で書く

v0.14.0 開発版では、名前を付けた `fn` や `const fn` の本体が `return 式;` の一文なら、戻り値の型に続けて `=> 式;` と書けます。荷物が 500 g を超えるかを調べる関数を比べます。

| `function_bodies` | `exceeds` の書き方 |
| --- | --- |
| `block` | `fn exceeds(grams: i64) -> bool { return grams > 500; }` |
| `expression` | `fn exceeds(grams: i64) -> bool => grams > 500;` |

どちらも `exceeds(500)` は `false`、`exceeds(550)` は `true` を返します。既定の `either` では関数ごとに書き方を選べます。`return` 文を使うときは、`blocks` で波括弧か字下げを選べます。

複数の文を実行する関数や戻り値の型が `void` の関数にはブロックを使います。無名関数の本体は波括弧で囲みます。[構文プロファイルの比較画面](/syntax/playground/)では、5 項目を一つずつ変えて、どの行の表記が変わるかを確認できます。

## 対話入力で複数行を実行する

`cerune repl` で、`else` がどちらの `if` に続くかを試せます。[v0.14.0 開発版の準備](/examples/preview/#ソースから開発版を実行する)を終えたら、`Cargo.toml` のあるフォルダーで、対話入力に使う設定を表示します。

```sh
cargo run --locked --bin cerune -- repl syntax show
```

既定の **Freeform** では、変数の宣言に `let` を付けるか、型を推論するときに `infer` を書くかを選べます（`optional`）。ブロックの書き方、条件を囲む丸括弧の有無、関数の本体を一つの式で書ける場合の表記も、文法の範囲で自由に選べます（`either`）。

```toml
[syntax]
let = "optional"
infer = "optional"
blocks = "either"
conditions = "either"
function_bodies = "either"
```

次の例は Freeform で実行できます。すでに設定を変えている場合は、表示された規則に合わせて入力します。

```sh
cargo run --locked --bin cerune -- repl
```

端末に `cerune>` と表示されたら、次の行を順に入力します。Enter を押すと改行が入り、続きの行には `...` が表示されます。空行やコメントを挟んでも、`:run` まで入力を続けられます。

```text
fn exceeds(grams: i64) -> bool => grams > 500;
grams: = 500;
mut label: = "pending";
if grams > 0:
    if exceeds(grams):
        label = "review";

    else:
        label = "ready";
print(label);
:run
:quit
```

500 g は上限と同じなので、`exceeds(grams)` は `false` を返します。内側の `if` と先頭をそろえた `else` が選ばれ、`ready` が表示されます。もう一度起動して `else:` と次の行をスペース 4 個分ずつ左に移すと、`else` は外側の `if grams > 0:` に続きます。500 は正の数なので、`label` は初期値の `pending` のままです。

| 1 行に入力するコマンド | 動作 |
| --- | --- |
| `:run` | ここまでのプログラムを 1 回実行し、次の入力を始める |
| `:reset` | 入力中のプログラムを消して書き直す |
| `:quit` | 入力中のプログラムを破棄して終了する |

入力の終わり（EOF）では、残っているプログラムを 1 回実行して終了します。実行のたびに変数や関数を定義し直すため、`exceeds` の定義と呼び出しは同じ `:run` の前に入力します。ブロックコメントの中の `:run` はコメントの一部です。

1 回の入力は改行を含めて UTF-8 で最大 1 MiB です。`import` で使えるのは同梱の標準モジュールです。実行中のプログラムから読む標準入力は最初から EOF で、引数は 0 件です。ファイル、子プロセス、データベース、TCP、FFI の接続は未設定です。

### 対話入力で使う表記を選ぶ

同じ荷物を、宣言に `let` と `infer` を付け、ブロックを波括弧で囲む書き方で判定してみます。条件は丸括弧で囲み、`exceeds` には `return` を使います。`show` の `function_bodies` に対応するオプションは `--function-bodies` です。

`set` は指定した項目だけを保存します。次に対話入力を起動したときも有効です。元に戻せるように `show` で現在の 5 項目を控えておきましょう。 設定を変えるには、`:quit` で対話入力を終えた後に端末で次のコマンドを実行します。

```sh
cargo run --locked --bin cerune -- repl syntax set --let required --infer required --blocks braces
cargo run --locked --bin cerune -- repl syntax set --conditions parenthesized --function-bodies block
cargo run --locked --bin cerune -- repl
```

`cerune>` に次の例を入力します。波括弧で囲んだ内側の `if` に `else` が続くので、先ほどと同じ `ready` が表示されます。

```text
fn exceeds(grams: i64) -> bool { return grams > 500; }
let grams: infer = 500;
let mut label: infer = "pending";
if (grams > 0) {
    if (exceeds(grams)) {
        label = "review";
    } else {
        label = "ready";
    }
}
print(label);
:run
:quit
```

もう一度起動して、2 行目を `let grams: = 500;` に変えてみます。`:run` を入力すると、2 行目の `:` を指して `infer` が必要だと表示されます。型推論で `infer` を書くかどうかだけを自由にするには、次のように設定します。

```sh
cargo run --locked --bin cerune -- repl syntax set --infer optional
cargo run --locked --bin cerune -- repl syntax show
```

ほかの 4 項目はそのままです。次に起動すると、2 行目をどちらの書き方にしても `ready` が表示されます。REPL は `:run` を入力したときと、入力の終わりに、そこまでに書いたプログラムの表記を検査します。[プロジェクトの検査](/syntax/projects/)には引き続き `Cerune.toml` の設定が使われます。

`:reset` は設定を保ったまま、入力中のプログラム全体を消します。控えた設定に戻すときは、その値を上の `set` に指定します。5 項目すべてを Freeform に戻す場合は、端末で次のコマンドを実行します。

```sh
cargo run --locked --bin cerune -- repl syntax reset
```
