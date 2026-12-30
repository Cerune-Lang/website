---
title: 配列のコピーと所有、借用の寿命
description: 荷物 2 個分の重さを借りてコピーします。元の記録を訂正しても、コピーには計量時の値が残ることを確かめます。
---

5 個の荷物のうち、2 個目と 3 個目をもう一度量ります。2 個目の記録を 550 g から 500 g に訂正すると、この荷物には引き続き追加の確認が必要でしょうか。訂正前後で判定を比べるため、元の 2 件を保存します。

## 2 件を借りて記録を残す

次のコードを `types_ownership.ceru` に保存し、公開版 v0.13.0 で実行します。

```cerune title="types_ownership.ceru"
fn keep(borrow grams: [i64]) -> [i64] {
    return array_copy(grams);
}

mut weights: = [500, 550, 700, 480, 550];
before: = keep(borrow weights[1 .. 3]);
weights[1] = 500;
print(before);
print(weights);
print(before[0] > 500);
print(weights[1] > 500);
```

```sh
cerune run types_ownership.ceru
```

```text
[550, 700]
[500, 500, 700, 480, 550]
true
false
```

添字は 0 から始まります。`weights[1 .. 3]` の範囲は添字 1 と 2 です。コピーの先頭 `before[0]` と元の `weights[1]` は、どちらも 2 個目の荷物を指します。訂正前は 550 g で対象、訂正後は 500 g で対象外です。3 個目は 700 g のままです。

## どの値をいつまで使えるか

| 時点 | 配列の持ち主と読める値 |
| --- | --- |
| `keep` の呼び出し | 呼び出し元が固定長配列 `weights` を所有する。`borrow` で貸すと、`keep` は指定した範囲を `grams` として読める |
| `array_copy(grams)` | `keep` が 2 要素を独立した[動的配列](/reference/arrays/)にコピーして返す |
| `keep` から戻った後 | 呼び出し元が `before` にコピーを持つ。`mut` を付けた `weights` を更新しても、`before` には当初の値が残る |

借りた範囲を使える期間を、借用の寿命と呼びます。`borrow` で範囲を指定したときから `keep` が戻るまでです。

今回のように 2 件を渡し、先頭の 1 件が 500 g を超えるかだけを知りたい場合は、判定結果だけを残せます。`keep` の戻り値の型を `bool` に変え、`return grams[0] > 500;` と書きます。呼び出し元では `print(before[0] > 500);` を `print(before);` に変え、先にあった `print(before);` を消します。これで配列のコピーを省けます。

## 借りた範囲をそのまま返すと

最初の例に戻り、2 行目だけを `return grams;` に変えて実行します。`2:12` の `grams` に対して `use array_copy to keep a borrowed slice` と出ます。`keep` が戻った後も記録が必要なので、`return array_copy(grams);` に戻し、呼び出し元が所有できる配列を返します。

訂正後に 500 g を超える荷物は 2 個です。次は訂正前の 5 件に戻って[ループで個数を数え](/paradigms/overview/)、[重さも保存する場合に必要なメモリ](/paradigms/compare/)と比べます。
