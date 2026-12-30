---
title: LIR・Nativeコード生成
description: MIR から x86-64 LIR と NativeProgram を作り、アセンブリや ELF64・COFF のオブジェクトファイルを生成する手順を説明します。
---

Cerune は [MIR](/internals/mir/) を x86-64 向けの[低水準中間表現（LIR）](/internals/components/#lir) に変換します。LIR で決めたレジスタ操作、スタック上の配置、関数呼び出しの手順をもとに、型の付いた命令列 `NativeProgram` を作ります。アセンブリと[オブジェクトファイル](/internals/components/#object)の生成には、この命令列を使います。

## ネイティブコード生成の流れ

```text
Cerune → AST → HIR → MIR
                     ├─ x86-64 LIR
                     └─ SSA → MIR + copy → x86-64 LIR  (--ssa)

x86-64 LIR
    ├─ emit-lir
    └─ NativeProgram
        ├─ emit-asm → .s
        └─ SASHIMI → emit-obj → .o / .obj
```

既定では MIR から直接 LIR を作ります。`--ssa` を指定すると、MIR を SSA に変換し、分岐先で必要になる値を渡す `copy` 命令を加えて MIR に戻します。この MIR も同じ手順で LIR に変換します。`--ssa` は値の表し方を選ぶオプションです。

## 各段階が担当する処理

| 段階 | 処理内容 |
| --- | --- |
| HIR → MIR | 評価順、基本ブロック、分岐、所有操作を明示する |
| MIR → x86-64 LIR | 指定した生成先に合わせて関数の呼び出し規約、スタックフレーム、命令を選ぶ |
| LIR → `NativeProgram` | LIR を検証し、関数の入口や出口、実行時検査、補助処理を含む型付きの命令列を組み立てる |
| `emit-asm` | `NativeProgram` の命令をアセンブリのテキストにする |
| `emit-obj` | SASHIMI で同じ命令を符号化し、シンボルと再配置情報を持つ ELF64 または COFF を作る |
| `build native` | 指定された Clang を呼び出して実行ファイルをリンクし、記録を残す |

型推論やジェネリクスの具体化は HIR を作るまでに済み、値のコピーに必要な操作は MIR に表れます。実行時の検査や配列・文字列を扱う処理では、LIR の 1 命令から複数の機械命令を生成することがあります。

## ターゲットと関数の引数

引数をレジスタとスタックのどちらで渡すか、関数のスタックフレームをどう確保するかは、`--target` で指定した生成先によって決まります。

| ターゲット | 呼び出し規約とオブジェクト形式 |
| --- | --- |
| `x86_64-unknown-linux-gnu` | System V AMD64、ELF64（`.o`） |
| `x86_64-pc-windows-msvc` | Windows x64、COFF（`.obj`） |

[引数の配置を比べる例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/lir_layout.ceru)の `pack` は、7 個の `i64` を受け取り、2 フィールドの値を返します。

```cerune
type Pair { first: i64, last: i64, }

fn pack(a: i64, b: i64, c: i64, d: i64, e: i64, f: i64, g: i64) -> Pair {
    return Pair { first: a + b + c, last: d + e + f + g, };
}

value: Pair = pack(1, 2, 3, 4, 5, 6, 7);
print(value.first); // 6
print(value.last);  // 22
print("LIR → ASM");
```

この例でスタックに置く整数引数は、Windows では **5 番目から 7 番目**、System V では **7 番目**です。Cerune の関数同士で `Pair` を返すときは、呼び出し元が用意した保存先のアドレスを `RAX` で渡す内部規約を使います。

## LIR とアセンブリの表示

`emit-lir` には `--target` が必要です。`emit-asm` は指定を省くと Windows x64 向けに生成します。[公開版 v0.13.0 のソース](/guide/getting-started/#本体のサンプル)のあるフォルダーに、出力用の `target` フォルダーを用意して実行します。

```sh
cerune run examples/ir_stages/lir_layout.ceru
cerune emit-lir examples/ir_stages/lir_layout.ceru --target x86_64-unknown-linux-gnu
cerune emit-lir examples/ir_stages/lir_layout.ceru --target x86_64-pc-windows-msvc
cerune emit-asm examples/ir_stages/lir_layout.ceru --target x86_64-unknown-linux-gnu --annotate-origins -o target/lir_layout.s
```

`run` は `6`、`22`、`LIR → ASM` の 3 行を表示します。`emit-lir` の出力は `cerune-lir-observation-v1` で始まります。`pack` の `StoreParameter` で引数の位置を、`frame-bytes` でフレームの大きさを確認できます。この例では Linux 向けが 176 バイト、Windows 向けが 208 バイトです。

## アセンブリとオブジェクトファイルの対応

`--annotate-origins` を付けると、アセンブリのコメントやラベルから、元の式と各段階の命令をたどれます。Linux 向けに生成した `pack` の最初の加算 `a + b` には次の対応があります。

| 段階 | 加算に対応する記録 |
| --- | --- |
| HIR | `#3 add.i64` が `a + b` を表す |
| MIR | `bb0` の `i2` に `hir=#3` が付く |
| LIR | `i17: I64Binary(Add)` で加算し、`i18: TrapIfOverflow(3)` で桁あふれを検査する |
| アセンブリ | `bb0 i2 -> lir 17` の注釈の下に `addq %rcx, %rax` がある |

オブジェクトファイルでは対応するラベルがシンボルとして残ります。関数の呼び出し規約に合わせてコンパイラが補った操作には `synthetic` の印が付きます。

## オブジェクトファイルの生成とリンク

`emit-obj` には `--target` と `-o` を指定します。Cerune は `NativeProgram` の命令、オペランド、シンボルを同じプロセス内の [SASHIMI](https://github.com/Cerune-Lang/Sashimi) に直接渡します。入力に使うのは元の `.ceru` ファイルです。

```sh
cerune emit-obj examples/ir_stages/lir_layout.ceru --target x86_64-unknown-linux-gnu --annotate-origins -o target/lir_layout.o
```

このコマンドは Linux 用の ELF64 オブジェクトファイルを生成します。外部シンボルを解決して実行ファイルを作るには [`build native`](/cli/overview/) を使います。

## 同じコンパイルでの LIR とアセンブリの保存

`observe --lir` は同じ LIR から作った命令の一覧と注釈付きアセンブリを保存します。`--ssa --lir` を付けると、通常の MIR と SSA を経た MIR からの生成結果を比較できます。`--target` で生成先を、`-o` で新しいディレクトリ名を指定します。

```sh
cerune observe examples/ir_stages/lir_layout.ceru --ssa --lir --target x86_64-unknown-linux-gnu -o target/lir-observation
```

| 入力 | LIR | アセンブリ |
| --- | --- | --- |
| 通常の MIR | `program.lir.txt` | `program.origins.s` |
| SSA を経た MIR | `program.ssa.lir.txt` | `program.ssa.origins.s` |

この例の `manifest.json` の形式は `cerune-observation-v4` です。`sources.json` には元のソース全文が含まれます。共有前に内容を確認してください。

## LIR の検証と現在の制限

LIR の検証器は、ブロックの参照先、関数や定数の ID、フレームの整列と領域、ターゲットごとの引数配置、実行時設定、命令とソースの対応を検査します。ポインタの有効性や値の寿命、実機での引数の受け渡しは、生成したコードを実行する試験でも確認します。

公開版 v0.13.0 では LIR を表示、検証、コード生成に使います。`--reuse-registers` は `emit-asm`、`emit-obj`、`observe` で選べるオプションです。同じ位置に値を書いた直後、同じ幅で同じレジスタに読み戻す命令を、条件が合う場合に省きます。

## 一次資料とサンプル

- [LIR の表示と検証](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/lir-observation.ja.md)
- [MIR からネイティブコードへの変換](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-mir.ja.md)
- [アセンブリと機械語の対応](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-code.ja.md)
- [Cerune と SASHIMI の命令の受渡し](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-encoder.ja.md)
- [native_calls.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/native_calls.ceru)
