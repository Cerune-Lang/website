---
title: オブジェクトファイルとリンク
description: 料金を計算する関数と出力に使う外部関数を例に、リンカーが呼び出し先を決めるしくみを学びます。
---

## 一般的なしくみ

[コード生成](/how/code-generation/)で選んだ命令を CPU が読めるバイト列に変換すると、機械語ができます。機械語やデータを収める[オブジェクトファイル](/internals/components/#object)には、関数などを指す名前（**シンボル**）も記録できます。

たとえば、料金を計算する `price` は自分で書き、結果を端末へ書き出す処理にはライブラリの関数を使うとします。ライブラリの関数のアドレスが決まるのは、呼び出し命令を作った後です。そこで、どの命令のどこを、どのシンボルに合わせて書き換えるかを**再配置情報**として残します。

[リンカー](https://sourceware.org/binutils/docs/ld/Overview.html)は、オブジェクトファイルとライブラリから名前に対応する定義を探し、呼び出し先を調整して実行ファイルを作ります。共有ライブラリを使う場合は、実行時に OS のローダーが関数のアドレスを決めることもあります。

## Cerune v0.13.0 のオブジェクトファイル

Cerune が作るオブジェクトファイルの形式は、Linux x86-64 では ELF64、Windows x64 では COFF です。次の例を `price.ceru` に保存し、[公開版のコンパイラ](/guide/getting-started/)だけで Windows x64 向けの命令を調べます。

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

```sh
cerune emit-asm price.ceru --target x86_64-pc-windows-msvc
```

### 関数の定義と外部参照

出力で `callq` を探します。右にあるのが呼び出す関数の名前です。同じ名前がほかにどこに出てくるかも確認しましょう。

| 呼び出し命令 | 同じ出力にある記述 | 読み取れること |
| --- | --- | --- |
| `callq cerune_fn_price_0` | `cerune_fn_price_0:` | この位置から `price` の命令が始まる |
| `callq _write` | `.extern _write` | 出力に使う `_write` の定義は外部にある |

`print` で整数を表示するときは、まず `cerune_output_i64` を呼びます。出力処理の中の `cerune_output_write:` までたどると、`_write` の呼び出しが見つかります。

### Windows x64 でのリンク

`build native` は[同じ命令列からオブジェクトファイルを作り](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/program.rs#L50-L55)、[指定した Clang を通してリンク](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/native_build/link.rs#L22-L52)します。ここからは Windows x64 で Clang、MSVC のビルドツール、Windows SDK を用意できる場合の手順です。PowerShell で Clang のパスを手元のものに替え、出力先に新しいフォルダー名を指定します。

```powershell
cerune build native price.ceru --target x86_64-pc-windows-msvc --linker "C:/Program Files/LLVM/bin/clang.exe" -o price-build
```

成功すると `price-build` に[リンク前の `program.o`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/native_build/generate.rs#L53) と実行ファイル `program.exe` ができます。

次の[実行方式](/how/execution/)では、同じ計算を仮想マシンで追い、実行ファイルを作った場合はその結果とも比べます。
