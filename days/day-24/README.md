---
title: Label Cam
date: 2026-11-22
type: website
---

A camera with a label maker built in. Type on the little LCD screen, hit PRINT, and a strip of label tape comes out onto the live camera picture. Stick it anywhere, snap the photo, and save it with the label baked into the image.

**Tapes:** classic embossed tape in red, black, blue, green and yellow (raised white letters that wobble a bit, the way real embossers do), plus white and clear printed tape.

**Controls:** Enter prints a new label. Drag a label to move it. Drag its corner dot (or pinch, or scroll; Shift+scroll turns it) to resize and rotate. Tap a label to edit its text or tape. PEEL removes it. SNAP (or Space) freezes the photo, SAVE downloads a PNG, FLIP switches cameras, PHOTO… labels a picture you already have. MATCH LIGHT darkens or brightens each label to fit the light around it, so it looks like it's really in the scene.

**How it works:** each label is drawn once to its own canvas: the tape with streaks, gloss and the pressed edge rails, then each letter with a seeded random jitter, a drop shadow, and speckles that look like stretched plastic. The camera frame and labels are drawn together on one canvas every frame. An 8×8 sample of the image sets each label's brightness. Plain HTML/CSS/JS, nothing leaves the device.
