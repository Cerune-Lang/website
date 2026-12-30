---
title: GUI drawing and events
description: How a Cerune program draws a frame, updates the display in response to input and checks the result by replaying actions.
---

A **graphical user interface (GUI)** displays controls such as buttons and canvases and accepts user input. The Cerune program specifies what to show and `cerune-gui` draws it. The program receives **events** describing actions such as clicks and keystrokes.

## Drawing and the event loop

An **event loop** repeatedly describes a frame, receives input and updates the values used to draw the next frame.

1. Use `begin` from [`std:gui`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/gui.ceru) to start a frame and lay out its controls. Inside a canvas, shapes from [`std:draw`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/draw.ceru) appear in drawing order. The top left is `(0, 0)`. Moving right increases `x` and moving down increases `y`.
2. Finish the frame with `gui::present()` and receive one event with `gui::next_event()`. The program [sends drawing commands over standard output and reads events from standard input](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/gui.en.md).
3. Read `event.kind` to identify the action and `event.id` to identify the control. Update values such as the coordinates and use them in the next frame.

## Canvas example

Click the pale blue rectangle to move a blue circle. The call `gui::number(x)` displays the `x` coordinate of its center below the canvas. Press **Reset** to move the circle back to the center and return the number to `80`.

Use `cerune` and `cerune-gui` from the [v0.13.0 release](/en/guide/getting-started/). Save this code as `dot.ceru` in a working directory.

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

The `column` control stacks the controls vertically. The first `end()` closes the canvas and the second closes the column. The call to `rect` fills a background 160 units wide and 80 high. The call to `circle` draws a circle of radius 8 on top.

| Event | Values for the next frame |
| --- | --- |
| `POINTER` on the canvas (`1`) | Use `event.x` and `event.y` as the center of the circle. |
| `ACTIVATE` on the button (`2`) | Restore the initial center at `(80, 40)`. |

### Running in a window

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

### Input replay and display checks

The `--replay` option runs the actions in a file in order, so you can check the same inputs and results without opening a window.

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

With `--observe`, the host reports three frames on standard error. The `P` event selects a position on the canvas and the `A` event activates the button.

```text
frame 1 commands 13
frame 1 event P target 1
frame 2 commands 13
frame 2 event A target 2
frame 3 commands 13
```

Drawing uses the CPU by default. To [compare CPU and GPU output pixel by pixel](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/gpu-rendering.en.md) with a compatible GPU, add `--renderer compare --gpu-api dx12` before `--` on Windows. Replace `dx12` with `vulkan` on Linux or `metal` on macOS.
