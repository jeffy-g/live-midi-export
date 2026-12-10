/*!
// Copyright jeffy-g 2026
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
*/
/**
 * @file src/types/config.mts
 */
import type * as fflate from "fflate";
import type { TempoEvent, TMidiClipSummary, MetaTextEvent } from "./index.mts";
/**
 * Debug options for export process.
 *
 * ```ts
 * const debugOptions: DebugOptions = {
 *     dumpEvents: true,
 *     dumpMidiJson: false
 * };
 * ```
 */
export interface IDebugOptions {
  /**
   * Dump note and CC events to log.
   */
  dumpEvents?: TTruthy;
  /**
   * Dump Midi instance as JSON.
   */
  dumpMidiJson?: TTruthy;
  /**
   * Additional debug flags.
   * @type {Record<string, unknown>=}
   */
  [key: string]: unknown;
}
/**
 * MIDI clip export mode.
 *
 * - "origin": Preserve note/CC source times and derive length from occupied content.
 * - "clip": Export the resolved active clip timeline, including Loop brace repetition (default).
 */
export type TMidiClipExportMode = "origin" | "clip";
/**
 * Options for MIDI builder.
 *
 * This interface defines the options required for building a MIDI file,
 * including the application code name, pulses per quarter note (PPQ),
 * and various flags for applying tempo mapping and eliminating duplicate events.
 *
 * ```ts
 * const midiBuilderOptions: TMidiBuilderOptions = {
 *   liveAppCodeName: "Ableton Live 11.3.42",
 *   ppq: 1920,
 *   applyTempeeBurn: 1,
 *   eliminateEnvelopeEvents: 1,
 *   // eliminateTempoEvents: undefined // true or undefined
 * };
 * ```
 *
 * @see {@link TTruthy}
 */
export type TMidiBuilderOptions = {
  /**
   * Usually it's something like a string of `Ableton Live 11.3.42`
   *
   * NOTE: This member is **used by the API as a place holder** and does not need to be configured.
   *
   * @internal
   */
  liveAppCodeName?: string;
  /**
   * Pulses per quarter note.
   * @required
   */
  ppq: number;
  /**
   * Sampling frequency in hertz used to render linear and Bézier automation envelopes as MIDI events.
   *
   * Higher values produce denser Control Change, Pitch Bend, and Channel Pressure event streams. Ableton Live real-time playback
   * has been observed at 480Hz;
   *
   * LME defaults to 120Hz to balance event density and output size after MIDI 1.0 value quantization.
   *
   * The value must be greater than zero.
   *
   * @default 120
   * @date 2026/09/17 22:36:39
   */
  envelopeSamplingFrequency?: number;
  /**
   * If `TTruthy`, applies tempo mapping to notes/CC.
   */
  applyTempeeBurn?: TTruthy;
  /**
   * If `TTruthy`, eliminate duplicate CC events (same time, controller, value) that are consecutive.
   */
  eliminateEnvelopeEvents?: TTruthy;
  /**
   * If `TTruthy`, eliminate duplicate Tempo events (same time, bpm) that are consecutive.
   */
  eliminateTempoEvents?: TTruthy;
  /**
   * If `TTruthy`, merge tracks with the same name.
   *
   * This is useful for reducing the number of tracks in the MIDI file.
   */
  mergeTracks?: TTruthy;
  /**
   * MIDI export clip mode.
   * - "clip": Export the active clip range, including resolved Loop brace repetition (default).
   * - "origin": Preserve note/CC source times and derive length from occupied content.
   *
   * @since v1.17.31
   * @defaultValue "clip"
   */
  clipMode?: TMidiClipExportMode;
};
/**
 * Options for MIDI export.
 *
 * This type combines debug options and MIDI builder options into a single object.
 * It is used to configure the export process for MIDI clips.
 *
 * ```ts
 * const options: TOptions = {
 *     debugOptions: { dumpEvents: true },
 *     midiBuilderOptions: { ppq: 1920, applyTempeeBurn: 1 }
 * };
 * ```
 */
export type TOptions = {
  /**
   * Debug and dump options.
   */
  debugOptions?: IDebugOptions;
  /**
   * Options for MIDI building process.
   */
  midiBuilderOptions: TMidiBuilderOptions;
};
/**
 * @date 2026/09/29 02:16:18
 */
