---
title: 関数型とジェネリクス
description: 2 個の荷物を調べる関数に、重さや伝票コードの判定を渡します。引数から型が決まる様子と、型が食い違う箇所を確かめます。
---

2 個の荷物は両方とも 500 g を超えるでしょうか。両方に伝票コードが入力されているでしょうか。どちらも「二つの値が同じ条件を満たすか」を調べます。そこで `both` に二つの値と、条件を判定する関数を渡します。

## 判定する関数を選ぶ

次のコードを `types_functions.ceru` に保存し、公開版 v0.13.0 で実行します。

```cerune title="types_functions.ceru"
fn both<T>(first: T, second: T, test: fn(T) -> bool) -> bool {
    return invoke(test, first) && invoke(test, second);
}

fn is_heavy(grams: i64) -> bool {
    return grams > 500;
}

fn has_code(code: string) -> bool {
    return code != "";
}

print(both(550i64, 700i64, fn is_heavy));
print(both("A12", "", fn has_code));
```

```sh
cerune run types_functions.ceru
```

```text
true
false
```

550 g と 700 g は両方とも 500 g を超えます。伝票コードは 2 個目が空文字列 `""` なので、2 回目の答えは `false` です。

`is_heavy(550)` はその場で関数を呼び、`true` を返します。`fn is_heavy` と書くと[関数そのものを値として渡せます](/reference/functions/)。`both` は受け取った関数を `invoke(test, first)` で呼び、最初の判定が `true` のときだけ [`&&` の右側](/how/evaluation/)で次の値を調べます。

## 二つの呼び出しで T は何になるか

`both<T>` の `T` は、呼び出しごとに型が決まる型パラメーターです。`fn(T) -> bool` は「`T` の値を一つ受け取り、真偽値を返す」という関数型です。`first` と `second` はどちらも `test` の引数と同じ型になります。

| 渡した値 | 推論した `T` | 判定に使う関数の型 |
| --- | --- | --- |
| `550i64` と `700i64` | `i64` | `fn(i64) -> bool` |
| `"A12"` と `""` | `string` | `fn(string) -> bool` |

[ジェネリクス](/reference/generics/)で一つの関数を定義し、複数の型で同じ手順を使える性質をパラメトリック多相性と呼びます。Cerune は[使う型ごとに関数を具体化](/internals/components/#generics)します。最初の呼び出しは `both::<i64>(550, 700, fn is_heavy)` と型を指定しても同じ結果です。

## 重さに伝票コードの判定を渡すと

最初の `print` の `fn is_heavy` を `fn has_code` に変えます。`13:28` は `fn has_code` の先頭です。重さからは `T` が `i64` に、関数の引数からは `string` に決まるため、`conflicting arguments for T` と出ます。

`fn is_heavy` に戻し、`550i64` を `500i64` に替えてみましょう。最初の判定が `false` になるので、700 g の荷物を調べる前に答えが決まります。

次は[再計量の前の値をコピーして残します](/types/ownership/)。
