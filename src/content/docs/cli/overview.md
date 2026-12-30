---
title: CLI
description: Ceruneの検査、実行、生成、観測コマンド。
---

CeruneのCLIはソースの検査、各中間表現による実行、コード生成に使用します。正確なオプションと制限は[本体のCLIリファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md)を参照してください。

実行中に計算が止まったら、[停止した式を追う](/cli/trace/)で、記録した呼出しの順番とエラー位置を照合できます。

[言語処理系の構成要素索引](/internals/components/)では、`emit-ir` が表示する[高水準中間表現（HIR）](/internals/components/#hir)や、`run-vm` が使う[仮想マシン](/internals/components/#vm)の役割と実装箇所を調べられます。

## 検査と実行

| コマンド | 用途 |
| --- | --- |
| `lsp` | エディタが送った本文を検査。依存ファイルも読む場合は[登録アプリ名と読取り範囲を指定](/guide/projects/) |
| `check` | 構文・意味・型の検査。実行はしない |
| `run` / `run-ir` | Cerune IRを直接実行 |
| `run-mir` | MIRを独立に実行 |
| `run-vm` | Bytecodeに変換してVMで実行 |
| `compute` | [配列の同じ位置の値を関数に渡し、GPU の結果と照合](/guide/compute/) |
| `--version` | バージョン表示 |

```sh
cerune check examples/hello.ceru
cerune run examples/hello.ceru
cerune run-vm examples/hello.ceru
```

`run-ir` は `run` の別名です。SSA を直接試すときは `cerune run-mir examples/hello.ceru --ssa` のようにファイル名の後に指定します。

## 中間表現とソースの出力

| コマンド | 出力 |
| --- | --- |
| `emit-sources` | 依存ファイル名とソース本文のJSON一覧 |
| `emit-ir` | 型・参照を解決したCerune IR |
| `emit-mir` | MIRの観測テキスト |
| `emit-lir` | Native LIRの観測テキスト（`--target`必須） |
| `emit-bytecode` | Bytecodeテキスト |

```sh
cerune emit-ir examples/hello.ceru
cerune emit-mir examples/hello.ceru -o hello.mir.txt
cerune emit-sources examples/modules/main.ceru -o sources.json
```

テキストを出す`emit-*`は通常stdoutへ出力し、`-o`で保存できます。`emit-sources`にはソース本文が含まれるため共有前に確認してください。

VMのBytecode生成と実行の詳細は[VM・Bytecode](/internals/vm/)を参照してください。

## SSAを明示的に選ぶ

`emit-mir --ssa`は元MIRとSSAを表示し、`run-mir --ssa`はSSAを直接実行します。Native生成の`emit-lir`・`emit-asm`・`emit-obj`、一括観測の`observe`にも`--ssa`を指定できます。**SSAへの変換だけでは最適化されません。** 詳しくは[SSA](/internals/ssa/)を参照してください。

## コード生成

| コマンド | 形式 |
| --- | --- |
| `emit-c` | C（`.c`） |
| `emit-llvm` | LLVM IR（`.ll`） |
| `emit-wgsl` | 選んだ関数を配列の各要素に適用する WGSL |
| `emit-qbe` | QBE IR（`.ssa`） |
| `emit-wat` | WebAssembly Text（`.wat`） |
| `emit-asm` | x86-64アセンブリ（`.s`） |
| `emit-obj` | ネイティブオブジェクト（`.o` / `.obj`） |

```sh
cerune backends
cerune emit-c examples/hello.ceru -o hello.c
cerune emit-llvm examples/hello.ceru --target x86_64-unknown-linux-gnu -o hello.ll
```

`backends` は C・LLVM・QBE・WAT の生成可否、対象、生成後に使うツールを表示します。`unchecked` は、この一覧ではリンクや実行を試していないという意味です。例えば C の出力は C コンパイラで実行ファイルにし、WAT は `wat2wasm` で変換して必要な関数を備えたホストに読み込ませます。

LLVMとQBEの`--target`は文字列、動的配列、標準出力、検査付き演算などで必要です。対象は`x86_64-unknown-linux-gnu`と`x86_64-pc-windows-msvc`です。`emit-obj`では`--target`と`-o`が必須です。`emit-asm`のターゲット省略時はホストOSに関係なくWindows向けになります。

x86-64向けのLIR・ASM・Object生成の仕組みは[LIR・Nativeコード生成](/internals/lir-native/)で説明しています。

## コンパイルの観測（observe）

`observe`は同一コンパイルのsources、HIR、MIR、注釈付きASM、manifestをまとめて保存します。

```sh
cerune observe examples/hello.ceru --target x86_64-unknown-linux-gnu -o target/hello-observe
```

`--target`と`-o`が必須です。出力先には**存在しないディレクトリ**を指定し、親ディレクトリを先に作成してください。`--ssa`、`--lir`も選択できます。ソース本文が記録されますが、プログラム実行・外部ツール起動・リンクは行いません。

## run-image

命令を読むには `emit-ir` と `emit-bytecode` を使います。保存した命令を実行するには、経路ごとに JSON ファイルを作ります。[v0.13.0 のソースを取得](/guide/getting-started/#本体のサンプル)し、[packet_counter.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_counter.ceru) を使って試します。出力には新しいファイル名を指定してください。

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
v0.13.0 の `std:collections::ordered` や以前の開発版の `std:collections::transform` を含む IR・VM の保存ファイルは、[開発版のコンパイラ](/examples/preview/#ソースから開発版を実行する)で元のソースから作り直します。`run-image` は同梱モジュールの版番号と本文を照合します。本文が変わっていると `standard module version or text differs` と表示されます。上の `build ir` または `build vm` で新しい出力名を指定してください。
:::

## 整形、ビルド、配布

| コマンド | 結果 |
| --- | --- |
| `fmt hello.ceru` | 整形結果を表示。`--check` で差を検査し、`--write` で保存 |
| `build native` | Object を明示した Clang でリンクし、実行ファイルとリンク記録を作成 |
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

```sh
cerune run examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
cerune run examples/dynamic_arrays/copy.ceru --array-heap-limit 1024
```

1行目は桁あふれで停止し、理由、式の番号、ソース位置を表示します。[診断の読み方](/internals/overview/)で出力と照合できます。2行目は配列に使える容量を指定します。`--array-heap-limit` と `--string-heap-limit` はそれぞれ既定64 MiBです。`--call-depth-limit` で指定する関数の呼出し深さは既定128です。

[全コマンドとオプション](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md) · [Native のビルド](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-build.ja.md)
