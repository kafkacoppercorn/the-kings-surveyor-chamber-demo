# The King’s Surveyor · Fidelity assessment

[Play](Play.html) · [Compare stills](docs/gallery.html) · [Compare motion](docs/motion.mp4) · [Read the investigation](RETROSPECTIVE.md)

**Best match.** The hand, the gap in the moving rail and the stationary spillway give the ascent a consistent sense of rotation. The rising water cuts the same sequence of shapes through the arcade. The cold opening, warm lantern and fixed fine screen pattern survive movement.

**Largest gap.** The bearer is a new procedural sculpture. The face is softer, the sleeve broader and the folds more regular. In profile the shoulder and lantern diverge most clearly. The source also has sharper changes of value and less uniform highlights on the robe.

## What the recording establishes

The supplied `references/the-kings-surveyor-chamber.mp4` contains 2,109 video frames at 1920 × 1080 over 35.139583 seconds. The five hard cuts begin at frames 313, 551, 993, 1247 and 1903, counting from zero. These correspond to approximately 5.217, 9.183, 16.550, 20.783 and 31.717 seconds on a 60 Hz timeline. The overlap around 27.14–28.24 s is a dissolve. [The matched movie](docs/motion.mp4) displays the footage on the left and the rendered route on the right, each at 960 × 540. All five hard cuts land on the same frames in both halves. The 60 fps container lasts 35.15 s because it stores a whole final frame.

|Visible clue|Working explanation|Test and remaining uncertainty|
|---|---|---|
|Light and vertical streaks grow together during the first four seconds.|A gradual fade can reveal a separate falling sheet.|Slow the water in **Kindling**. We matched the onset by sampling blue values behind the lip. The original lighting and transparency model remain unknown.|
|The lamp and open palm hardly move in the ascending shot while the spill crosses the frame.|The camera shares a rotating reference frame with the figure.|Detach with Space during the ride. A separately animated camera could produce the same film. The channel passes at slightly different horizontal positions.|
|Two dark lobes straddle the diameter, then disappear.|Ten evenly spaced openings are submerged as a flat water surface rises.|Use **Scallops** and **Flood**, then run and reverse with E. The bay count is inferred. The true wall thickness and lens are unknown.|
|The rail opening and hand turn together. During the ebb the channel turns on screen.|A rotating central assembly and two overhead camera behaviours account for the reversal.|Compare **Flood** with **Ebb**. The wider lens preserves the channel at the edge, with too little inward reach.|
|The crest breaks into travelling arcs, while a pale patch stays by the hem.|Two layers of motion can share a flat water surface.|Toggle **Broken rings** separately from **Pool colour**. The original wake is less regular. Broad reflected colour and flecks stand in for optical reflection and refraction.|
|The same fine pattern crosses silhouettes and stone in every orientation tested.|A screen-aligned treatment survives changes to the 3D view.|At 4, 13, 17, 25 and 34 s the original green channel peaks at periods of 6 and 8 pixels. The internal resolution, filtering and display hardware cannot be inferred uniquely.|
|The room darkens toward the recesses. The underside of the mantle stays dark as it turns.|Static local shade plus a moving colour ramp and distance haze are sufficient for the major cues.|Toggle **Contact shade**, **Depth haze** and **Lantern light**. Our shadows are approximate. There are no dynamic room shadow maps or independent particle system. The visible spray is represented by the fall and wash.|

## Interaction and scope

The edit shows a lighting change, moving water, a rising and descending figure, a rotating fence, changing viewpoints, a forward approach and a downward look. It supplies no button prompt, visible switch, player body, inventory or unambiguous cause for the cycle. The replay reproduces those visible events and their cuts. Manual play gives direct control of the same machinery, including an optional ride and a free camera. The keyboard mapping, travel rate and ability to fly are reconstruction choices. The clip gives no basis for timing an original controller’s acceleration or latency.

The sculpture holds its pose. The individual motions that can be tracked are consistent with a rigid assembly. Free play keeps one continuous water level across reversals. The edited route can revisit different heights. A viewing camera can fly across a railing, with automatic clearance, and move above the gallery. The lower arcade is a boundary. The back of the figure, recesses and parts of the upper walk have little source coverage. The prototype stops at this room. Audio is omitted from this visual study and both recordings.

## Shot ledger

Each time opens the matching pair in the [gallery](docs/gallery.html). Both images have the same 16-by-9 framing and dimensions. **Y′** is the whole-frame mean of 0.2126 R + 0.7152 G + 0.0722 B on 8-bit RGB values. It measures the brightness of these saved captures. Similar means can hide major local differences. JPEG compression and resampling also affect the numbers.

