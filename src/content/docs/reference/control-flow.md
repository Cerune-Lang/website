---
title: 制御構文
description: if 文と if 式、while、for、break、continue、defer、match の実行順を例で確かめます。
---

Ceruneは条件分岐に`if`、繰り返しに`while`と`for`、直和型（`enum`）の分岐に`match`を使います。

## 条件分岐（if / else）

`if` 文は `bool` の条件で実行する文を選びます。`else if` は上から順に調べ、最初に条件が成立した枝を実行します。最後の `else` は省略できます。

```cerune
value: i64 = 7;
if value < 10 {
    print(value);
} else {
    print(10);
}
```

## if 式で値を選ぶ

カードを人数で割って1人分の枚数を求めます。参加者が 0 人なら 0 枚とします。

```cerune title="share.ceru"
fn share(cards: i64, players: i64) -> i64 {
    return if players > 0 { cards / players } else { 0 };
}

print(share(12, 3));
print(share(12, 0));
```

3人なら `4`、0人なら `0` と表示します。`if` 式では各枝に式を1つずつ書き、最後に `else` を置きます。コンパイラはすべての枝が同じ型になることを確認します。実行時は選んだ枝だけを計算するため、参加者が 0 人のときは割り算をせずに済みます。

[商と余りを一度に返す例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/value_selection.ceru)では、選んだ枝で関数を呼び、結果を名前付き積型で受け取ります。

## 繰り返し（while）

`while`は、本文の実行前に毎回`bool`の条件を評価します。最初から`false`なら本文は実行されません。

```cerune
mut count: i64 = 0;
while count < 3 {
    print(count);
    count = count + 1;
}
```

## 繰り返し（for）

通常の`for`には、初期化・継続条件・更新の3つをすべて記述します。

```cerune
mut total: i64 = 0;
for (mut i: i64 = 0; i < 3; i = i + 1) {
    total = total + i;
}
print(total); // 3
```

初期化は最初に1回、継続条件は各反復の前、更新は本文を最後まで実行した後に評価します。初期化で宣言した名前はループ内だけで有効です。初期化には既存の`mut`な束縛への代入も使えます。

## 配列の繰り返し（for … in）

固定長配列と動的配列を、先頭の要素から順に処理できます。

```cerune
values: [i64; 3] = [4, 7, 9];
for (index: i64, value: infer in values) {
    print(index);
    print(value);
}
```

値だけを読むなら `for (value: infer in values)` と書けます。`in values` は開始時に配列全体を一度コピーし、各要素も値として受け取ります。途中で元の配列を更新しても、反復する値は開始時のままです。`in borrow values` は元の配列を借りて読みます。

配列の型やコピーの規則は[配列](/reference/arrays/)を参照してください。

## breakとcontinue

- `break;`は最も内側のループを終了します。
- `continue;`は現在の反復を終了し、次の反復に進みます。
- `while`の`continue`は次の条件評価へ進みます。
- 通常の`for`の`continue`は**更新文を実行した後**、条件を評価します。
- `for … in`の`continue`は次の要素へ進みます。

## defer でブロックの終了時に関数を呼ぶ

`defer release(id);` は、その行で `id` の値を保存し、ブロックを抜けるときに `release` を呼びます。引数は値で渡し、戻り値が `void` の関数を指定します。複数の呼び出しを登録すると、最後に登録したものから順に実行します。

[v0.13.0 のソース](/guide/getting-started/#本体のサンプル)で[2件の予約を試す例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/scope_exit.ceru)を実行します。予約できた番号だけを `defer` に登録します。

```sh
cerune run examples/scope_exit.ceru
```

| 予約の結果 | 解放する番号の順序 | 呼び出し元の出力 |
| --- | --- | --- |
| 1番が使用中 | なし | `Err{error: 1}` |
| 2番が使用中 | 1 | `Err{error: 2}` |
| どちらも成功 | 2 → 1 | `Ok{value: 3}` |

[`?` による早期リターン](/reference/results/)でも、戻る前に登録済みの関数を呼びます。`break` と `continue` では抜けるブロックの分を実行します。実行時エラーでプログラムが停止すると、残りの呼び出しもそこで終了します。[呼び出しの順序](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/scope-exit.ja.md)

## 直和型の分岐（match）

`match`は`enum`の選択肢に応じて処理を分けます。対象を一度評価・コピーし、分岐を記述順に調べます。

```cerune
enum Lookup { Found { text: string }, Missing }
value: Lookup = Lookup::Found { text: "結果" };

match value {
    Lookup::Found { text: text } => { print(text); },
    Lookup::Missing {} => { print("未登録"); },
}
```

`match`は**文と式の両方**に対応します。文の分岐は`=> { 文... }`、式の分岐は`=> 式`です。式の場合は、すべての分岐結果の型を揃えます。

直前の `Lookup` と `value` を使います。

```cerune
label: string = match value {
    Lookup::Found { text: text } => text,
    Lookup::Missing {} => "未登録",
};
```

パターンの後に`if 条件`を付けて、`bool`のガードを指定できます。ガードは対応する選択肢が一致した場合だけ評価されます。**すべての選択肢にガードなしの分岐が必要**です。フィールドの中にある[タプル](/reference/tuples/)も `value: (key, text)` のように取り出せます。

選択肢の構築、フィールド束縛、ガード・網羅性、`match`式の詳細は[直和型とmatch](/reference/enums-match/)を参照してください。

## 条件式とスコープ

`&&`と`||`は短絡評価します。左辺だけで結果が決まる場合、右辺は評価しません。

```cerune
count: i64 = 0;
print(count != 0 && 12 / count > 2); // false
```

各ブロックは新しいスコープを作ります。ブロックの中で宣言した束縛は外から見えません。詳細は[変数と束縛](/reference/variables/)を参照してください。

短絡評価と演算子の優先順位については[演算子](/reference/operators/)も参照してください。

## サンプルと一次資料

- [conditional.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/conditional.ceru) — `if` / `else`
- [loop_control.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/loop_control.ceru) — `while`、`break`、`continue`
- [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_iteration.ceru) — `for … in`
- [sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_lookup.ceru) — `enum`と`match`
- [short_circuit.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/short_circuit.ceru) — `&&`と`||`

このページは仕様の要約です。正確な評価順、`match`の網羅性、各分岐の制約は[言語リファレンス（一次資料）](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)を参照してください。
