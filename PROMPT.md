# From Footage to Playable Prototype

## Your mission

You are a senior graphics programmer, technical artist, and game developer. I’ve supplied video footage of a game. Study it in depth and recreate the experience shown as faithfully as possible as a playable browser prototype using Three.js.

Then write an illustrated technical retrospective in the style of a Game Developers Conference talk. Show me how the visual style works, what you discovered by trying to reproduce it, and how I can explore those discoveries in the running demo.

Use the footage as the visual reference and the boundary of the project. Build only as much of the world and its interactions as you need to make the sequence playable. Give the player real control, including the freedom to deviate from the recorded path.

## 1. Study the footage

Watch the entire video before writing game code. Extract representative frames with timestamps. Study sequences at normal speed and frame by frame, especially when the camera moves, the lighting changes, or the player interacts with the world.

Pay attention to the following details.

- Art direction, silhouettes, geometry, proportions, and scale
- Camera projection, framing, field of view, movement, and responsiveness
- Light direction, shadow softness, ambient occlusion, and reflections
- Materials, texture resolution, filtering, surface detail, and repetition
- Palette, luminance, contrast, color grading, and post-processing
- Fog, atmospheric depth, particles, and environmental motion
- Animation poses, timing, acceleration, and transitions
- Player movement, interactions, and visual feedback
- Small irregularities that give the game its character

Identify the few characteristics that contribute most to the look and feel. For each, record what you observed, your hypothesis about how it works, and what remains uncertain. Describe how you could test the hypothesis.

Choose a small set of timestamped shots and motion sequences that together cover the important visual conditions and interactions. Use these same examples throughout development to judge progress.

## 2. Research the techniques

Investigate the questions raised by the footage. Start with the ones most likely to change what you build.

Look for relevant developer interviews, technical breakdowns, GDC presentations, graphics programming articles, research papers, shader demonstrations, Three.js documentation, and public source code. Keep links and note which findings informed your decisions.

When several techniques could explain an effect, look for a visible clue that distinguishes them. If the footage is inconclusive, try a small experiment. Choose the simplest approach that holds up in motion and from the viewpoints available to the player.

Use custom shaders, rendering passes, procedural geometry, generated textures, or deliberate visual compromises wherever they improve the match. Preserve distinctive imperfections.

End each line of research when you have enough evidence to make and evaluate an implementation decision. Reopen it if a visible discrepancy gives you a specific reason to do so.

## 3. Build the playable prototype

Recreate the environment, camera behavior, movement, interactions, and visual effects shown in the footage. Establish scale, camera, and movement early so you can judge the artwork from the player’s perspective.

### Technical requirements

- Use Three.js and target modern desktop browsers.
- Provide straightforward local launch instructions and document the controls.
- Keep the project structure understandable and the prototype fully interactive.
- Aim for smooth real-time performance. Measure it on the available hardware and record the conditions.
- Keep normal gameplay free of unnecessary menus, interface elements, mechanics, and artistic embellishments.

### Interactive rendering breakdown

Build a developer panel that opens and closes with a documented keyboard shortcut. Hide it by default. Opening it should preserve the current viewpoint and scene state so I can compare changes in place.

- Give each major visual technique an independent on/off switch wherever practical. Choose the controls based on what actually defines this game’s appearance.
- Expose a few meaningful parameters for each relevant effect, such as fog density, shadow softness, palette strength, texture filtering, or vertex animation amplitude.
- Use clear labels and short explanations of what to look for. Explain dependencies when effects cannot be isolated cleanly.
- Include a one-click reset that restores the finished look without restarting the game or moving the camera.
- Let me revisit the representative camera views used in the comparison gallery and return to normal play.
- Make it easy to compare effects while the world is moving. Include a way to freeze and resume scene animation for still comparisons where useful.

Use the panel during development to isolate problems. In the retrospective, give readers a few specific experiments they can try in the demo.

## 4. Compare, evaluate, and refine

Run the prototype in a browser early and regularly. Capture screenshots and short gameplay recordings. Match the reference camera position, framing, motion, and aspect ratio as closely as possible.

Compare corresponding shots side by side at the same display size. Review motion sequences at normal speed as well as frame by frame. Check composition, scale, color, luminance, lighting, shading, spatial depth, texture detail, animation, timing, and atmosphere.

For each refinement pass, follow this process.

1. Identify the most noticeable remaining discrepancy and point to the shot or sequence where it appears.
2. Form a hypothesis about its cause and choose a change that tests it.
3. Capture the same view or movement again and compare the results.
4. Check other representative scenes for regressions. Keep changes that improve the overall experience.
5. Record what you learned. Save useful intermediate images and failed experiments for the article.