export type TMetaText<GProp extends string> = Omit<MetaTextEvent, "time"> & {
  [prop in GProp]: number;
};
/**
 * @date 2026/09/29 02:16:18
 */
export type TTimeProp = "ticks" | "time";
/**
 * @date 2026/09/29 00:42:16
 */
export interface IMetaTextEventsContainer<GTimeProp extends TTimeProp, GEvent extends TMetaText<GTimeProp> = TMetaText<GTimeProp>> {
  addTexts(textEvents: GEvent[]): void;
  /**
   * Maybe prop setter
   */
  songTitle?: string;
  /**
   * means track like
   */
  channel?: number;
}
export type TTrackTextContainer<GTimeProp extends TTimeProp = "time"> = IMetaTextEventsContainer<GTimeProp> & {
  channel: number;
};
/**
 * @data 2026/09/28 12:32:32
 */
export interface IMidiClipContainer {
  toArray(): Uint8Array;
  toJSON(): unknown;
  /**
   * usage for dump log etc
   * @date 2026/10/08 05:16:55
   */
  tempoAutomation: TempoEvent[];
}
/**
 * Interface for managing zipped MIDI file entries.
 *
 * This interface defines methods for adding MIDI files to a zip archive,
 * including handling the context and debug options.
 *
 * ```ts
 * const zipManager: IZedmeeZipEntryManager = {
 *   zipEntries: {},
 *   addEntry: (zipEntryPath, data) => {
 *     // ... add data to zipEntries
 *   },
 *   addMidiFileEntry: (midi, context, sanitizeClipName, debugOptions) => {
 *     // ... add data to zipEntries
 *   }
 * };
 * ```
 */
export interface IZedmeeZipEntryManager {
  zipEntries: fflate.AsyncZippable;
  addEntry: (zipEntryPath: string, data: Uint8Array | string) => void;
  addMidiFileEntry: (midi: IMidiClipContainer, context: IExportContext, sanitizeClipName: string) => boolean;
}
export type TExportMode = "files" | "pack";
/**
 * Context for MIDI clip export.
 *
 * This interface defines the environment and options for exporting a MIDI clip,
 * including output directories, ALS project name, and debug options.
 *
 * ```ts
 * const ctx: IExportContext = {
 *     alsBasename: "MySong",
 *     outputDir: "./out",
 *     subDir: "track1",
 *     midiBuilderOptions: { ppq: 1920, applyTempeeBurn: true },
 *     debugOptions: { dumpEvents: true }
 * };
 * ```
 */
export interface IExportContext extends TOptions {
  /**
   * ALS project base name.
   */
  alsBasename: string;
  /**
   * Output directory.
   */
  outputDir: string;
  /**
   * Sub-directory for this export.
   *
   * + maybe like this
   * ```
   * import { normalizeName } from "<modRoot>/afx/afx-utils.mjs";
   * normalizeName(midiTrackName, midiTrack.Id);
   * ```
   */
  subDir: string;
  /**
   * Export mode.
   * @date 2025/7/21 12:48:54
   */
  mode: TExportMode;
  /**
   * Zip entry manager for managing zipped MIDI files.
   *
   * **Must be set if `mode` is `"pack"`.**
   * @date 2025/7/21 12:48:54
   */
  zipEntryManager?: IZedmeeZipEntryManager;
}
/**
 * MIDI clip information extracted from Ableton Live's MidiClip object.
 *
 * This interface extends TMidiClipData and provides additional metadata for each MIDI clip,
 * including a unique identifier, the original clip name, and global tempo events.
 *
 * ```ts
 * let clipInfo: IMidiClipInfo;
 * clipInfo = {
 *   id: "clip-XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX",
 *   clipName: "Verse Synth",
 *   alsGlobalTempoEvents: [{ time: 0, bpm: 120 }]
 *   // ...other TMidiClipData properties
 * };
 * ```
 */
export interface IMidiClipInfo extends TMidiClipSummary {
  /**
   * ### Global tempo events applied to the MIDI clip.
   *
   * 📝 Usually contains ALS-wide tempo event data, calculated via **`adjustTimeOftempee`.**
   */
  alsGlobalTempoEvents: TempoEvent[];
  /**
   * @experimental
   */
  isPercussion?: true;
}
/**
 * @param clip - The clip info (notes, cc, etc)
 * @param context - Export environment context
 */
export type TExporterCallback = (clip: IMidiClipInfo, context: IExportContext) => void;
