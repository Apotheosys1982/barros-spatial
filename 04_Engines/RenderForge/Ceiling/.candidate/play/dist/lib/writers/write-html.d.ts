import type { ExperienceSettings } from '@playcanvas/supersplat-viewer/settings';
import type { DataTable } from '../data-table';
import type { FileSystem } from '../io/write';
import type { SplatModel } from '../splat-model';
import type { DeviceCreator } from '../types';
type WriteHtmlOptions = {
    filename: string;
    dataTable: DataTable;
    /** Splat model to tag the embedded SOG with. Default `default` (untagged). */
    model?: SplatModel;
    viewerSettingsJson?: ExperienceSettings;
    bundle: boolean;
    iterations: number;
    /** SH palette colour error target in 8-bit levels, passed to the SOG writer. */
    colorError?: number;
    /** Lossless WebP compression effort, 0–9. Omit to use the default WebP encoder. */
    webpEffort?: number;
    createDevice?: DeviceCreator;
};
/**
 * Writes Gaussian splat data as a self-contained HTML viewer.
 *
 * Creates an interactive 3D viewer that can be opened directly in a browser.
 * Uses the PlayCanvas SuperSplat viewer for rendering.
 *
 * @param options - Options including filename, data, and viewer settings.
 * @param fs - File system for writing output files.
 * @ignore
 */
declare const writeHtml: (options: WriteHtmlOptions, fs: FileSystem) => Promise<void>;
export { writeHtml };
