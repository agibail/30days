---
title: Neon Pen
date: 2026-11-21
type: website
---

Draw in the air with a neon yellow pen. The webcam follows the pen and leaves a glowing neon yellow line wherever it goes.

**How it works:** each video frame is shrunk to 256px wide and every pixel is checked in HSV color space for that highlighter yellow-green (hue ~68°, high saturation, bright). The biggest connected blob is the pen. Its top end (or center, or bottom) is the drawing point, smoothed with a One Euro filter so lines are steady when you move slowly and still keep up when you move fast. Lines are drawn as canvas paths with a CSS drop-shadow glow.

**Controls:** Space lifts/drops the ink, Z undo, C clear, F fade (light-painting mode), M shows the mask (what the camera thinks is pen), S saves a PNG. In ⚙ you can pick the pen's exact color by clicking on it, change the tracking point, line width, glow and background.

**Tools:** plain HTML/CSS/JS and the webcam. No libraries, nothing leaves the computer.
