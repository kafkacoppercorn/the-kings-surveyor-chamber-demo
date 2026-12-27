# The King’s Surveyor · The Chamber

**[Play the demo in your browser](https://kafkacoppercorn.github.io/the-kings-surveyor-chamber-demo/)**

This demo is based on [original footage of *The King’s Surveyor*](https://x.com/AnalogDreamDev/status/2135936225450316056) shared on X by the game’s developer, Analog Dream Dev.

Use a desktop browser with JavaScript and WebGL 2 enabled. Press **B** for the rendering breakdown. To play offline, download [Play.html](Play.html) and open it in your browser. The file includes Three.js and all of the game code.

Leave the controls alone to follow the 35-second sequence. Drag to look or press **WASD** to leave the route at any time. Press **E** to run the mechanism, **Space** to ride it and **E** again to reverse. **R** returns to the opening shot.

![At four seconds, the original footage on the left and the finished Three.js scene on the right.](docs/figures/kindling.jpg)

## Explore the project

- [Illustrated retrospective in Markdown](RETROSPECTIVE.md) · [Browser edition](RETROSPECTIVE.html)
- [Eleven matched shots](docs/gallery.html) with a draggable wipe and links into the same views in the game
- [Keyboard gameplay](docs/gameplay.mp4) · 28 seconds, 1280 × 720, 60 fps
- [Footage and replay side by side](docs/motion.mp4) · 35 seconds, 960 × 540 per view, 60 fps
- [Fidelity assessment and performance](FIDELITY.md) · [Browser edition](FIDELITY.html)
- [Three.js source](src/main.js) · [Development notebook](PROGRESS.md) · [Capture, build and test instructions](tools/README.md)

## Controls

|Input|Action|
|---|---|
|W / A / S / D|Move forward, left, back and right relative to the camera’s heading.|
|Drag the mouse or use the arrow keys|Turn and look up or down.|
|Q / F|Descend or rise. The observer can fly within the chamber.|
|Shift|Hold to move faster.|
|E|Start the lift or reverse its current direction. At the top or bottom, press again for the return.|
|Space|Attach to or detach from the turning lift. From the guided sequence this also starts continuous travel. In free play use E to start the motor.|
|P|Freeze or resume the scene, including the water and grain. You can still reposition the free camera.|
|B|Open or close the breakdown. Escape also closes it.|
|C|Follow the edited sequence from the selected time or the point where you left the tour.|
|R|Replay from the beginning with the current rendering settings.|

## Compare a technique

Open [Kindling](Play.html#shot=4). Press **B**. Switch **Contact shade** off and on while looking under the cape. Scroll to **Display**, then disable **Phosphor stripes** and **Scan lines** separately. **Reset look** restores all 16 switches and their amounts without changing the current pose or time.

![The hidden panel open on the right, with the camera choices and light controls.](docs/studies/panel.png)

- Opening the panel holds the camera and lift. Water and grain continue unless frozen. **Run sequence** plays the camera route with the panel open. **Hold view** stops the camera and lift again.
- Choose one of the eleven **Reference views**. **Return to play** restores the position, time and travel state saved before the first jump or preview. **Play here** commits to the selected position and gives you control. Closing with B keeps the current view.
- Links from the gallery or article start frozen. Use **P** to let the water move, **C** to follow the camera, or **P** and **E** to operate the lift. The panel’s **Freeze** button changes to **Resume** when frozen.
- The halo needs a lit lantern. The fall needs running water. In **Dormant** both begin dark. The last three display controls affect the final image even if **Low resolution** is disabled.

## Run or modify the source

To serve the readable modules directly, run this from the repository root and visit [the local game](http://127.0.0.1:8327/).

```sh
python3 -m http.server 8327 --bind 127.0.0.1
```

Open the root URL over HTTP while developing. Double-clicking [index.html](index.html) on disk redirects to the last packed file. Rebuild that file after editing the HTML, CSS, modules or vendored library.

```sh
python3 tools/pack.py
```

For best results enable browser graphics acceleration and use a 16-by-9 window. Wider and taller windows change the horizontal field of view. If the fine grid shimmers when the window is small, increase the window size or use the display switches.

|Code|Purpose|
|---|---|
|[main](src/main.js) · [motion](src/motion.js)|Input, safe travel, rig, timeline, cut points and dissolve|
|[mesh](src/mesh.js) · [room](src/room.js) · [statue](src/statue.js)|Indexed surfaces, rotunda, water, railings and lantern bearer|
|[stone](src/stone.js) · [shadows](src/shadows.js)|Seeded texture and startup visibility bake|
|[surfaces](src/surfaces.js) · [render](src/render.js)|Material shaders, depth-aware glow, colour target and display stage|
|[panel](src/panel.js) · [style](style.css)|Rendering breakdown and shot navigation|

## Scope and credits

This is an independent visual study of the chamber in [*The King’s Surveyor*](https://store.steampowered.com/app/5292610/The_Kings_Surveyor/). The reference video comes from [Analog Dream Dev’s post on X](https://x.com/AnalogDreamDev/status/2135936225450316056).

The original footage and reference imagery belong to their respective owners. The local source video stays in the ignored `references/` folder. Only the comparison materials use frames from it. The game constructs the room and sculpture at runtime.

The clip does not show how the mechanism is activated. Direct lift control, riding and free flight are tools for exploring the reconstruction. The prototype covers this room and is silent. Both recordings are silent too. The keyboard recording uses browser key events and a fixed animation clock. See the [assessment](FIDELITY.md) for what was measured live.

Three.js r180 is included under its [MIT license](vendor/THREE-LICENSE.txt).
