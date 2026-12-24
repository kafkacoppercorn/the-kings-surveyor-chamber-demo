# Chamber notebook

## Reference pass
35.14 s, 1920 × 1080. Reviewed full duration via timed decode at source rate and consecutive frame sheets, plus enlarged stills. RGB frame differences locate cuts at 5.22, 9.18, 16.55, 20.78 and 31.72 s. Dissolve around 27–28 s. No visible HUD, player body, input cues or explicit mechanism for triggering the cycle. No attempt to infer music or reproduce audio.

|Shots (s)|Evidence and working model|Test / unknown|
|---|---|---|
|0, 4|Cool shadow abruptly gives way to slow gold wash, spill appears before full lantern brightness. Grid crosses silhouette.|Match ramp and screen-space dot spacing. Exact light sources unclear.|
|8|Steps disappear into teal, split fence in front, slim spill behind. Little reflection.|Try thresholded foam and procedural mottling. Check thin bars in motion.|
|13|Statue stays almost still as spill sweeps right to left and arches sink.|Parent eye to a rotating lift. Compare spill crossing time.|
|17, 20|Scalloped rim turns circular. Rail opening rotates with figure.|Keep bridge fixed, intersect water with actual arches. Check overhead radii.|
|21, 25, 27|Dolly down channel while statue turns to meet us. Dome brightens.|Fit perspective against parapets. Edit may change time or lens.|
|31, 34|After dissolve the chamber turns under an apparently stationary figure, then eye looks down as it descends.|Reverse lift, rotate overhead camera, constrain bridge view. Check against final profile.|

