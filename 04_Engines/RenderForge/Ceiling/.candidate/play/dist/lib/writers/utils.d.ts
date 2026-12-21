import type { SplatModel } from '../splat-model';
/**
 * The PLY header comment tagging a splat model, shared by the three PLY writers.
 *
 * @param model - The model to tag.
 * @returns The comment text (without the leading `comment `), or `null` for an untagged (`default`) scene.
 */
declare const splatModelComment: (model: SplatModel) => string | null;
/**
 * A scene's comments as PLY header lines, without model tags or a generator
 * line (see {@link producerComments}): the writer's own model tag decides the
 * model. A header line cannot hold a line break, so any (from a SOG meta.json,
 * say) becomes a space.
 *
 * @param comments - The scene's comments.
 * @returns The `comment ...` header lines.
 */
declare const plyCommentLines: (comments: readonly string[] | undefined) => string[];
/**
 * Emit a single `Writing`-group entry as `<filename> (<formatted size>)`.
 *
 * Lives here (rather than in `io/write/`) so the low-level I/O layer stays
 * decoupled from the logger / formatting code; only writer modules pull this
 * in alongside their renderer-aware output.
 *
 * @param filename - Display name for the written file.
 * @param bytes - Number of bytes written.
 */
declare const logWrittenFile: (filename: string, bytes: number) => void;
/**
 * Output filename of one frame of an image sequence: `<name>.NNNN<ext>`,
 * the frame number padded to at least four digits and to the width of the
 * last frame's.
 *
 * @param filename - The sequence's output filename.
 * @param frame - The frame number.
 * @param lastFrame - The last frame number of the sequence, which sets the padding.
 * @returns The frame's filename.
 */
declare const frameFilename: (filename: string, frame: number, lastFrame: number) => string;
export { frameFilename, logWrittenFile, plyCommentLines, splatModelComment };
