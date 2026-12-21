# WHITEOUT Arc / Windup

Private isolated follow-up to Whiteout-Arc. The left hand rotates back past the left edge, with the reversal out of view. It re-enters higher, then continues through the lowered last carry pose and the same three open-hand poses. G in the desktop build or a left tap on touch triggers the animation. Throw.mp4 shows real-time playback followed by a quarter-speed replay.

This is a timing and placement change to the existing artwork. The glove, ball, and glow move together. The render test isolates the active throw sleeve and glow in the standalone build and reads back actual pixels. At a 60 Hz simulation step, the entire layer clears the screen for eight frames at 960 × 540 and six frames at 844 × 390, 1152 × 540, and 1280 × 360. See proof/visibility.json and proof/windup.jpg. These are sampled animation intervals, not hardware frame rates.

Comparison to Arc shows that frame 187 differs only in motion blur exposure by less than 0.00001 screen heights. Grip records match exactly from frame 188 through recovery. The ball separates at 189 and the normal pose returns at 200. The preceding version stays intact. The art lock applies to the previous source imagery and studio approval stage. Review the new timing in the new playable. Tests use offline Chrome and emulated touch. No physical phone test or publication. See README.md for reproduction.
