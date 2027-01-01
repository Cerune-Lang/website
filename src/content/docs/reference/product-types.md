---
title: 名前付き積型
description: type で定義するフィールド、既定値、更新式、値全体の再代入と評価順。
---

**名前付き積型**は、複数の値を名前の付いたフィールドにまとめる型です。`type` で定義し、型名を使って値を作ります。

[タプル](/reference/tuples/)では位置で、名前付き積型では `task.title` のようにフィールド名で値を読み取ります。フィールドの型を使う側で選べるようにするには[型引数](/reference/generics/)を使います。

## 型の定義と値の構築

型の定義では各フィールドに名前と型を明示します。フィールドの型に `infer` を指定するとコンパイル時に診断されます。必要に応じて `= 式` で既定値を付けられます。値を作るときは `フィールド名: 式` をカンマで区切って並べます。順序は自由で、末尾にもカンマを付けられます。

通常の構築式では、既定値のないフィールドをすべて指定します。省略したフィールドには型の定義に書いた既定値が入ります。

このページでは以降のコードでも次の `Task` 定義を使います。

```cerune
type Task {
    title: string,
    done: bool = false,
    priority: i64 = 1,
}

task: Task = Task {
    title: "翻訳の確認",
};

print(task.title);    // 翻訳の確認
print(task.done);     // false
print(task.priority); // 1
```

`title` は必須です。ここでは `done` と `priority` を省略したので、それぞれ既定値の `false` と `1` が入ります。

フィールドには数値、文字列、配列、別の名前付き積型などを使えます。

## フィールドの参照と型の識別

フィールドの参照には `.` を使います。入れ子になった値にも `group.task.title` のようにアクセスできます。

**名前付き積型は、どの宣言で定義したかによって区別されます。** たとえば `Task` と `ArchivedTask` をそれぞれ定義すると、フィールドの名前と型がすべて同じでも、`Task` を要求する引数には `Task` の値が必要です。

型定義はトップレベルに置き、同じファイルであれば型名は定義順によらず参照できます。関数の引数・戻り値や配列要素にも名前付き積型を使えます。

## 更新式とフィールドの引き継ぎ（..base）

**更新式**は、元の値をコピーし、指定したフィールドを置き換えた新しい値を返します。中括弧の先頭に `..base` を 1 つ書き、続けて変更するフィールドを指定します。`base` には作成する値と同じ名前付き積型の式を使います。

```cerune
initial: Task = Task {
    title: "翻訳の確認",
};

completed: Task = Task {
    ..initial,
    done: true,
};

print(initial.done);   // false
print(completed.done); // true
print(completed.title); // 翻訳の確認
```

`Task { ..initial, done: true }` は `initial` を一度評価してコピーし、`done` だけを置き換えます。`title` と `priority` は `initial` の値を引き継ぎます。

`Task { ..initial }` と書けば、すべてのフィールドをそのままコピーできます。

## mut 変数への値全体の再代入

`mut` で宣言した変数には、更新式で作った**値全体を再代入**できます。`task.done = true;` のようにフィールドへ直接代入するとコンパイル時に診断されます。

```cerune
mut current: Task = Task { title: "翻訳の確認" };
before: Task = current;

current = Task { ..current, done: true };

print(before.done);  // false
print(current.done); // true
```

`current` を更新した後も、`before.done` にはコピーした時点の `false` が残ります。フィールドに配列が入っていれば、その要素も独立してコピーされます。文字列の内容は不変です。

値全体を `==` や `!=` で比較し、`print` で表示できます。比較と表示の具体的な規則は[複合値の設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/aggregate-values.ja.md)を参照してください。

## 名前付き積型の借用

**v0.14.0 開発版**　[測定値の例](https://github.com/Cerune-Lang/Cerune/blob/61bd1f77a7d3e8ea69be5496356bb038e8db1a3e/examples/borrowed_record.ceru)では、`Batch<T>` に時間帯の名前と測定値の配列を保存します。`first` の引数は `borrow batch: Batch<T>` です。`first(borrow report.batch)` と呼ぶと、関数は呼び出し中だけ元の配列から先頭の値を読みます。

配列 `batches` の中から 1 件を読む場合は、`first(borrow batches[i])` と書けます。添字 `i` を 1 回評価し、その位置にある `Batch<T>` を借ります。`batch: = batches[i];` と書いてから `first(borrow batch)` を呼ぶと、変数に取り出すときに測定値の配列もコピーされます。[検索の例](/reference/collections/#検索時の行の借用とコピー)で必要な容量を比べられます。

`saved: = snapshot(borrow report.batch);` では、`snapshot` の `return batch;` が配列を含めて値をコピーします。`report` を夕方の記録 `[9]` に置き換えても、`saved.readings` には朝の `[12, 17]` が残ります。

## 式の評価順

省略したフィールドの値は、通常の構築式では型定義の既定値から、更新式では `base` から得ます。

| 構文 | 評価順 |
| --- | --- |
| `Task { title: expr, ... }` | 明示したフィールドの式を記述順で評価し、次に省略したフィールドの既定値を型定義順で評価 |
| `Task { ..base, done: expr }` | `base` を一度評価・コピーしてから、変更するフィールドの式を記述順に評価 |

すべてのフィールドを置き換える場合も `base` を最初に評価します。途中で実行時エラーが起きると、そこで評価が止まります。値全体の代入は、すべての式の評価に成功した後に行います。

実際の評価順を出力で確認するには、公式の[product_update_order.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product_update_order.ceru)が使えます。

## フィールドの型検査と公開範囲

- 型の定義には 1 つ以上のフィールドが必要です。すべてに既定値があっても、通常の構築式では少なくとも 1 つのフィールドを指定します。
- 値が無限に入れ子になる再帰型は、型検査で診断されます。
- コンパイラは指定した名前が型の定義にあるか、同じフィールドを重複して指定していないか、必須のフィールドがそろい、型が合っているかを検査します。

別のファイルに公開する型には `pub type` を使います。公開した型のフィールドはすべて参照できます。詳しくは[モジュール](/reference/modules/)を参照してください。

## サンプルと一次資料

- [product-point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product-point.ceru) — 定義、既定値、フィールド参照
- [product_update.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product_update.ceru) — コピー、入れ子、配列を含む更新
- [product_update_order.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product_update_order.ceru) — 更新式と既定値の評価順
- [product_arrays.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product_arrays.ceru) — 名前付き型の配列
- [言語リファレンス（一次資料）](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)
- [名前付き積型の設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/product-types.ja.md)
- [更新式の設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/product-updates.ja.md)

このページは実装済みの機能の要約です。型の検査、評価順、実行時停止の詳細は一次資料で確認してください。
