---
title: モジュール
description: ファイルをモジュールとして読み込み、別名で参照する仕組みと、型・関数・定数の公開範囲、初期化の規則を説明します。
---

**モジュール**は関連する型・関数・定数をまとめ、外部から利用できる定義を指定する単位です。Cerune では、別のファイルや標準モジュールを [`import` で読み込み](/internals/components/#modules)、`as` で付けた別名を使って定義を参照します。

## ファイルの読み込みと名前空間

`import "相対パス.ceru" as 別名;` を、型や関数の定義、実行文より前に書きます。`別名::定義名` と書くと、どのモジュールの定義を使うかが決まります。複数のモジュールに同名の関数があっても、別名で呼び分けられます。

## 公開範囲（pub）

定義は、既定でそのファイルの内部からのみ参照できます。

| 構文 | 外部から使える定義 |
| --- | --- |
| `pub fn` | 関数 |
| `pub type` | 名前付き積型と全フィールド |
| `pub enum` | 直和型の全選択肢とフィールド |
| `pub const` | [コンパイル時定数](/reference/constants/) |
| `pub const fn` | 定数の初期値の計算にも使える関数 |

公開関数の引数や戻り値、公開型のフィールドには、利用側からも参照できる型を使います。補助関数やその内部で使う型は、`pub` を付けずにファイル内だけで使えます。

## パスと読み込み順

- 読み込むファイルの位置は、`import` を書いたファイルのディレクトリを基準に決まります。シンボリックリンクの場合はリンク先が基準です。
- パスは `/` で区切り、末尾に `.ceru` を付けます。親ディレクトリには `..` を使えます。絶対パス、ドライブ名、バックスラッシュを含むパスはエラーになります。
- コンパイラは `import` が現れる順に、依存先を深さ優先で読み込みます。循環参照や別名の重複、名前の衝突はコンパイル時に診断します。

## プログラムの入口と初期化

読み込まれるファイルのトップレベルには、`import` と型・関数・定数の定義を書けます。初期化は関数にまとめ、入口のファイルから必要な時点で呼び出します。実行は入口のファイルにあるトップレベルの文、または引数を取らない `fn main() -> void` から始まります。[プロジェクトに登録するアプリ](/guide/projects/)には後者を使います。

## 公開した型と関数の参照

次の二つのファイルを同じディレクトリに保存します。`values.ceru` は `Reading` 型と `reading` 関数を公開します。

```cerune
// values.ceru
pub type Reading { amount: u64, }

pub fn reading(amount: u64) -> Reading {
    return Reading { amount: amount };
}
```

`main.ceru` で `values::Reading` と `values::reading` を使います。`cerune run main.ceru` を実行すると `7` が表示されます。

```cerune
// main.ceru
import "values.ceru" as values;

item: values::Reading = values::reading(7);
print(item.amount);
```

別名も公開するには `pub import "values.ceru" as values;` と書きます。この宣言を含むファイルを `api` として読み込むと、`api::values::Reading` で同じ型を参照できます。直和型の選択肢は [`alias::Enum::Variant`](/reference/enums-match/)、公開された配列長の定数は `alias::COUNT` の形式で参照します。

## 同梱の標準モジュール

`std:` で始まるモジュールはコンパイラが提供します。使える関数と型は[標準モジュール一覧](/reference/standard-library/)から用途別に探せます。`cerune emit-sources <file>` で、読み込んだモジュールの本文と自分のソースを確認できます。

```cerune
import "std:bytes" as scan;
data: [u8] = array_copy([65u8, 0u8, 66u8]);
needle: [u8] = array_copy([0u8]);
print(scan::find(borrow data, borrow needle));
```

中央の NUL バイトは添字 1 にあります。`find` は見つけた位置を `Option<i64>` で返します。空の検索語は添字 0 で一致します。

### 外部資源を使うモジュール

実行者が接続先や許可する操作を起動時に指定します。

| 操作 | 起動時の指定 |
| --- | --- |
| [ファイルの読み書き](/reference/io/) | `--file-root` |
| 子プロセスの実行 | `--process-config` |
| SQLite の利用 | `--db-config` |
| TCP 通信 | `--tcp-config` |
| [C 関数の呼び出し](/reference/ffi/) | `--ffi-config` |

[TLS 接続と HTTPS GET](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/secure-clients.ja.md) には `--features tls` を指定してビルドした Cerune と、`--tcp-config` に登録した接続先が必要です。外部ライブラリの版とソースのハッシュは[プロジェクト](/guide/projects/)に記録できます。

## サンプルと一次資料

- [modules/main.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/main.ceru) — `import`と公開型・公開関数の使用
- [modules/values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/values.ceru) — `pub`と非公開関数
- [modules/sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/sum_lookup.ceru) — 別ファイルの`enum`と`match`
- [modules/constant_array_lengths.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/constant_array_lengths.ceru) — 公開定数を使う配列長
- [モジュールのサンプル一覧](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/README.md)

このページは仕様の要約です。名前解決、公開範囲、パスの検査、依存ファイルの扱いは[言語リファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)と[モジュールの設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/modules.ja.md)を参照してください。
