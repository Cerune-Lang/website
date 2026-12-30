---
title: 直和型と match
description: enum の選択肢とフィールド、match 式の結果型、match 文、ガードと網羅性。
---

**直和型**（`enum`）は、いくつかの選択肢のうち**どれか 1 つ**を表す型です。選択肢ごとに、必要な情報をフィールドに持たせられます。`match` はどの選択肢かを調べ、対応するフィールドの値を取り出して処理を選びます。

## enum の定義と値の構築

`enum` に 1 つ以上の選択肢を宣言します。値を作るときは `Enum::Variant { field: value }` と書きます。**フィールドのない選択肢にも `{}` が必要です。**

検索結果を表す `Lookup` では、見つかったときの `Found` だけがタイトルを持ちます。

```cerune
enum Lookup {
    Found { title: string },
    Missing,
}

found: Lookup = Lookup::Found { title: "はじめに" };
missing: Lookup = Lookup::Missing {};
```

- フィールドには名前と型を明示します。選択肢のフィールドには既定値がないため、値を作るときにすべて指定します。
- フィールドには数値、文字列、配列、名前付き積型、ほかの直和型などを使えます。
- 選択肢やフィールドが同じでも、異なる `enum` 宣言で定義した型は区別されます。
- 直和型は変数、関数の引数や戻り値、配列の要素、名前付き積型のフィールド、`const` に使えます。

## match 式の分岐と結果の型

**`match` 式**は、選んだ分岐の値を返します。各分岐は `パターン => 式` と書き、結果の型をそろえます。代入先や関数の戻り値などから期待する型が決まれば、その型で各分岐を検査します。決まらない場合は最初の分岐の結果から型を決めます。数値型を変えるときは変換を明示します。

次の `describe` の戻り値は `string` です。`Found` ならタイトルに応じた文字列を、`Missing` なら案内文を返します。

```cerune
enum Lookup {
    Found { title: string },
    Missing,
}

fn lookup(key: string) -> Lookup {
    if key == "intro" {
        return Lookup::Found { title: "はじめに" };
    }
    return Lookup::Missing {};
}

fn describe(result: Lookup) -> string {
    return match result {
        Lookup::Found { title: title } if byte_len(title) > 0 => concat("見つかった: ", title),
        Lookup::Found { title: _ } => "タイトルなし",
        Lookup::Missing {} => "未登録",
    };
}

print(describe(lookup("intro")));
print(describe(lookup("other")));
```

`intro` と `other` を順に検索すると、次の 2 行が表示されます。

```text
見つかった: はじめに
未登録
```

## match 文とフィールドの取り出し

**`match` 文**は `パターン => { 文... }` と書き、選んだ分岐の文を実行します。パターンの書き方は `match` 式と共通です。

パターンには選択肢の全フィールドを書きます。`title: title` はフィールド `title` の値をコピーし、同じ名前の新しい不変の変数に束縛します。使わないフィールドは `title: _` と書いて読み飛ばします。取り出した値を使えるのは、その分岐のガードと本体です。

ここでは直前の `Lookup` と `lookup` を使います。

```cerune
match lookup("intro") {
    Lookup::Found { title: title } => { print(title); },
    Lookup::Missing {} => { print("未登録"); },
}
```

`lookup("intro")` は `Found` を返すので、`はじめに` が表示されます。

## ガードと網羅性

`match` は対象の式を一度評価してコピーし、分岐を上から順に調べます。パターンに続く `if 条件` を**ガード**と呼びます。選択肢が一致したときだけ条件を評価し、`bool` の結果が `false` なら次の分岐を調べます。

**網羅性**とは、どの選択肢の値を受け取っても実行する分岐が決まることです。Cerune では各選択肢にガードなしの分岐が 1 つ必要です。同じ選択肢のガード付き分岐はその前に置きます。後に書くと到達できない分岐としてコンパイル時に診断されます。

先ほどの `describe` はタイトルが空でない `Found` をガード付きの分岐で処理し、残りの `Found` をガードなしの分岐で処理します。

実行するのは選んだ分岐の本体だけです。その中で元の `mut` 変数に再代入しても、パターンで取り出した値にはコピー時の内容が残ります。

## match 文と関数・ループの制御

`match` 文の分岐内の `return` は関数から戻ります。すべての分岐が確実に `return` する場合、戻り値の検査では関数がその位置で値を返すと判断します。`break` と `continue` は `match` を囲むループに作用します。

構築式を直接調べるときは `match (Lookup::Missing {}) { ... }` のように丸括弧で囲みます。これで構築式と分岐の開始位置が明確になります。

別のファイルで `pub enum` として公開された選択肢は `alias::Enum::Variant` で参照できます。詳しくは[モジュール](/reference/modules/)を参照してください。

## 結果を表す選択肢と実行時の停止

失敗した後の処理を `match` で選ぶには、失敗の理由を選択肢で表します。ゼロ除算や整数の桁あふれで実行が停止すると、`match` に渡す値が得られません。演算の前に条件を検査するか、対応する式では `attempt` を使って停止理由を値で受け取ります。

[sum_divide.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_divide.ceru) は割り算を行う前に 2 つの整数を調べ、除数が 0 なら `ZeroDivisor`、商が型の範囲を超える場合は `Overflow` を返します。

## フィールドの参照と値の更新

- 各分岐で選択肢の名前を指定し、パターンでフィールドの値を取り出します。`field: (key, _)` と書くと[タプルの先頭](/reference/tuples/)に `key` と名前を付けられます。
- フィールドを変更するときは、必要な値をそろえて選択肢を作り直します。`..base` は名前付き積型の更新に使う書き方です。
- フィールドの型は、値の大きさが有限になるように定義します。無限に入れ子になる再帰型は型検査で診断されます。

直和型全体を `==` や `!=` で比較し、`print` で表示できます。比較・表示の規則は[複合値の設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/aggregate-values.ja.md)を参照してください。

## Option と Result の選択肢

`std:option` の `Option<T>` は値の有無を `Some` と `None` で表します。`std:result` の `Result<T, E>` は成功した値を `Ok`、失敗の理由を `Err` で表します。

次の例は配列の先頭を読み、空の配列なら理由を返します。出力は `42` と `empty` です。

```sh
cerune run examples/modules/option_result.ceru
```

[option_result.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/option_result.ceru) · [型引数を取る enum](/reference/generics/) · [失敗時に呼び出し元へ戻る](/reference/results/)

## サンプルと一次資料

- [sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_lookup.ceru) — 検索結果と不在の表現
- [match_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/match_values.ceru) — `match`式、ガード、戻り値と`const`
- [match_guards.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/match_guards.ceru) — ガードの評価順、コピー、ループ制御
- [sum_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_values.ceru) — 配列・名前付き積型・直和型の値コピー
- [言語リファレンス（一次資料）](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)
- [直和型の設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/sum-types.ja.md)

このページは実装済み機能の要約です。厳密な評価順、型検査、実行時停止の条件は一次資料を参照してください。
