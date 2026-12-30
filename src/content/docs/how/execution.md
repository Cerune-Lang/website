---
title: 実行方式
description: 同じ料金計算を中間表現、仮想マシン、ネイティブコードで実行し、計算途中の値を追います。
---

## 一般の仕組み

`price(4)` の結果が `14` になるまで、掛け算と足し算はどこで、どの順に実行されるのでしょうか。

**インタープリタ**は、式や命令を読み、そこに書かれた処理を行うプログラムです。例えば足し算の式を受け取ると、左右の値を求めてから足します。

**仮想マシン（VM）**は、独自の命令と、その命令で値を扱う規則を持ちます。多くの VM は、命令を**バイトコード**という形式で受け取ります。[CPython の例](https://docs.python.org/3/glossary.html#term-bytecode)では、ソースをいったんバイトコードに変換し、インタープリタがその命令を実行します。

**ネイティブコード**は対象の CPU が実行する機械語です。実行前に作る方法も、プログラムを動かしながら必要な部分を機械語に変換する方法（JIT コンパイル）もあります。後者の例として、[V8 の Sparkplug](https://v8.dev/blog/sparkplug) は JavaScript のバイトコードを機械語に変換します。

## Cerune v0.13.0 の実行方式

次のコードを `price.ceru` に保存し、[公開版のコンパイラ](/guide/getting-started/)で試します。

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

各コマンドは `14` を 1 行ずつ表示します。

```sh
cerune run price.ceru
cerune run-mir price.ceru
cerune run-mir price.ceru --ssa
cerune run-vm price.ceru
```

[コマンドが選ぶ実行処理](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/main.rs#L592-L676)を見比べます。出発点はどれも、型と名前を確認した中間表現（HIR）です。

| コマンド | 実行するもの |
| --- | --- |
| `run` | [HIR の式](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir_executor.rs#L1158-L1162)をたどり、左右の値を使って計算する |
| `run-mir` | [MIR](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir_executor.rs#L244-L249) で計算の順番を明示した命令を実行する |
| `run-mir … --ssa` | MIR から作った [SSA](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ssa_executor.rs#L157-L161) を実行する。計算で作る値ごとに名前が付く |
| `run-vm` | HIR から[バイトコードを作り](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/bytecode.rs#L1383-L1391)、[VM](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/vm.rs#L2218-L2228) で実行する |

### VM が掛け算をしている間、2 はどこにあるか

`emit-bytecode` で命令を表示します。次は `price` の部分です。

```sh
cerune emit-bytecode price.ceru
```

```text
.function 0 price(0:units:i64) -> i64
.slot 0 units i64
0000  push.i64 2
0001  load 0        ; units
0002  push.i64 3
0003  mul.i64
0004  add.i64
0005  return.value
.end
```

引数の `4` は `units` 用の保管場所（スロット 0）に入ります。計算途中の値は**スタック**に積みます。表では右端が一番上です。

| 命令を終えたところ | スタック | 何が起きたか |
| --- | --- | --- |
| `0002` | `[2, 4, 3]` | 基本料金の 2、スロット 0 から読んだ 4、単価の 3 を順に積む |
| `0003` | `[2, 12]` | 上の 2 つを取り出して掛け、積を戻す。2 は残る |
| `0004` | `[14]` | 12 と 2 を取り出して足し、合計を戻す |

`return.value` が呼び出し元に 14 を返し、`print` が表示します。[スタックを 1 命令ずつ動かす](/guide/bytecode/) · [VM の関数呼び出し](/internals/vm/)

### ネイティブコードで同じ値を確認する

[コード生成](/how/code-generation/)の手順で Windows x64 向けにリンクした場合は、同じフォルダーで PowerShell から実行します。

```powershell
.\price-build\program.exe
```

OS が実行ファイルを読み込み、CPU が `price` の機械語を実行します。結果はここでも `14` です。

次は[可観測性と実行記録](/how/observation/)で、関数を呼んだ位置と値を返した位置を調べます。
