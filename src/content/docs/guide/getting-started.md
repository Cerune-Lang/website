---
title: はじめに
description: Cerune v0.12.0 のインストールと、4経路での実行。
---

## 配布版を選ぶ

[v0.12.0 のキット](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.12.0)は Windows x64、Linux x64・ARM64、macOS Apple Silicon 向けです。Linux では glibc 2.34 以降が必要です。Intel Mac の最終配布版は [v0.11.0](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.11.0) です。

`cerune-kit-0.12.0-<target>.tar.gz` と同名の `.sha256` を取得します。[OS ごとの手順](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/distribution/compiler/README.md)に沿って SHA-256 を照合し、インストール後に `doctor` でファイルを検査します。インストール先を `PATH` に追加し、次のコマンドで `cerune 0.12.0` と表示されることを確認します。

```sh
cerune --version
```

## ファイルを1つ作る

次の3行を `hello.ceru` として保存します。

```cerune
count: i64 = 40;
additional: i64 = 2;
print(count + additional);
```

同じディレクトリで検査し、4通りに実行します。

```sh
cerune check hello.ceru
cerune run hello.ceru
cerune run-mir hello.ceru
cerune run-mir hello.ceru --ssa
cerune run-vm hello.ceru
```

`check` が構文と型を検査します。続く4行は HIR、MIR、SSA、VM の順に実行し、それぞれ `42` を表示します。`cerune emit-ir hello.ceru` で、足し算の型が `add.i64` として記録されたことも確認できます。

## 本体のサンプルを使う

このサイトの `examples/` で始まるパスは、次の手順で取得したディレクトリからの相対パスです。

```sh
git clone --branch v0.12.0 --depth 1 https://github.com/Cerune-Lang/Cerune.git
cd Cerune
cerune run examples/hello.ceru
```

Rust と Cargo から試す場合は、最後の行を `cargo run --quiet -- run examples/hello.ceru` に置き換えます。こちらの例は和を `total` に保存してから表示します。[命令列を読む](/internals/overview/) · [プロジェクトを作る](/guide/projects/)
