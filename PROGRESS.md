# Chamber notebook

**Complete.** [Play](Play.html) · [Guide](README.md) · [Article](RETROSPECTIVE.md) · [Gallery](docs/gallery.html) · [Evidence and limitations](FIDELITY.md)

The 35.14-second source is an edited sequence, 2,109 frames at 1920 × 1080. The private source file stays under `references/`. The reconstruction is generated at runtime. There is no visible explanation for triggering the cycle. E, Space and free flight are our controls. The prototype and both movies are silent.

## Comparison anchors

|Time|Observation and decision|
|---|---|
|0, 4 s|Cold mantle becomes gold. Sampled the blue channel behind the fall. Its gradual arrival needed a transparent sheet. Screen repeats every 6 × 8 pixels at source size.|
|8 s|Split foreground fence and descending steps. The first scale model used a six-unit figure. Frames at 5.3 and 9.1 revealed short radial returns to the rail.|
|9.18–16.55 s, especially 13|The hand holds its pose while the spill sweeps left. Keep the eye on the moving assembly and fit the turn to the stationary lip.|
|17, 20 s|Twin recesses spaced about 18° from the diameter suggest ten bays. The water cuts through actual arches. The hand and brass opening constrain the rotation.|
|21, 25, 27 s|Approach on a fixed channel, sculpture turning into view. Preserve staggered masonry and unequal lighting on the parapets.|
|27.14–28.24, 31, 34 s|Two-camera dissolve, overhead ebb, then a separate profile descent. Keep the dominant camera for takeover.|

## Decisions in the local history

- `5147e2b`–`8826e06` · Blockout, first swept carving, surface and display passes. Mipmaps swallowed joints. Drawing them analytically restored the courses. Bake local visibility once from 27 directions.
- `67ee9f2`–`739353c` · Replace twelve bays with ten, curve the arcade and roll the pleat edges under. Lamp brightness could wink behind its own cage. Depth with a small allowance worked better.
- `83dc467`–`c75fa93` · Test the 360-line colour target. A live encoder slowed the observed ascent. Use a controlled animation clock for matched motion and time live frames separately. Retime the channel sweep and curve its lip.
- `dfeac2c` and `6aa2866` · The narrower overhead lens exposed the far end of the channel. Reverted. Keep 66.5°.
- `62ba4cc`–`8e904a5` · Separate the standing wash and travelling crest. Clear the brass rail, fold the back cloth, advance the overhead phase 33°, adjust vault and lamp colour. Continuing both cameras through the dissolve removed a jump at 27.69.
- `9fba7f3`–`fe8de23` · Run the sequence under the panel. Keyboard tests found sudden position changes at the crown, under the bridge and over its walls. Added clearance and tested the same inputs again. Package direct disk play.
- `3a765d5`–`522907a` · Gallery, frame alignment and two recordings. All five hard cuts match at frames 313, 551, 993, 1247 and 1903.
- `c9d9712`–`eb01793` · Verify the three browser engines, measurements, annotated figures, written assessment and reading editions.

## Final checks

A clean export without the original video passed the offline, gallery, controls, shot, timing, document and video decoding checks. All eleven disk captures matched the HTTP build. All sixteen switches, saved return, moving preview and reset passed. Chromium on virtual Apple Metal delivered 60.0 fps over the full 720p route. SwiftShader managed about 24 fps at 540p.

The face and fabric remain smoother than the reference. The overhead channel is short and the foam more regular. No open implementation step remains. If the source changes, [rebuild and recheck](tools/README.md) the disk edition before comparing it.
