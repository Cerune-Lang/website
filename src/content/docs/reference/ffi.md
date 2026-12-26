---
title: C 関数の呼出し
description: extern "C"、std:ffi、バイト列の受渡しと解放の記録。
---

v0.12.0 では HIR・MIR・SSA・VM から C 関数を呼べます。実行者が `--ffi-config` でライブラリの絶対パス、関数名、型を登録します。コード生成時は未対応の宣言や呼出しの位置を診断に表示します。

:::caution
C 関数は実行者と同じ権限で動きます。ライブラリの出所とヘッダーで実際の型を確認してください。登録した型が実物と異なるとメモリを破損する恐れがあります。
:::

## 宣言して呼ぶ

```cerune
extern "C" fn hypot(x: f64, y: f64) -> f64;
print(hypot(3.0f64, 4.0f64));
```

コンパイラが引数の型を検査し、実行時に宣言と登録を照合します。[設定例](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/ffi/README.md)を確認してから、手元の OS に対応する1行を実行します。出力は `5` です。

```sh
# Windows x64
cerune run examples/ffi/hypot.ceru --ffi-config examples/ffi/math.windows.example.json
# Linux x64
cerune run examples/ffi/hypot.ceru --ffi-config examples/ffi/math.linux.example.json
```

## アプリが使う C 関数を確認する

[triangle の設定](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/ffi/Cerune.permissions.toml)では `ffi-targets` に `hypot` を指定しています。実行前に次のコマンドで確認します。

```sh
cerune project plan triangle --manifest examples/ffi/Cerune.toml
```

`ffi-target` が `hypot` だけであることを確認します。[`project run` の実行例](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/ffi/README.md)に沿って、毎回 `--permissions-sha256` で確認した設定の SHA-256 を、`--ffi-config` でライブラリの登録情報を渡します。

## 実行中に登録名を選ぶ

[dynamic.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/ffi/dynamic.ceru) は `std:ffi` の `call` を使います。設定を省いて次を実行すると、状態 `Unconfigured{}` と値 `Void{}` が返ります。呼出し元が次の処理を選べます。

```sh
cerune run examples/ffi/dynamic.ceru
```

## バイト列を受け取る

[bytes.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/ffi/bytes.ceru) では `call_bytes` の処理数を見ます。4バイトの途中で失敗したときにも、有効な2バイトを確認できます。

| 出力領域の所有者 | 受取り後の処理 |
| --- | --- |
| Cerune | 用意した領域から有効な長さを確認して読み取る |
| C | 非 NULL のポインタを登録済みの解放関数に1回渡す |

`--trace` の `ffi-bytes` で位置、所有者、処理数、出力数、解放関数の戻り値を確認できます。メモリが実際に解放されたかは C 側で計測します。

[型と登録の仕様](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/design/c-ffi.ja.md) · [バイト列と解放](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/design/c-ffi-bytes.ja.md)
