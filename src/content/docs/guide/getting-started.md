---
title: はじめに
description: Cerune v0.13.0 を導入し、足し算と最初のプロジェクトを実行します。
---

## ダウンロードとインストール

[Cerune v0.13.0](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.13.0) にはコンパイラ、GUI、作品集が入っています。お使いの OS に合わせて本体と SHA-256 ファイルを空のフォルダーに保存し、そこでターミナルを開きます。

SHA-256 で配布ファイルの一致を確認できます。Windows の発行元署名と macOS の Developer ID 署名・公証は未実施です。警告が出たら、入手先と端末の利用規則を確認してください。

### Windows x64

[インストーラー（.exe）](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/Cerune-0.13.0-Setup-x64.exe) · [SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/Cerune-0.13.0-Setup-x64.exe.sha256)

PowerShell でファイルを照合します。

```powershell
$file = 'Cerune-0.13.0-Setup-x64.exe'
$expected = ((Get-Content -LiteralPath "$file.sha256" -Raw) -split '\s+')[0]
(Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -eq $expected
```

`True` と表示されたらインストーラーを開きます。既定のインストール先は `%LOCALAPPDATA%\Programs\Cerune` です。ユーザーの `PATH` に追加する項目を選んだまま進むと、新しいターミナルで `cerune`、`cerune-gui`、`cerune-print` が使えます。

### Linux と macOS

Linux では `getconf GNU_LIBC_VERSION` で glibc 2.34 以上を確認します。Intel Mac 向けの最終版は [v0.11.0](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.11.0) です。

| OS と CPU | キット（対象名） | 照合用 |
| --- | --- | --- |
| Linux x64 | [`x86_64-unknown-linux-gnu`](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-x86_64-unknown-linux-gnu.tar.gz) | [SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-x86_64-unknown-linux-gnu.tar.gz.sha256) |
| Linux ARM64 | [`aarch64-unknown-linux-gnu`](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-aarch64-unknown-linux-gnu.tar.gz) | [SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-aarch64-unknown-linux-gnu.tar.gz.sha256) |
| macOS (Apple Silicon) | [`aarch64-apple-darwin`](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-aarch64-apple-darwin.tar.gz) | [SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-aarch64-apple-darwin.tar.gz.sha256) |

1行目の `target` に表の対象名を指定します。例は Linux x64 です。

```sh
target=x86_64-unknown-linux-gnu
file="cerune-kit-0.13.0-$target.tar.gz"
if [ "$(uname -s)" = Darwin ]; then
  shasum -a 256 -c "$file.sha256"
else
  sha256sum -c "$file.sha256"
fi && tar -xzf "$file" &&
  ./cerune-kit/cerune install --user --path
```

Bash または Zsh のターミナルを開き直します。今のターミナルで続ける場合は `export PATH="$HOME/.local/share/cerune/bin:$PATH"` を実行します。

`--path` は `SHELL` が Bash または Zsh で、起動ファイルをホームディレクトリに置く場合に使えます。設定ファイルをリンクで管理している場合や、Zsh で別の `ZDOTDIR` を使う場合は、`--user` のみで導入し、`$HOME/.local/share/cerune/bin` を自分の PATH に追加します。

### インストール先を自分で決める場合

[Windows x64 のキット](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-x86_64-pc-windows-msvc.tar.gz) · [SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-x86_64-pc-windows-msvc.tar.gz.sha256)

4種類のキットは、展開した `cerune` の `install <新しいフォルダー>` で好きな場所に入れられます。`PATH` は手動で設定します。[キットの手順](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/compiler/README.md)

## 版とファイルの確認

```sh
cerune --version
cerune doctor
```

1行目の結果は `cerune 0.13.0` です。`doctor` は `cerune-kit.json` の記録とファイルを照合し、`kit:` の行に対象名と確認したファイル数を表示します。

## 最初のプログラム

インストール先の外に作業フォルダーを作り、次の4行を `hello.ceru` として保存します。そのフォルダーで下のコマンドを実行します。

```cerune
count: i64 = 40;
additional: i64 = 2;
total: i64 = count + additional;
print(total);
```

```sh
cerune check hello.ceru
cerune run hello.ceru
cerune run-mir hello.ceru
cerune run-mir hello.ceru --ssa
cerune run-vm hello.ceru
```

`check` は構文と型を検査します。続く4行は HIR、MIR、SSA、VM の順に実行し、それぞれ **42** を表示します。[VM の命令を追う](/guide/bytecode/)と、和が `total` に入るところを確認できます。

## プロジェクトの作成

`my-counter` がまだない場所で実行します。

```sh
cerune project init my-counter
cd my-counter
cerune project run count --manifest Cerune.toml --allow-read . -- -2
cd ..
```

`Cerune.toml` で登録した `count` が引数 `-2` に1を足し、`-1` を表示します。[プロジェクトのテストとエディタ設定](/guide/projects/#アプリの実行とテストの期待値)は作成した `my-counter` で試せます。

## 本体のサンプル

このサイトで `examples/` から始まるパスを使うときは、Git で同じ版のソースを取得し、`Cerune` ディレクトリで実行してください。

```sh
git clone --branch v0.13.0 --depth 1 https://github.com/Cerune-Lang/Cerune.git
cd Cerune
cerune run examples/hello.ceru
```

## 追加の開発ツール

| 用途 | 用意するもの |
| --- | --- |
| エディタで診断や整形を使う | LSP 対応エディタと[同梱の言語サーバー](/guide/projects/#言語サーバーによる依存ファイルの検査) |
| 生成したコードを実行する | `cerune backends` で、生成先ごとに Clang、QBE、WABT などの[必要なツール](/cli/overview/#コード生成)を確認 |
| コンパイラをソースから作る | Rust と Cargo。[ビルド手順](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/compiler/README.md) |

## 更新と削除

v0.12.0 から移るときは以前のフォルダーとデータを残して上の手順で導入します。新しいターミナルで Windows は `where.exe cerune`、Linux と macOS は `type -a cerune` を実行し、新しい版が先に見つかるように `PATH` の順序を調整します。

| 導入方法 | 次の版への更新 | 削除 |
| --- | --- | --- |
| Windows のインストーラー | 新版のインストーラーを起動 | 「設定」→「アプリ」→「インストールされているアプリ」で Cerune を選ぶ |
| Linux・macOS の `--user` | 新版のキットを展開し、同じ `install --user --path` を実行 | `cerune uninstall --user` |
| 手動で場所を指定 | 新しい場所に入れ、`PATH` を切り替える | 自分のファイルを退避し、不要な版の `PATH` 項目とフォルダーを削除 |

[OS ごとの詳しい手順](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/getting-started.ja.md) · [v0.13.0 の変更点](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/v0.13.0-notes.ja.md)
