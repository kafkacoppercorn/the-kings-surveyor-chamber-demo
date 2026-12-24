# How We Recreated The King’s Surveyor in Three.js

![The original chamber and the Three.js reconstruction at four seconds, with a warm lantern against green arches.](docs/figures/kindling.jpg)

*04 s · Kindling. Footage on the left, live geometry on the right. Pick a point on the edge of the lantern. Now find the waterfall.*

**If the lantern barely moves while a waterfall crosses the room behind it, what are we standing on?**

That question took us further than a beautiful still of the statue could. Follow the lamp and you get a portrait. Follow the water and you get the architecture, the movement of the floor, even a way to count the arches you can’t see.

Our reference was a 35-second edited clip from *The King’s Surveyor*. Analog Dream Dev describes the game as a first-person exploration adventure. [The developer’s Steam page](https://store.steampowered.com/app/5292610/The_Kings_Surveyor/) gives that context. The measurements below come from the supplied video. The meshes, lighting, controls and guesses about what moves are ours. We had no original scene files or camera data.

[Open the chamber](Play.html) in a desktop browser. **B** opens the rendering breakdown. A linked view starts frozen. **C** follows the edit from there, **P** stops or resumes time and **R** starts over. Or keep the [two moving images side by side](docs/motion.mp4) as you read.

## The lamp makes a terrible tracking point

![A six-frame comparison of the spill crossing behind the lantern bearer at 9.5, 13 and 16 seconds.](docs/figures/sweep.jpg)

*Ascent. Read each row left to right. In the top row, the lip of the stone channel travels from the upper right to the left edge. The lamp hardly leaves its patch of screen. The bottom row is our reconstruction.*

A turntable under a fixed camera was a tempting explanation. But watch the open hand as well. You keep seeing about the same amount of palm. The shoulder stays in front of the same fold. Meanwhile the arcade sinks.

We tried treating three things as passengers on one mechanism. The sculpture, the short brass railing around it and the eye all rise and turn together. The spillway stays bolted to the wall. The changing overlap between those two groups does most of the work.

The key line in [the shot model](src/motion.js) is short enough to put on a slide.

```js
if(t<scallops)return pose(4.5,level+1.73,26.4,turn+45)
```

The four arguments are distance from the centre, eye height, pitch and angle around the room. Add 45 degrees to the figure’s angle and you keep seeing its three-quarter view. Mistime the turn and the face still looks right. The bridge gives the mistake away.

At 16 seconds our early version put the left parapet roughly 70 pixels away from its mark in a 480-pixel-wide comparison. Slowing the first part of the sweep and bringing the turn forward in the middle brought that error down to about 20. The only thing we had to track was the thing that stayed still **in the room**.

> **Try it in [Ascent](Play.html#shot=13).** Press B, choose **Play here**, then P, E and Space. You’re riding. Press Space again to let the figure turn away while you stay behind. The lift keeps moving.

## We counted the arches in the water

![First pass with a cylindrical figure and plain surfaces, beside the finished Stair view.](docs/figures/shape.jpg)

*08 s · Stair. The first figure was a stack of solids. Its lamp, crown and palm established three landmarks at different heights. The split rail gave us a fourth, much closer to the lens.*

There’s no person of known height here. We called the figure six units tall, fitted a perspective camera to those landmarks and checked it against the corners of the channel. The lower view makes the room look enormous. It gives a poor count of the openings around its perimeter.

Then the film looks straight down.

![Annotated overhead reference frames showing two openings, the pointing hand, the gap in the railing and the closed rim.](docs/figures/landmarks.jpg)

*17 s and 20 s · Scallops and Flood. Watch the dark bites along the left edge disappear. The channel stays at twelve o’clock while the hand swings from lower left to left.*

Our first drum had twelve bays. On a 960-pixel-wide reference frame, the centres of the two recesses on the left sit about 105 pixels above and below the horizontal diameter. The radius is roughly 350 pixels. That ratio, 0.30, is close to the sine of 18 degrees. With a pier on the diameter, two such angles give a 36-degree bay. Ten fit around the room.

That was a hypothesis we could build. We cut openings through a circular wall and raised a flat disc of water through them.

![Plan of ten bays with two 18-degree half angles. An elevation shows the water rising past the top of an arch.](docs/figures/section.png)

*The construction in [room.js](src/room.js). At 6.12 units the water is partway up the arch. At 7.89 it has passed the crown. Those are model heights used to reproduce the two shots.*

The useful consequence is easy to miss. **There is no animation of the pool outline.** At the lower height, a line of sight can reach water inside the arch. Above the opening, stone hides that part of the disc. Tilt the camera, drift sideways, go back down. The answer changes with the actual sight line.

![Twelve bays, ten with the wrong phase, and ten with the corrected pointing hand at 17 seconds.](docs/figures/bays.jpg)

*Three passes on Scallops. First count the recesses. Then compare the hand at the bottom of the middle image with the hand in the last one. The second correction was about 33 degrees of rotation. The rail gap confirmed its direction.*

The overhead view gave us a useful failure, too. The lip stopped short of its mark. We moved the camera up by 5.68 units and narrowed the vertical field of view from 66.5 to about 47 degrees. That flattened the perspective and brought the lip farther into the picture.

![The source, a rejected narrow overhead lens and the kept wider lens in Ebb.](docs/figures/lens.jpg)

*31 s · Ebb. Look at the right edge of the middle image. You can see where the water channel ends. In the footage it continues out of frame.*

One attractive shot had just made the set look like a model in the next. The trial lives in commit `dfeac2c`, followed by its reversal in `6aa2866`. We kept the wider lens and a curved lip. There’s still a difference in how far the channel reaches overhead.

## A fold needs a dark side

![Three successive versions of the figure showing initial swept shapes, overlapping panels and final shading.](docs/figures/carving.jpg)

*Kindling. Look under the bent arm, then down from the pointed waist. In the first carving the sleeve and skirt flow into a single red mass. By the last, narrow shadows separate them.*

We built the figure with sections swept along paths. A sleeve can start wide, collapse at the wrist and open into a turned-back edge. Curls and individual fingers use the same construction at a different scale. The spiral at the top owes its existence to about four seconds of overhead footage.

The important part of a pleat turned out to be its return, the narrow strip that bends back underneath the cloth. We could brighten the front of a panel all afternoon. Without a few dark pixels beside it, the colour just spread into the panel next door.

[Three.js’s custom geometry guide](https://threejs.org/manual/pages/custom-buffergeometry.html) describes how attributes travel together at each vertex. Our [mesh builder](src/mesh.js) adds two numbers to the usual position, normal and texture coordinates. One identifies the surface. The other carries local shade.

![Matched screenshots with Contact shade disabled and enabled.](docs/figures/shade.jpg)

*04 s · Contact shade. Switch between the two hems of the mantle, just above the forearm. The shadow beneath the cloth and the dark joins at the waist survive even after the display softens the image.*

Because everything on the sculpture turns together, the chin always shields the same bit of neck. We can calculate that relationship once. Matt Pharr and Simon Green describe precomputing how much of the surrounding environment a surface can see in [GPU Gems, chapter 17](https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-17-ambient-occlusion).

Our [small visibility bake](src/shadows.js) draws the carving into a 192 × 192 depth grid from each of 27 directions at startup. At every vertex, we compare its depth to the nearest surface seen from that direction. Accumulate a soft visibility score and fold it into the shade attribute. The arcade uses hand-set values. The control affects both.

There’s still a moving light to account for. We blend the smooth normal toward the triangle’s actual plane and use a colour ramp through plum, copper and straw. A little cool colour returns on planes facing away from the lamp.

```glsl
vec3 face=normalize(cross(dFdx(P),dFdy(P)));
vec3 n=normalize(mix(normalize(N),face,.62*facets));
```

That’s the start of [the carving shader](src/surfaces.js). **Cut planes** also changes how strongly we step the light into bands. Under **Run sequence**, look at the shoulder as the figure turns.

![Lamp off, halo off and finished lighting from the same frozen position.](docs/figures/lamp.jpg)

*Kindling. Left to right, the lamp is dark, the glass is lit without a halo, then the soft halo is restored. The difference between the last two is easiest to see on the hand.*

Initially we sampled brightness at the projected centre of the lamp. One bar of its own cage could land on that sample and wink the light out. We now compare depth there with the depth of the source. We allow a little room for fingers and bronze, and taper the glow when the viewer is looking down onto the lid. A pillar between you and the lamp can still hide it.

> **Try it in [Kindling](Play.html#shot=4).** Turn off **Lamp halo** and check the panes. Switch off **Contact shade** and check the waist. Click **Reset look**. Keeping the viewpoint fixed lets you separate two different reasons an edge might be hard to see.

## The most useful texture had four jobs

![The early channel, the final channel with Mortar and chips disabled, and the finished bridge with its distinct brick courses.](docs/figures/stone.jpg)

*21 s · Threshold. On the left, noisy highlights swallow the brick courses. In the middle, disabling Mortar & chips leaves the stains and the broad lighting. On the right, the joints lead the eye down the channel.*

A single [seeded 256 × 256 texture](src/stone.js) supplies variations in stone value, broad patches of damp, a smaller turbulent pattern and individual bright grains. We use nearest sampling for magnification and choose a mip level for distant surfaces. This exposed a problem. The thin line at the base of a stone was often the first thing to disappear.

We started drawing the joints again in the shader. Divide the coordinates by the block dimensions, offset every other row, then measure the distance to the nearest edge. Nudge that distance with a little of the texture. Now we could change the size of the vault stones without changing the size of the stains.

```glsl
cell.x+=.5*mod(floor(cell.y),2.);
vec2 edge=min(fract(cell),1.-fract(cell));
float mortar=min(edge.x*2.35,edge.y);
```

The same texture goes to work in the falling sheet. Read it on a long, narrow scale and scroll it vertically. Use one sample to bend the next column, discard the gaps and push the lightest streaks toward lavender.

![Spillway flow compared at Stair and Broken rings compared at Scallops, with the control off on the left of each row.](docs/figures/water.jpg)

*Top row, 08 s. The waterfall disappears but the pool keeps moving. Bottom row, 17 s. Removing the broken rings leaves the broader teal band in place. Each row uses one frozen instant.*

The opening took two tries. On a still at four seconds the water looked convincing. Played through, it popped on. We measured the blue channel in a narrow strip under the lip. In the source the values climbed gradually with the light. Our early version jumped from 44 to 90 out of 255 in four tenths of a second. Drawing the fall separately let its opacity rise from about 0.55 to 4 seconds while the masonry remained visible through it.

The other clue was at the hem. A pale curl stays put while broken arcs escape from it. Mark Finch’s [water chapter in GPU Gems](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models) separates large-scale motion from fine surface detail. Here the largest motion is the entire pool rising. The little motion only needs colour.

```glsl
float phase=fract((clock-7.36)/1.986);
float wavefront=1.59+1.57*phase+.046*sin(a*6.+clock)+.033*swirl;
```

Every two seconds or so the crest crosses the standing wash and spreads outward. We vary its width with the angle around the figure and fade it near the end. The inner wash has its own moving troughs. Before those gaps went in, the figure appeared to stand on a white plinth.

> **Try it in [Scallops](Play.html#shot=17).** Open B, press P to let the water run, then set **Water motion** to 0.25. Count how many arcs travel away from the hem. Switch **Broken rings** off. Now switch **Pool colour** off. Those are two separate scales of movement and colour.

## Count the lines before choosing a resolution

The little dots run across stone, water and bright glass. They stay aligned with the screen as the stairs slide past. We took the green channel of the original 1920 × 1080 frames and asked how often its brightness repeated along a row, then down a column.

![Two frequency plots for the green channel. Sharp peaks occur at 320 cycles horizontally and 135 vertically.](docs/figures/periods.png)

*04 s · The plots average the magnitudes of one-dimensional Fourier transforms across rows and columns. We’ve left out the lowest frequencies so that broad shapes in the picture don’t hide the peaks. [Reproduce the measurement](tools/evidence.py).*

We got the same peaks at 4, 13, 17, 25 and 34 seconds. Divide the frame dimensions by those frequencies. One cycle is **six pixels across and eight pixels down**.

That tells us the spacing of a visible pattern. It leaves the original game’s internal render resolution an open question. Alex’s [RetroEngine project](https://retrogameengine.com/) describes simulating the scan of an electron beam and the glow of phosphors. It gave us a useful way to think about the image on glass. The clip alone can’t identify the settings or even the exact pipeline that produced it.

In our version, [a Three.js render target](https://threejs.org/manual/pages/rendertargets.html) holds the room at 640 × 360 for a 16-by-9 window. We sample neighbouring colours, add the lamp halo, then apply the screen pattern in [a separate pass](src/render.js).

```glsl
vec2 cell=v*vec2(180.*size.x/size.y,135.);
vec3 phosphor=cos(6.283185*cell.x+vec3(-.84,0.,.84));
c*=1.+mask*.148*phosphor;
c*=1.+scan*.199*cos(6.283185*cell.y);
```

At that aspect ratio, 180 times the width-to-height ratio gives 320. The three shifted cosines tint alternating vertical stripes. The last line darkens and brightens horizontal bands. A small amount of moving grain follows.

![Enlarged lamp crops with vertical stripes absent, scan lines absent, low resolution disabled and everything enabled.](docs/figures/mask.png)

*Kindling. Identical crops from the 1280 × 720 browser view. Follow the curve of the handle across the last two images. Raising the scene resolution sharpens that curve while the grid stays exactly where it was.*

That separation was the most reusable technique in the project. Set the scene resolution by asking how many pixels a railing needs to survive a pan. Set the display pattern by measuring what stays still during the pan. You can experiment with both decisions in seconds.

## The cut that only existed in our version

![Two strips of six consecutive frames from the dissolve, before and after the outgoing camera was kept moving.](docs/figures/motion.jpg)

*Around 27.69 s, a 30 fps development recording. Look at the shoulder between images three and four in the top strip. The bottom strip shows the corrected overlap.*

We needed to know which camera the player should inherit during the dissolve. Choosing whichever had more weight was reasonable. Using that decision to swap the rendering order and change the outgoing pose put a tiny cut inside the transition.

In a 160 × 240 crop, the average change from one frame to the next spiked to 12.92 channel values on a scale of 255. We let both cameras finish their travel and kept the rendering order fixed. The same step measured 3.19. You can take control throughout.

There’s another time problem here. The clip revisits the mechanism from several heights. If you connect all of those heights in a single continuous simulation, the pool has to race backwards between shots. We gave the replay a timeline with five measured cuts. Free play instead integrates one continuous lift. **E** runs or reverses it. Nothing in the video identifies the original trigger, so that key is a way to explore the effect.

![A failed pass between the railings, followed by two off-path views of the stairs and the back of the mantle.](docs/figures/offpath.jpg)

*Left, a first keyboard run with the camera inside the brass rail. Centre and right, two views reached by leaving the route. The back of the mantle needed real folds once you could get behind it.*

The fastest way to find an illusion’s limit was to surrender control of the camera to the player. Descend directly over the crown and the first collision code pushed you sideways. Wait under the bridge and the pool could lift you straight through stone. The eye now stops above the head, clears narrow rails and slides out of the narrowing space under the channel.

## The cost of the picture

We dropped the colour target from 800 × 450 to 640 × 360, a 36% reduction in scene pixels. The softened edges suited the camera sweep. The visibility grids are temporary startup work. Only the dissolve asks for a second live view. The display pass still runs at the full canvas size.

In a virtual M1 Pro environment, hardware-accelerated Chromium delivered the full replay at 60.0 animation callbacks per second at 1280 × 720. Software rendering managed roughly 24 at 960 × 540. The [measurement notes](FIDELITY.md) distinguish those live results from the fixed-rate recordings.

![Final shot with the original profile against the arch openings, alongside the reconstructed profile.](docs/figures/profile.jpg)

*34 s · Profile. Follow the silhouette from the forehead down to the lamp, then compare the channel walls. Our cape is broader, the face softer and the far stone more regular.*

The largest remaining difference is the carving. In the footage a few hard changes of value tell you exactly where the cheek, hair and folded cloth meet. Our swept surfaces give the character a rounder outline. The mask can soften an edge that’s there. It can’t supply the missing shape.

If you take one experiment back to your own project, try this one. Pick a moving shot, fix the camera relative to the object that seems to stand still, and watch what happens to everything behind it. In this room that gave us a working lift. Counting the dark openings at the waterline gave us the walls.

[Play the chamber](Play.html) · [Compare all eleven shots](docs/gallery.html) · [Watch the keyboard run](docs/gameplay.mp4) · [Explore the code](src/main.js)
