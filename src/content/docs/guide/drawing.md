---
title: クリックで円を動かす
description: Cerune v0.13.0 で青い円を描き、クリックで位置を変えます。操作をファイルから再生して座標も確認します。
---

水色の長方形をクリックすると、青い円がその位置に移ります。下に表示される数字は円の中心の `x` 座標です。**Reset** を押すと円が中央に戻り、数字は `80` になります。

[公開版 v0.13.0](/guide/getting-started/) に含まれる `cerune` と `cerune-gui` を使います。作業用のフォルダーに次のコードを `dot.ceru` として保存します。

## 円を描いて入力を待つ

```cerune title="dot.ceru"
import "std:gui" as gui;
import "std:draw" as draw;

blue: = draw::rgb(24, 90, 190);
white: = draw::rgb(255, 255, 255);
mut x: i64 = 80;
mut y: i64 = 40;

while true {
    gui::begin("Blue dot", white, blue, blue);
    gui::column("panel");
    gui::canvas(1, 160, 80, "Move the dot");
    draw::rect(0, 0, 160, 80, draw::rgb(224, 240, 255));
    draw::circle(x, y, 8, blue);
    gui::end();
    gui::label("x");
    gui::number(x);
    gui::button(2, "Reset");
    gui::end();
    gui::present();

    event: = gui::next_event();
    if event.kind == gui::CLOSE || event.kind == gui::INVALID {
        break;
    }
    if event.kind == gui::POINTER && event.id == 1 {
        x = event.x;
        y = event.y;
    }
    if event.kind == gui::ACTIVATE && event.id == 2 {
        x = 80;
        y = 40;
    }
}
```

1. [`std:gui`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/gui.ceru) の `column` は部品を縦に並べます。最初の `end()` でキャンバスを閉じ、次の `end()` で列を閉じます。
2. [`std:draw`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw.ceru) の `rect` で幅 160、高さ 80 の背景を塗り、その上に `circle` で半径 8 の円を描きます。左上が `(0, 0)` で、右へ進むと `x`、下へ進むと `y` が増えます。
3. `present()` で1画面を送り、`next_event()` で操作を1つ受け取ります。`event.kind` は操作の種類、`event.id` は対象の部品を示します。キャンバス（`1`）をクリックすると `event.x` と `event.y` が次に描く円の中心座標になります。ボタン（`2`）を押すと初期値に戻ります。

図形や文字は[標準出力を通して GUI に届きます](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/gui.ja.md)。途中の値を画面で確かめるときは、この例の `gui::number(x)` を使えます。

## ウィンドウで動かす

保存したフォルダーで次の2行を実行し、`cerune 0.13.0` と `OK dot.ceru` が出ることを確認します。

```sh
cerune --version
cerune check dot.ceru
```

`cerune-gui` は `--` の後の `run dot.ceru` をコンパイラに渡します。複数の版がある場合は、`--` の前に `--program` と使う `cerune` のパスを指定できます。

**Windows x64**

```sh
cerune-gui --size 320x300 -- run dot.ceru
```

**Linux x64・ARM64**

次の例は Wayland 用です。X11 では `wayland` を `x11` に替えます。Linux と macOS の `font` には、手元にある TrueType フォントのパスを指定します。

```sh
font=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
cerune-gui --font "$font" --display wayland --size 320x300 -- run dot.ceru
```

**macOS（Apple Silicon）**

```sh
font="/System/Library/Fonts/Supplemental/Arial.ttf"
cerune-gui --font "$font" --display appkit --size 320x300 -- run dot.ceru
```

キーボードでは **Reset** に移るまで Tab を押し、Enter で円を中央に戻せます。ウィンドウを閉じるとループが終わります。

## ウィンドウを開かずに操作を再生する

同じフォルダーに `clicks.txt` を UTF-8（BOM なし）で保存します。`click 1 120 20` はキャンバス内の位置 `(120, 20)` をクリックし、`click 2` は **Reset** を押します。`expect` はその時点で画面に表示された数字を確かめます。

```text title="clicks.txt"
expect 80
click 1 120 20
expect 120
click 2
expect 80
```

キーボード操作も試せます。`click 2` の1行を `tab` と `enter` の2行に替えると、同じ数字が表示されます。

**Windows**

```sh
cerune-gui --size 320x300 --observe --replay clicks.txt -- run dot.ceru
```

**Linux・macOS** では、上の手順で `font` を設定してから実行します。

```sh
cerune-gui --font "$font" --size 320x300 --observe --replay clicks.txt -- run dot.ceru
```

`--observe` で端末に3画面分の記録が出ます。`P` はキャンバスの位置を選んだ操作、`A` はボタンを押した操作です。

```text
frame 1 commands 13
frame 1 event P target 1
frame 2 commands 13
frame 2 event A target 2
frame 3 commands 13
```

描画には既定で CPU を使います。対応する GPU があれば、CPU と GPU で描いた結果を画素ごとに比べられます。Windows では `--` の前に `--renderer compare --gpu-api dx12` を加えます。Linux では `dx12` を `vulkan`、macOS では `metal` に替えます。[描画の条件と比較手順](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/gpu-rendering.ja.md) · [ドラッグで線を描く例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/gui/ink.ceru) · [作品ギャラリー](/examples/gallery/)
