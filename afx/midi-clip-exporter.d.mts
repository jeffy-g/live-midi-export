/*!
// Copyright jeffy-g 2025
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
 * @file src/afx/midi-clip-exporter.mts
 * @description Concrete MidiClipExporter with support for extensible exporters
 */
import { ZedmeeZipEntryManager } from "./midi-builder.mjs";
import type { ILiveAlsReader } from "../io/live-als-reader.mts";
import type { TOptions, TExportMode, TExporterCallback } from "../types/index.mts";
/**
 * @class MidiClipExporter
 * @description Export midi clips from Ableton Live als/xml file.
 */
export declare class MidiClipExporter {
  /**
   * live als file name (not extension)
   * @type {string}
   */
  alsBasename: string;
  /**
   * MUST be:
   * ```
   * path.join(getOutputRoot(), this.alsBasename)
   * ```
   * @type {string}
   */
  outputDir: string;
  /**
   * @type {TExporterCallback[]}
   */
  private exporters;
  /**
   * Ableton Live als/xml reader instance.
   *
   * This is set by `setReader` method, and used in `exportMidiClips` method.
   * @type {ILiveAlsReader}
   */
  private reader;
  /**
   * default is `"files"`, which means write midi files to output directory.
   *
   * If you want to export midi files as zipped data, set this to `"pack"`.
   *
   * @type {TExportMode}
   * @date 2025/7/21 9:04:12
   */
  mode: TExportMode;
  /** @type {ZedmeeZipEntryManager=} */
  zipEntryManager?: ZedmeeZipEntryManager;
  /**
   * Set the als/xml reader instance.
   * @param {ILiveAlsReader} reader Reader instance for Ableton Live als/xml files.
   */
  constructor(reader?: ILiveAlsReader);
  /**
   * Set the als/xml reader instance.
   * @param {ILiveAlsReader} reader Reader instance for Ableton Live als/xml files.
   */
  setReader(reader: ILiveAlsReader): void;
  /**
   * Export all midi clips from the specified als/xml file.
   * @param {string} alsOrXmlPath Path to Ableton Live als/xml file.
   * @param {TOptions} options Export options.
   */
  exportMidiClips(alsOrXmlPath: string, options: TOptions): Promise<boolean>;
  /**
   * Add an exporter callback to the exporter list.
   *
   * @param {TExporterCallback} exporter Exporter callback function that will be called for each midi clip export.
   *   This allows for extensible export behavior, such as writing to different formats or logging.
   */
  addExporter(exporter: TExporterCallback): void;
  /**
   * Get zip file buffer from current zipEntryManager.
   * @returns {Promise<Uint8Array>} zip file buffer
   */
  getZipBuffer(): Promise<Uint8Array>;
  /**
   * @param {TOptions} options
   * @returns {IExportContext}
   */
  private createExportContext;
  /**
   * Export all midi clips in the Ableton Live als file currently loaded in this instance.
   *
   * @param {TAbletonAls} als parsed ALS object
   * @param {TOptions} options Export options object. This controls export behavior such as overwrite,
   *   output format, and other exporter-specific settings.
   */
  private exportAllMidiClips;
  /**
   * Write the merged MIDI file from the track infos.
   *
   * @param {TMidiTrackInfo[]} trackInfos Array of track information objects containing MIDI clip data.
   * @param {TempoEvent[]} alsGlobalTempoEvents Global tempo events extracted from the ALS file.
   * + The array of tempo events to process. (__`length > 0`__)
   * @param {TOptions} options MIDI builder options for configuring the export.
   */
  private writeMergedMidiFile;
  /**
   * Export all midi clips contained in a single midi track.
   *
   * @param {TMidiTrack} midiTrack The midi track object to export clips from.
   *   This should be a parsed Ableton Live midi track structure.
   * @param {TOptions} options Export options object. Controls export behavior for this track.
   * @param {TempoEvent[]} alsGlobalTempoEvents
   * @param {boolean} isMergeTracks
   * @param {TProcessMidiClipsCallbackEx=} cb
   * @returns {TMidiTrackInfo | void}
   */
  private exportTrack;
  /**
   * Write the midi clip map and tempo event data as JSON files for the current track.
   *
   * + CAVEAT: - **MUST apply `normalizeName(midiTrackName, midiTrack.Id)` to `sanitizedTrackName` before call**.
   *
   * @param {Record<string, unknown>} trackData Object containing all exported midi clip data for the track, keyed by clip name.
   * @param {string} sanitizedTrackName
   */
  private writeTrackJsonFile;
}
