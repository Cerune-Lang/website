---
title: Move a circle with a click
description: Draw a blue circle in Cerune v0.13.0, move it with a click and replay the same inputs to check its coordinates.
---

Click the pale blue rectangle to move a blue circle. The number below it shows the `x` coordinate of the circle’s center. Press **Reset** to move the circle back to the center and return the number to `80`.

Use `cerune` and `cerune-gui` from the [v0.13.0 release](/en/guide/getting-started/). Save this code as `dot.ceru` in a working directory.

## Draw a circle and wait for input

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

1. In [`std:gui`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/gui.ceru), `column` stacks the controls vertically. The first `end()` closes the canvas and the second closes the column.
2. Use `rect` from [`std:draw`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw.ceru) to fill a background 160 units wide and 80 high. Then use `circle` to draw a circle of radius 8 on top. The top left is `(0, 0)`. Moving right increases `x` and moving down increases `y`.
3. `present()` sends one frame and `next_event()` waits for one action. `event.kind` identifies the action and `event.id` identifies the control. Clicking the canvas (`1`) sets the center of the next circle to `event.x` and `event.y`. Pressing the button (`2`) restores the initial coordinates.

[The GUI reads drawing commands from standard output](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/gui.en.md). To check a value on screen, display it with `gui::number(x)` as in this example.

## Open a window

Run these commands in the directory where you saved the file. Check for `cerune 0.13.0` and `OK dot.ceru`.

```sh
cerune --version
cerune check dot.ceru
```

`cerune-gui` passes the arguments after `--` to the compiler, here `run dot.ceru`. If you have several versions installed, put `--program` and the path to your chosen `cerune` executable before `--`.

**Windows x64**

```sh
cerune-gui --size 320x300 -- run dot.ceru
```

**Linux x64 and ARM64**

This example uses Wayland. For X11, replace `wayland` with `x11`. On Linux and macOS, set `font` to the path of an installed TrueType font.

```sh
font=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
cerune-gui --font "$font" --display wayland --size 320x300 -- run dot.ceru
```

**macOS on Apple Silicon**

```sh
font="/System/Library/Fonts/Supplemental/Arial.ttf"
cerune-gui --font "$font" --display appkit --size 320x300 -- run dot.ceru
```

To use the keyboard, press Tab until **Reset** has focus, then press Enter to move the circle back to the center. Closing the window ends the loop.

## Replay actions without opening a window

Save `clicks.txt` as UTF-8 without a BOM in the same directory. The command `click 1 120 20` clicks position `(120, 20)` inside the canvas. The command `click 2` presses **Reset**. Each `expect` checks the number on the screen at that step.

```text title="clicks.txt"
expect 80
click 1 120 20
expect 120
click 2
expect 80
```

To replay the keyboard actions, replace the `click 2` line with `tab` and `enter` on separate lines. The same numbers should appear.

**Windows**

```sh
cerune-gui --size 320x300 --observe --replay clicks.txt -- run dot.ceru
```

On **Linux and macOS**, set `font` as shown above.

```sh
cerune-gui --font "$font" --size 320x300 --observe --replay clicks.txt -- run dot.ceru
```

With `--observe`, the terminal shows three frames. The `P` event selects a position on the canvas and the `A` event activates the button.

```text
frame 1 commands 13
frame 1 event P target 1
frame 2 commands 13
frame 2 event A target 2
frame 3 commands 13
```

Drawing uses the CPU by default. To compare pixels with a compatible GPU, add `--renderer compare --gpu-api dx12` before `--` on Windows. Replace `dx12` with `vulkan` on Linux or `metal` on macOS. [Rendering requirements and comparison steps](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/gpu-rendering.en.md) · [Draw lines by dragging](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/gui/ink.ceru) · [Gallery](/en/examples/gallery/)
