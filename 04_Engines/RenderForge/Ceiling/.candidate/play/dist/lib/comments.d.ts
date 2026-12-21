import type { ChunkSource } from './chunk';
declare const MODE_COMMENT_KEY = "splatrendermode: ";
declare const AA_COMMENT_KEY = "postshot.anti_aliasing=";
/**
 * The producer comments a scene carries: all but the PLY model tags (read into
 * the model, and written back from it) and splat-transform's own generator line
 * (written afresh). Applied when reading a PLY and again when writing one, so a
 * round trip does not repeat them and a comment from elsewhere (a SOG meta.json,
 * say) cannot override the scene's model.
 *
 * @param comments - Comments, without a leading `comment `.
 * @returns The comments to keep.
 */
declare const producerComments: (comments: readonly string[]) => string[];
/**
 * The same source with `meta.comments` replaced (or removed when `comments` is
 * undefined or empty). Reads are untouched.
 *
 * @param source - The source.
 * @param comments - The producer comments to attach.
 * @returns A source carrying `comments`.
 */
declare const withComments: (source: ChunkSource, comments: readonly string[] | undefined) => ChunkSource;
/**
 * The comments of a combined scene: kept when every input carries the same
 * comments (or none), dropped with a warning when they disagree.
 *
 * @param sources - The sources being combined.
 * @returns The agreed comments, or undefined.
 */
declare const resolveComments: (sources: readonly ChunkSource[]) => readonly string[] | undefined;
export { AA_COMMENT_KEY, MODE_COMMENT_KEY, producerComments, withComments, resolveComments };