Research: [developer's CRT study](https://retrogameengine.com/) suggests treating the display as a separate stage. [Three geometry](https://threejs.org/manual/pages/custom-buffergeometry.html) for indexed surface construction. [GPU Gems](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models) for separating water detail from large motion. None specifies the clip's actual shaders.
Next: fit the room and camera, build a playable blockout. Three r180 vendored for offline launch.

## Blockout · 5147e2b
Fit a 6-unit figure to crown, lamp, palm and bridge corners using least squares. First offscreen image in docs/studies/structure.png. Mac display initialization stalled on three browser engines. After a workspace restart Chromium 161 launched successfully with SwiftShader. Captured 4 and 8 s, consistent with offscreen. Overhead spillway reaches too little into the frame, scallops too small. Next, sculpt the figure before finalizing composition.

## First carving
Reference 04 has a diagonally wrapped sleeve and a gaze lowered toward the lamp. The first mesh holds the pose but the sleeve and hair are bulky. Broad red shadows merge the pleats. Test sculpted returns and local occlusion against views 04, 13 and 27.

## First shader pass
The source frame at 4 s has clear frequency peaks at 6 screen pixels horizontally and 8 vertically. Decouple the 320 × 135 mask from the 800 × 450 colour buffer. Initial glow flattens the hand and mantle, wide noise overwhelms the brick bond, especially on the bridge. Next: restore joints, cool stone and shrink glow.

## Separation pass
Redrawing staggered joints in the shader instead of relying on the mip chain restored the channel courses in 21. Tighter glare restores fingers. Retain. Arcade still too dark and olive. The lip now ends too close to the eye in 21, face points up, skirt has little relief.

## Depth bake
Twenty-seven local visibility maps calculated at startup carve the underside of the mantle and hair without per-frame shadow costs. Lowering the head and tapering the curls brought 04 closer. Waist point is too low, and long panels still merge. Keep the bake, revisit the cut of the robe after lighting the room.

## Ten bays
17 s shows two scallops either side of the horizontal diameter with centres about ±105 px from it at a radius near 350 px (960-wide image). Try sin(18°), hence ten bays. Better arch spacing from 34 as well. Keep. Polygonal rim at 20, arches still look shallow, bridge hidden a beat too late at 13.

## Depth and colour
Curved the arcade, added a recessed band and repeated arches on the rear drum, a second lintel and water colour on the treads. Compare the 21 and 34 vault, which were too warm. The broad upper shadow now depends on distance. 08 lost some step contrast in the first bounce test, so reduced its strength. Next: restore the asymmetric shoulder seam and waist, then test the cycle in motion.

## Rendering panel and takeover
B holds the shot and mechanical travel while the water and grain continue. P freezes those too. Eleven views, return to saved position, Play here, R/C and free observer, coupled travel on Space and bidirectional travel on E. Chromium UI pass exercised all checkboxes, restored identical pixels at frozen 04, and verified drag, reverse and ride. Next: use the panel to isolate the missing fold contrast, then verify timing and manual travel.

## Drapery
The visibility bake alone did not rescue the pale, smooth skirt. Rolled each panel back on itself, shortened the outer pair, raised the point of the waist and cut a lower mantle. Saved the bright intermediate. The direction is closer, but the copper hue is too uniform and the emitted light can wink behind a bar of its own cage.

## Depth-aware glow and timing
Replace the single brightness sample with a linearized depth comparison that tolerates the cage. A 5.2 s rAF sample per shot in Chromium 161 on SwiftShader returned 23.12/25.11 fps for Stair/Ascent at 960 × 540 and 17.01/12.15 at 1280 × 720. Metal on Apple Paravirtual delivered 60.0/60.0 at 1280 × 720 before the depth change. Measure the finished version again. Next: test coarser sampling and compare temporal stability.

## Motion review, first recording
Tested a 360-line colour target. The softer edges suit the reference and the mask remains independent. Live WebM of 9.2–16.5 delivered 369 frames over 7.30 s, but the simulation advanced 6.52 s during capture. Reviewed matched frames separately at 9.3, 11, 13, 14.5 and 16. The channel exits too late even at matching times. The final pitch is also too steep near 32. Next: retime those keys and capture with a controlled browser frame clock to isolate encoder delays.

## Motion fit
Separate each edit so no frame interpolates between unrelated water levels. 09–16 now starts slower and ends faster. At 16 the left parapet is within about 20 display pixels at 480 wide (previously ~70). Added live double rendering during the 27.14–28.24 dissolve. In 32, the side wall position agrees but the channel ends too high in the frame. Test the concave lip seen from above.

## Channel lip
Curving the lip left the parapets in place and opened up the foot of the statue in the 32 s view. Retain the curve. It leaves the top-down lip a little short. In the last view the prototype loses the lantern side of the silhouette to dark copper. The dome over Meeting has a bright distracting pinwheel. Next: test the upper lighting and contrast in the panel.

## Lens and wake
dfeac2c moved back and narrowed the lens. 6aa2866 reverted it after 31 exposed the end of the trough and the head shrank. The footage at 16.65–19.4 shows the same bright fragments expanding and vanishing while the hem remains agitated. Use an approximately two-second broken crest and separate thresholded wash. Reduce the dome's polar aliasing, add soft top fill for the crown.

## Off-path travel
The first keyboard-only ride passed through the brass bars and the return stopped the water immediately. Added a clearance ramp around each rail, kept the flow through most of the descent, then recorded the whole route at 15 and 30 fps. It now reaches the walkway and returns without a cut. Next: check rear and lateral views, run individual switch comparisons and record final moving pairs.

## Rear inspection
A lateral view revealed a straight open rim across the shoulders. Gathered the back into the mantle, added the spiral visible on the crown and adjusted the light on the face. Rechecked 04, 08, 13, 27, 31 and 34. In the overhead rise the fingertips lag the source by about 33 degrees. Check this against the moving rail gap.

## Overhead phase and reflection
Advancing the rising shot about 33 degrees puts both rail and fingertips in position at 17 and 20. The descending camera keeps the opening at the top. Dimmed the halo looking down on the lamp's metal lid, confined flecks to the edges of a soft pool reflection. Checked 08, 17, 20, 25, 29 and 31. The 08 torso is still too bright and the foreground rail stops short.

## Foreground rails and individual controls
The 5.3 and 9.1 frames show short returns at the ends of the stair fences. Added them at estimated radial distances, reduced tread bounce and compared the lamp at 0.70 and 1.00 in Stair. The controls suggested keeping a bright source and cooling the stone seen from above. tools/effects.py exercised 15 pixel changes and exact restorations, plus independent pause of the water clock. Recheck after the last changes.

## Wall light
Profile showed identical left and right channel walls and a low vault line. Keep the two parapets in different light, raise the spring of the vault from 12.33 to 13.15 and warm the stone beside the low lintels. A taller 13.63 trial exposed too much wall from the bottom. Rechecked 00, 04, 08, 13, 21, 25, 27 and 34. At 21 the visible side openings are still smaller. No further change to the arch layout without a better constraint.

## Motion review, second recording
At 10 samples/s the blue channel behind the falling water in the source ramped up over the whole lamp fade. In the first render it jumped from 44 to 90 in 0.4 s. Split out a translucent curtain. In the 30 fps overlap, three frames before and after the midpoint showed a shift in the outgoing camera. Kept the two renders in fixed order with uninterrupted travel. Mean absolute change per channel in the central 160 × 240 pixels at the switch fell from 12.92 to 3.19 out of 255. See jerk.jpg and smooth.jpg. Next: break up the pale wash in Stair and Spillway, check panel motion and test free movement limits.

## Hem
At 25 the bright foam looked like a solid plinth. Reused the moving crest field to open troughs in it and narrowed the pale part. 05.3, 08, 09.1, 17, 25 and 32 retain the broken outer wave. The hem still reads as a tidier ellipse than in the source.

## Motion in the panel
Run sequence follows the edit while switches are accessible. Hold view retains water motion, Freeze stops both clocks. Extended the real-browser controls check to change Contact shade during the moving 13 s shot, hold the eye, reset, then recover the original frozen 04 pixels. Passed. C now clears old ride and motor state.

## Collision checks away from the tour
tools/travel.py found 1.984, 1.168 and 0.850 unit jumps in a 50 ms step above the crown, under the channel and crossing a parapet. Added crown clearance, a lateral escape under the rising deck and a slope on the rail. Same inputs now peak at 0.128, 0.160 and 0.196. Tested the guide post too, originally within 0.076 units of the eye. Use the actual lintel dimensions for clearance. Next: package the offline page, film the finished run and measure the browser.

## Offline entry
Play.html embeds the source modules, CSS and Three.js license. A #shot=13 link opens the frozen Ascent. Rebuilt with tools/pack.py, disconnected the browser and matched all 11 captures byte-for-byte against the HTTP build. Disk index redirect, default motion and B passed.

## Gallery and recordings
All eleven 960 × 540 gallery images come from the offline build. Checked thumbnails, navigation, wipe extremes, four window widths and launching Kindling from disk. Recorded 28 seconds of browser keyboard events including the crossing and return, plus the 35.15 s reference/route pair. Delaying the look down until clear of the upper rail kept the head in frame. Video time advances in exact 1/60 s steps to isolate encoding overhead. Movie frame rates are separate from live performance.

## Frame numbers
Comparing the encoded halves revealed one-frame slips at three edit points. Use the first displayed frame of each cut. tools/evidence.py detects [313, 551, 993, 1247, 1903] on both sides. Chrome 159 played the final pair at 1× and produced 35 timed visual samples with 0 of 2,109 frames dropped. Keyboard movie playback produced 28 samples with 4 of 1,680 dropped. Checked all samples. The native green-channel spectrum repeats at 6 × 8 pixels at all five tested times, even overhead.

## Final live measurements
On the virtual M1 Pro with ANGLE Metal, Chromium 161 measured 60.0 fps over the full 1280 × 720 replay (2,108 rAF intervals, p95 16.7 ms). Chrome 159 also reached 60.0 in both short samples at 960 and 1920 wide. SwiftShader at 960 returned 24.35 and 23.50. WebKit 27.2 and Firefox 162.0.1 also rendered and took input from disk and localhost. Rechecked offline equivalence, all effect changes, slider, keys and travel. Next: finish the illustrated article and assessment and validate the links.
