---
title: CLI
description: Cerune の CLI でソースを検査・実行し、中間表現、コード、記録や配布用ファイルを取り出す方法を説明します。
---

Cerune のコマンドラインインターフェース（CLI）は、`cerune` に続けて操作を指定します。`run` はソースを実行し、`emit-*` は指定した段階の表現を出力します。`build` で後から実行できるファイルを作り、`release` で配布用にまとめます。

以下の例は [v0.13.0 のソース](/guide/getting-started/#本体のサンプル)を取得したディレクトリで実行します。中間表現の役割と実装箇所は[言語処理系の構成要素索引](/internals/components/)で確認できます。

## 検査と実行

| コマンド | 用途 |
| --- | --- |
| `lsp` | エディタが送った本文を検査。依存ファイルも読む場合は[登録アプリ名と読取り範囲を指定](/guide/projects/) |
| `check` | 実行前に構文・名前の参照先・型を検査 |
| `run` / `run-ir` | Cerune IR（HIR）を直接実行 |
| `run-mir` | MIR を直接実行 |
| `run-vm` | バイトコードに変換して VM で実行 |
| `compute` | [配列の同じ位置の値を関数に渡し、GPU の結果と照合](/guide/compute/) |
| `--version` | バージョン表示 |

```sh
cerune check examples/hello.ceru
cerune run examples/hello.ceru
cerune run-vm examples/hello.ceru
```

`run-ir` は `run` の別名です。上の例では、`run` も `run-vm` も `42` を表示します。

## 中間表現とソースの出力

| コマンド | 出力 |
| --- | --- |
| `emit-sources` | ソース本文とファイル名、モジュールの情報を収めた JSON |
| `emit-ir` | 式の型と名前の参照先を記録した HIR（`.ceir`） |
| `emit-mir` | ブロックと命令を示す MIR のテキスト |
| `emit-lir` | x86-64 向け LIR のテキスト（`--target` 必須） |
| `emit-bytecode` | VM の命令を読むためのテキスト（`.cebc`） |

```sh
cerune emit-ir examples/hello.ceru
cerune emit-mir examples/hello.ceru -o hello.mir.txt
cerune emit-sources examples/modules/main.ceru -o sources.json
```

テキストは既定で標準出力に書き出します。`-o` で保存先を指定できます。`emit-sources` にはソース本文も含まれるため、共有する前に内容を確認してください。[VM とバイトコード](/internals/vm/)では、命令の並びとスタックの関係を説明します。

## SSA への変換と直接実行

`emit-mir` と `run-mir` では、ファイル名の後に `--ssa` を指定できます。次の 1 行目は元の MIR と [SSA](/internals/ssa/) を順に表示し、2 行目は SSA を直接実行します。

```sh
cerune emit-mir examples/hello.ceru --ssa
cerune run-mir examples/hello.ceru --ssa
```

`emit-lir`、`emit-asm`、`emit-obj`、`observe` でも `--ssa` を指定できます。最適化を試すときは[適用する処理](/how/optimization/)も明示します。

## コード生成

| コマンド | 形式 |
| --- | --- |
| `emit-c` | C（`.c`） |
| `emit-llvm` | LLVM IR（`.ll`） |
| `emit-wgsl` | `--function` で指定した関数を各要素に適用する WGSL |
| `emit-qbe` | QBE IL（`.ssa`） |
| `emit-wat` | WebAssembly Text（`.wat`） |
| `emit-asm` | x86-64アセンブリ（`.s`） |
| `emit-obj` | ネイティブオブジェクト（`.o` / `.obj`） |

```sh
cerune backends
cerune emit-c examples/hello.ceru -o hello.c
cerune emit-llvm examples/hello.ceru --target x86_64-unknown-linux-gnu -o hello.ll
```

`backends` は C・LLVM・QBE・WAT の生成可否、対象、生成後に使うツールを表示します。`unchecked` は、この一覧ではリンクや実行を試していないという意味です。例えば C の出力は C コンパイラで実行ファイルにし、WAT は `wat2wasm` で変換して必要な関数を備えたホストに読み込ませます。

C では、子プロセスの実行、TCP 通信、SQLite の操作を含むときに `--target` と対応するランタイムが必要です。`emit-llvm`、`emit-qbe`、`emit-lir`、`emit-obj` は `--target` が必須です。`x86_64-unknown-linux-gnu` または `x86_64-pc-windows-msvc` を指定します。`emit-obj` には `-o` も必要です。`emit-asm` で `--target` を省くと、ホスト OS にかかわらず Windows 向けになります。

`.ssa` は QBE IL のファイル拡張子です。Cerune の `--ssa` は MIR から SSA への変換を選ぶオプションです。x86-64 向けの生成手順は [LIR と Native コード生成](/internals/lir-native/)で説明します。

## コンパイルの観測（observe）

`observe` は、同じコンパイルで得たソース、HIR、MIR、注釈付きアセンブリと目録をまとめて保存します。`--target` と `-o` が必須です。出力先は新しいディレクトリ名を指定します。

```sh
cerune observe examples/hello.ceru --target x86_64-unknown-linux-gnu -o hello-observe
```

`--ssa` と `--lir` で記録する段階を追加できます。`observe` が記録するのはコンパイル時の情報です。実行中の呼び出しや停止した式は[実行記録](/cli/trace/)から調べられます。

<span id="run-image"></span>

## 命令の保存と再実行

`build ir` と `build vm` は、命令とソースを JSON ファイルに保存します。`run-image` は、指定した経路の JSON を検査して命令を実行します。`emit-ir` や `emit-bytecode` のテキストは、人が命令を読むための出力です。

[packet_counter.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_counter.ceru) を両方の経路で保存します。出力先には新しいファイル名を指定してください。

```sh
cerune build ir examples/packet_counter.ceru --include-sources -o packet.ir.json
cerune build vm examples/packet_counter.ceru --include-sources -o packet.vm.json
cerune run-image ir packet.ir.json
cerune run-image vm packet.vm.json
```

どちらの実行でも `packet counter` に続いて、元の番号 `9223372036854775808` とコピーを更新した番号 `9223372036854775809` が表示されます。両方のパケットが同じ文字列を持つことも確認できます。

**保存ファイルにはソース全文が入ります。** コメントや文字列を含め、共有できる内容か確認します。次の例では上で作った IR を検査し、新しい `packet-kit` フォルダーに配布用のファイルをまとめます。

```sh
cerune inspect-image ir packet.ir.json
cerune release ir packet.ir.json --include-sources -o packet-kit
cerune inspect-release ir packet-kit --json
cerune run-image ir packet-kit/program.ir.json
```

`inspect-release` は命令、ソース、目録、SHA-256 を照合します。配布元も確かめたうえで、`run-image` で実行します。[保存と配布の手順](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/owned-routes.ja.md)

:::note[v0.14.0 開発版へ移るとき]
[判定関数の例](/types/functions/#判定の評価順)のように、`invoke` の補助関数が引数を呼び出し先に直接渡すプログラムは、`build ir` で IR 76、`build vm` で VM 69 として保存できます。`inspect-image` に `--json` を付けると、`format_version` で番号を確認できます。開発版の `run-image` は従来の IR 70 と VM 63 の呼び出し命令にも対応します。

`run-image` は同梱する標準モジュールの版番号と本文を照合します。例えば v0.13.0 の `std:collections::ordered` や以前の開発版の `std:collections::transform` を含むファイルでは、本文の違いがあると `standard module version or text differs` と表示されます。[開発版のコンパイラ](/examples/preview/#ソースから開発版を実行する)を使い、元のソースから `build ir` または `build vm` で新しいファイルを作ってください。
:::

## 整形、ビルド、配布

| コマンド | 結果 |
| --- | --- |
| `fmt examples/hello.ceru` | [整形結果](/syntax/formatting/)を表示。`--check` で差を検査し、`--write` で保存 |
| `build native` | 指定した Clang でオブジェクトをリンクし、実行ファイルとリンク記録を作成 |
| `release native` | 成功したビルドから配布用ファイル、依存条件、SHA-256 を作成 |
| `project` | [登録アプリの実行、検査、配布](/guide/projects/) |

Linux x64 で `/usr/bin/clang-22` を使う例です。出力先には新しいディレクトリ名を指定します。

```sh
cerune build native examples/hello.ceru --target x86_64-unknown-linux-gnu --linker /usr/bin/clang-22 -o hello-build
cerune release native hello-build -o hello-release
./hello-release/build/program
```

`emit-lir` でリンク前の命令を確認できます。LIR を直接実行する `run-lir` は未実装です。

## 停止理由と上限

`--diagnostic-format runtime-v1` で停止理由と式の番号、ソース位置を確認できます。配列と文字列に使える容量は `--array-heap-limit` と `--string-heap-limit` で指定し、既定はそれぞれ 64 MiB です。同時に呼び出せる関数の深さは `--call-depth-limit` で 1 から 128 まで指定でき、既定は 128 です。

```sh
cerune run examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
cerune run examples/dynamic_arrays/copy.ceru --array-heap-limit 1024
```

1 行目は桁あふれで停止します。[診断の読み方](/internals/overview/)で出力と照合できます。2 行目は動的配列の上限を 1,024 バイトにして実行します。

[全コマンドとオプション](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md) · [Native のビルド](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-build.ja.md)