Play beyond the recorded route within the prototype’s scope. Check that the visual tricks survive changes in viewpoint and that movement and interactions feel coherent under direct control.

Test the developer panel, including the shortcut, effect switches, reset, comparison views, and return to gameplay. Verify that resetting restores the intended appearance and closing the panel returns input to the player.

## 5. Write the technical retrospective

Write a standalone illustrated Markdown article titled *How We Recreated [Game Title] in Three.js*. If the title is unknown, use a descriptive name for the scene.

Write for curious game developers, graphics programmers, and technical artists. Open with a striking comparison and a question the footage raised. Tell the story of the investigation through the most revealing experiments.

Cover the following questions where relevant.

- What makes the original visual style recognizable?
- Which apparently simple details were surprisingly difficult to reproduce?
- What clues in the footage led you to particular techniques?
- Which rendering tricks made the greatest perceptible difference?
- How do the shaders, lighting, materials, geometry, and animation work together?
- Which approaches failed, what did they look like, and what did you learn?
- Where did performance constraints influence the result?
- What could another developer reuse in a different game?
- What still differs from the reference, and why?

Use annotated screenshots, matched comparisons, diagrams, short excerpts from the actual implementation, and intermediate experiments. Show important effects enabled and disabled from the same viewpoint. Caption each comparison so readers know where to look. Connect the illustrations to named controls and camera views in the developer panel.

Distinguish documented facts about the original game from your observations, hypotheses, and implementation choices. Credit and link to sources beside the claims they support. Use relative paths for local illustrations and verify that they resolve.

Make the article engaging for someone who has never played the original game.

## 6. Work autonomously and know when to stop

Work in persistent mode through investigation, implementation, visual refinement, testing, and documentation. Make routine technical decisions independently. Ask for input only when a genuine blocker requires my decision or access to missing material.

Maintain a concise progress log with the current state, representative timestamps, decisions, experiments, remaining discrepancies, and next useful action. Use it to resume across sessions without repeating completed work.

### Version control and experimentation

Use Git liberally throughout development.

- Initialize a local Git repository if the project does not already have one.
- Commit meaningful changes frequently, including intermediate implementations, visual improvements, and technical experiments.
- Create checkpoints before attempting significant or potentially disruptive changes.
- Explore alternative approaches freely. When an experiment fails, use Git to return to a working state.
- Where practical, commit unsuccessful experiments and use `git revert` to undo them so the history preserves both the attempt and its outcome.
- Write descriptive commit messages explaining what changed, why it changed, and what you learned when relevant.
- Avoid squashing commits or rewriting development history.
- Never discard unrelated or pre-existing user changes.

Treat the Git history as a chronological record of the creative and technical process. Someone browsing it should be able to follow the evolution of the prototype, understand important decisions, and discover the experiments that shaped the final result.

Draw on this history when writing the technical retrospective.

### Definition of completion

Finish when all of the following are true.

- You have examined every significant visual characteristic and interaction shown in the footage.
- The prototype implements the observed interactions, with any omissions explained.
- You have verified the playable demo and interactive rendering breakdown in a browser.
- You have compared representative stills and motion sequences directly against the footage.
- You have resolved the substantial discrepancies you can realistically address and documented the remaining ones.
- The retrospective, gallery, recording, source code, and launch instructions are complete and accessible.

### Diminishing returns

Continue refining while you can identify a noticeable problem, a plausible improvement, and a way to verify the result. Prioritize differences a player would notice at normal viewing size and speed.

If two consecutive focused passes on the same issue produce no perceptible improvement, document the best result and move on. Revisit it only if new evidence suggests a materially different approach.

Once the completion criteria are met and no meaningful improvement remains, deliver the project and stop. Avoid speculative features, imperceptible adjustments, open-ended research, and optimization without a measured need.

If a genuine blocker prevents completion, finish all independent work and report exactly what remains unverified or unavailable. Never claim to have watched, run, measured, or compared something you could not inspect.

## 7. Final deliverables

1. **Playable prototype** with complete Three.js source code and required assets.
2. **Illustrated technical retrospective** in Markdown with its supporting images.
3. **Visual comparison gallery** with timestamped reference frames beside matched prototype captures.
4. **Gameplay recording** showing the finished prototype in motion under player control.
5. **README** with setup, launch instructions, controls, developer panel shortcut, and links to the other deliverables.
6. **Fidelity assessment** summarizing the strongest matches, remaining differences, performance observations, and any verification limits.
7. **Interactive rendering breakdown** integrated into the playable prototype, with effect controls, comparison views, and a reset to the finished look.

In your final response, lead with how to play the demo and open the rendering breakdown. Link to the deliverables and briefly summarize the most interesting discovery and the most noticeable remaining limitation.
