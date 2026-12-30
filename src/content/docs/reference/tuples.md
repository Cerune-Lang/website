---
title: タプルと分解束縛
description: 複数の値をタプルで返し、宣言や match で要素に名前を付けます。
---

**タプル**は一つ以上の値を順番に並べてまとめたものです。要素の個数と各位置の型が一致すれば、同じタプル型です。要素は左から順に評価され、`pair._0` で先頭、`pair._1` で 2 番目の要素を読めます。

## タプルの戻り値と分解束縛

一つの値から各部分を取り出して名前を付ける宣言を**分解束縛**と呼びます。右辺の式を一度評価し、左辺に並べた名前に対応する位置の値を渡します。次の関数は、時間と残りの分をこの順で返します。

```cerune title="duration.ceru"
fn duration(minutes: i64) -> (i64, i64) {
    return (minutes / 60, minutes % 60);
}

(hours, minutes): = duration(125);
print(hours);
print(minutes);

time: = duration(90);
print(time._1);
```

`duration(125)` を一度呼んで `(2, 5)` を受け取り、`hours` に `2`、`minutes` に `5` を入れます。最後の行は `(1, 30)` の2番目の要素を読み、`30` と表示します。

| 書き方 | 読み方 |
| --- | --- |
| `(hours, _): = duration(125);` | 時間だけに名前を付ける。`_` の位置の値も計算する |
| `(name, (h, m)): = item;` | 2番目の要素の中からさらに2つの値を取り出す |
| `(n,)` | 要素が1つのタプル。`(n)` は式を括弧で囲んだもの |

読み取る側でも `time.hours` のような名前を使いたい場合は[名前付き積型](/reference/product-types/)を使います。

## match のパターンによる分解

`enum` の選択肢がタプルを持つ場合、`match` でその選択肢に一致したときに要素をまとめて取り出せます。次の例では、`Some` の `value` にある二つの文字列に `key` と `value` という名前を付けます。

```cerune title="setting.ceru"
import "std:string::split" as split;
import "std:option" as opt;

match split::once("label=A=B", "=") {
    opt::Option::<(string, string)>::Some { value: (key, value) } => {
        print(key);
        print(value);
    },
    opt::Option::<(string, string)>::None {} => {
        print("missing =");
    },
}
```

`split::once` は最初の `=` で区切ります。`Some` の `value` に入ったタプルを取り出すと、1行目に `label`、2行目に `A=B` と表示します。入力を `"label"` にすると `None` の枝に進み、`missing =` と表示します。

関数の呼び出し元に `None` を返す場合は、[`?` を付けた宣言](/reference/results/)でもタプルを受け取れます。

[タプルの型と評価順](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md#タプルと分解束縛) · [整数の末尾から1桁ずつ読む例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/tuple_bindings.ceru) · [区切り文字が連続する例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/split_fields.ceru)