|Time and view|Source Y′|Build Y′|Where to look|
|---|---:|---:|---|
|[00 · Dormant](docs/gallery.html#0)|43.9|51.4|The unlit mantle retains more midtones. The ceiling band is wider.|
|[04 · Kindling](docs/gallery.html#4)|75.2|69.3|Crown and spill align closely. The lamp is larger and the rim less golden.|
|[08 · Stair](docs/gallery.html#8)|73.1|78.9|The split fence and stair rhythm read clearly. The tread edges are cleaner and the hem a little lower.|
|[13 · Ascent](docs/gallery.html#13)|65.5|67.5|The lamp holds its position. The hand is smaller and the arched recesses differ in depth.|
|[17 · Scallops](docs/gallery.html#17)|56.8|61.1|The hand and gap agree on the turn. The channel lip stops short.|
|[20 · Flood](docs/gallery.html#20)|61.6|70.1|The waterline becomes round. The prototype has a brighter, thicker stone band.|
|[21 · Threshold](docs/gallery.html#21)|62.6|68.9|The sight line leads to the bearer. The outer openings appear narrower.|
|[25 · Spillway](docs/gallery.html#25)|68.1|71.3|The camera clears the channel and the rail turns into place. The wake is more regular.|
|[27 · Meeting](docs/gallery.html#27)|72.9|74.6|The warm centre sits under the dome. The rebuilt waist has a larger contiguous highlight.|
|[31 · Ebb](docs/gallery.html#31)|59.3|59.2|The opening stays uppermost as the channel moves right. The original lip extends farther inward.|
|[34 · Profile](docs/gallery.html#34)|70.9|70.3|The two parapets differ in colour. The cape is wider and the original face catches more light.|

## Live performance

Test host reported macOS 27.3, Apple M1 Pro (Virtual), arm64, 8 GiB. Headless browsers ran at device scale factor 1. The accelerated path reported ANGLE Metal on an Apple Paravirtual device. The default internal colour target was 640 × 360. The final display pass used the indicated viewport. The panel was closed.

[Measurement script](tools/measure.py) · Each browser session included an 800 ms warm-up. Each short sample covered at least 5.2 seconds. Stair kept the view stationary with water and grain running. Ascent started at 10 s and included the moving camera. Each result below gives **Stair / Ascent**.

|Browser and renderer|Viewport|Mean fps|Median interval, ms|95th percentile, ms|
|---|---|---:|---:|---:|
|Chrome 159.0.8154.113 · Metal|960 × 540|60.00 / 60.00|16.7 / 16.7|16.8 / 16.8|
|Chromium 161.0.8219.4 · Metal|1280 × 720|60.00 / 60.00|16.7 / 16.7|16.8 / 16.7|
|Chrome 159.0.8154.113 · Metal|1920 × 1080|60.00 / 60.00|16.7 / 16.7|16.7 / 16.8|
|Chromium 161.0.8219.4 · SwiftShader|960 × 540|24.35 / 23.50|33.4 / 33.4|50.1 / 50.1|

A **complete 1280 × 720 replay** in Chromium on Metal measured 2,108 animation intervals, 60.0 fps, 16.7 ms at the 95th percentile and 16.8 ms maximum. This includes the two-view dissolve. These figures measure browser callback delivery under a roughly 60 Hz cap. They exclude initial loading, recording and pixel readback. They cannot establish GPU headroom, physical display delivery or performance on another computer.

## Verification and limits

- Studied the full source duration using a real-time paced decode, successive frame sheets, enlarged timed views and adjacent-frame comparisons. Inspection was through extracted frames and timed browser samples. There was no human continuous-viewing or controller-feel test.
- Played the final videos at 1× in Chrome 159 and reviewed the timed samples. Browser playback reported 0 dropped frames of 2,109 for the pair and 4 of 1,680 for the keyboard run. A separate decoded-frame check covered every transition. See [playback](tools/playback.py) and [frame analysis](tools/evidence.py).
- The [28-second gameplay movie](docs/gameplay.mp4) starts with the opening light. From 4.12 s it uses scripted browser keyboard events, including independent movement, coupling, detaching and reversing. No camera positions were injected. Both movies use a stepped browser clock to avoid encoding delays affecting the motion. The recordings demonstrate behaviour, separate from the live timings above.
- Exercised movement, drag, replay, reverse, ride, all eleven views, saved return, moving preview, hold, freeze, slider memory and reset. The fifteen visual switches each changed a frozen capture and returned it to the same pixels. The sixteenth stopped only the water clock. Tests included the crown, rear drapery, guide post, rail crossing, parapet and flooding space under the channel.
- Verified direct file and HTTP entry in isolated Chromium, Playwright WebKit 27.2 and Firefox 162.0.1. Installed Chrome 159 also passed the panel and control test. Chromium reproduced all eleven served captures exactly from the packed file with networking disabled. WebKit and Firefox received shorter rendering and input checks. Branded Safari, mobile, gamepads and other physical GPUs were outside the test.
