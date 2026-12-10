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
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r = c < 3 ? target : desc === null ? (desc = Object.getOwnPropertyDescriptor(target, key)) : desc,
      d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if ((d = decorators[i])) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
import { exportLog, isLoggable, isIOEnable } from "../lib/core/logger.mjs";
import { writeMidiFromAlsObject } from "./midi-exporter.mjs";
import { buildMergedMidiFromAlsTracks } from "./midi-exporter.mjs";
import { ZedmeeZipEntryManager } from "./midi-builder.mjs";
import { extractGlobalTempoEvents } from "../lib/tempee/index.mjs";
import { ufs, getOutputRoot, selectFromEnv, performanceNow, stringify, fstringify, excludeStringifyReplacer } from "../lib/core/utils.mjs";
import { ufsWriteFile } from "../io/index.mjs";
import { forceClipMode, normalizeName, processMidiTrack } from "./afx-utils.mjs";
import { getMidiTracks } from "../lib/ableton/als-path.mjs";
import inspects, { /* enter, */ enterTimestamp, time } from "../debug/inspect.mjs";
/**
 * @import { ILiveAlsReader } from "../io/live-als-reader.mts";
 * @import { TProcessMidiClipsCallbackEx } from "./afx-utils.mts";
 * @import {
 *   TempoEvent,
 *   TMidiTrackInfo,
 *   TOptions, TExportMode,
 *   TAbletonAls, TMidiTrack,
 *   TExporterCallback, IExportContext,
 * } from "../types/index.mts";
 */
/** Module vars */
const CLIP_MAP_FILE_SUFFIX = "-clip-map.json";
let zipCounter = 0;
/**
 * Write the ALS tempo data to a JSON file or zip entry.
 *
 * @param {string} alsBasename - The base name of the ALS file (without extension).
 * @param {string} outputDir - The output directory where the tempo data will be written.
 *   NOTE: If `mgr` is provided, this is not used.
 * @param {TempoEvent[]} alsGlobalTempoEvents - Array of global tempo events to be written.
 * @param {UWrap<ZedmeeZipEntryManager>} mgr - Optional zip entry manager for zipping the data.
 */
function writeAlsTempoData(alsBasename, outputDir, alsGlobalTempoEvents, mgr) {
  if (disableWrite) return;
  let logMsg;
  let tempoPath;
  const tempoJsonString = fstringify(alsGlobalTempoEvents);
  if (mgr) {
    tempoPath = `${alsBasename}-tempo.json`;
    mgr.addEntry(tempoPath, tempoJsonString);
    if (isIOEnable) logMsg = `| > 🎫  Add tempo data to Zip Entry: ${tempoPath}`;
  } else {
    tempoPath = `${outputDir}/${alsBasename}-tempo.json`;
    ufsWriteFile(tempoPath, tempoJsonString, `🐛 ufs::writeJSON - ${tempoPath}`, "utf8", { retries: 1 });
    if (isIOEnable) logMsg = `| > 🎫 Export tempo data: ${tempoPath}`;
  }
  isIOEnable && exportLog(logMsg);
}
/**
 * @param {TExporterCallback[]} exporters
 * @param {TempoEvent[]} alsGlobalTempoEvents
 * @param {IExportContext} exportCtx
 * @returns {TProcessMidiClipsCallbackEx}
 */
const emitProcessMidiClipsCallback = (exporters, alsGlobalTempoEvents, exportCtx) => {
  let isPercussion = false;
  const callback = /** @type {TProcessMidiClipsCallbackEx} */ (
    (result) => {
      const clipInfo = {
        ...result,
        alsGlobalTempoEvents,
      };
      if (isPercussion) clipInfo.isPercussion = true;
      for (const fnExport of exporters) {
        fnExport(clipInfo, exportCtx);
      }
    }
  );
  callback.updateSubDir = (sanitizedTrackName) => {
    exportCtx.subDir = sanitizedTrackName;
  };
  callback.setIsPercussion = (is) => {
    isPercussion = is;
  };
  return callback;
};
const useExporter = writeMidiFromAlsObject;
const useMergedMidiBuilder = buildMergedMidiFromAlsTracks;
/**
 * @date 2026/10/04 21:40:45
 */
const disableWrite = selectFromEnv("LME_NOWRITE_EXPORT", (selected) => !!selected);
/**
 * @class MidiClipExporter
 * @description Export midi clips from Ableton Live als/xml file.
 */
let MidiClipExporter = class MidiClipExporter {
  /**
   * live als file name (not extension)
   * @type {string}
   */
  // @ts-expect-error
  alsBasename;
  /**
   * MUST be:
   * ```
   * path.join(getOutputRoot(), this.alsBasename)
   * ```
   * @type {string}
   */
  // @ts-expect-error
  outputDir;
  /**
   * @type {TExporterCallback[]}
   */
  exporters = [useExporter];
  /**
   * Ableton Live als/xml reader instance.
   *
   * This is set by `setReader` method, and used in `exportMidiClips` method.
   * @type {ILiveAlsReader}
   */
  // @ts-expect-error
  reader;
  /**
   * default is `"files"`, which means write midi files to output directory.
   *
   * If you want to export midi files as zipped data, set this to `"pack"`.
   *
   * @type {TExportMode}
   * @date 2025/7/21 9:04:12
   */
  mode = "files";
  /** @type {ZedmeeZipEntryManager=} */
  zipEntryManager;
  /**
   * Set the als/xml reader instance.
   * @param {ILiveAlsReader} reader Reader instance for Ableton Live als/xml files.
   */
  constructor(reader) {
    if (reader) {
      this.setReader(reader);
    }
  }
  /**
   * Set the als/xml reader instance.
   * @param {ILiveAlsReader} reader Reader instance for Ableton Live als/xml files.
   */
  setReader(reader) {
    this.reader = reader;
  }
  /**
   * Export all midi clips from the specified als/xml file.
   * @param {string} alsOrXmlPath Path to Ableton Live als/xml file.
   * @param {TOptions} options Export options.
   */
  async exportMidiClips(alsOrXmlPath, options) {
    forceClipMode(options);
    try {
      const alsBasename = ufs.basename(alsOrXmlPath, ufs.extname(alsOrXmlPath));
      let outputDirectory = getOutputRoot();
      let zipper;
      if (this.mode === "pack") {
        zipper = new ZedmeeZipEntryManager();
      } else {
        outputDirectory += `/${alsBasename}`;
      }
      this.alsBasename = alsBasename;
      this.outputDir = outputDirectory;
      this.zipEntryManager = zipper;
      const als = await this.reader.parse(alsOrXmlPath);
      this.exportAllMidiClips(als, options);
      return true;
    } catch (/** @type {any} */ e) {
      console.error(`Error exporting: ${alsOrXmlPath}`);
      console.error(e.stack || e.message);
      return false;
    }
  }
  /**
   * Add an exporter callback to the exporter list.
   *
   * @param {TExporterCallback} exporter Exporter callback function that will be called for each midi clip export.
   *   This allows for extensible export behavior, such as writing to different formats or logging.
   */
  addExporter(exporter) {
    this.exporters.push(exporter);
  }
  /**
   * Get zip file buffer from current zipEntryManager.
   * @returns {Promise<Uint8Array>} zip file buffer
   */
  async getZipBuffer() {
    if (!this.zipEntryManager) throw new Error("zipEntryManager is not initialized.");
    const fflate = await getZipper();
    return new Promise((resolve, reject) => {
      const tag = `[fflate.zip-${zipCounter++}]`;
      const now = performanceNow();
      fflate.zip(/** @type {ZedmeeZipEntryManager} */ (this.zipEntryManager).zipEntries, (err, zipData) => {
        const span = performanceNow() - now;
        isLoggable() && exportLog(`| > ✨  ${tag}: ${span.toFixed(4)}`);
        if (err) {
          console.error("Error creating zip file:", err);
          return reject(err);
        }
        resolve(zipData);
      });
    });
  }
  /**
   * @param {TOptions} options
   * @returns {IExportContext}
   */
  createExportContext(options) {
    return {
      debugOptions: options.debugOptions,
      midiBuilderOptions: options.midiBuilderOptions,
      outputDir: this.outputDir,
      alsBasename: this.alsBasename,
      subDir: "",
      mode: this.mode,
      zipEntryManager: this.zipEntryManager,
    };
  }
  /**
   * Export all midi clips in the Ableton Live als file currently loaded in this instance.
   *
   * @param {TAbletonAls} als parsed ALS object
   * @param {TOptions} options Export options object. This controls export behavior such as overwrite,
   *   output format, and other exporter-specific settings.
   */
  // @ts-ignore (vitest) avoid - error TS1270, TS1241: Decorator function return type (maybe type annotations are inconsistent)
  exportAllMidiClips(als, options) {
    options.midiBuilderOptions.liveAppCodeName = als.Ableton.Creator;
    const midiTracks = getMidiTracks(als);
    if (!midiTracks) return;
    //! Keep the raw global map here. Unlike LiveSetBuilder, elimination is deferred to the MIDI header boundary:
    //! applyTempeeMap() eliminates the generated clip-local map, while merged export uses applyTempeeAsGlobal().
    //! The separately exported ALS tempo JSON therefore also receives this uneliminated global map.
    const alsGlobalTempoEvents = extractGlobalTempoEvents(als);
    writeAlsTempoData(this.alsBasename, this.outputDir, alsGlobalTempoEvents, this.zipEntryManager);
    const isMergeTracks = options.midiBuilderOptions.mergeTracks;
    let callback;
    if (!isMergeTracks) {
      const exportCtx = this.createExportContext(options);
      callback = emitProcessMidiClipsCallback(this.exporters, alsGlobalTempoEvents, exportCtx);
    }
    const trackInfos = [];
    for (const midiTrack of midiTracks) {
      const trackInfo = this.exportTrack(midiTrack, options, alsGlobalTempoEvents, !!isMergeTracks, callback);
      if (isMergeTracks && trackInfo) {
        trackInfos.push(trackInfo);
      }
    }
    if (isMergeTracks && trackInfos.length) {
      this.writeMergedMidiFile(trackInfos, alsGlobalTempoEvents, options);
    }
  }
  /**
   * Write the merged MIDI file from the track infos.
   *
   * @param {TMidiTrackInfo[]} trackInfos Array of track information objects containing MIDI clip data.
   * @param {TempoEvent[]} alsGlobalTempoEvents Global tempo events extracted from the ALS file.
   * + The array of tempo events to process. (__`length > 0`__)
   * @param {TOptions} options MIDI builder options for configuring the export.
   */
  writeMergedMidiFile(trackInfos, alsGlobalTempoEvents, options) {
    if (disableWrite) return;
    const exportCtx = this.createExportContext(options);
    const mergedMidiData = useMergedMidiBuilder(trackInfos, alsGlobalTempoEvents, exportCtx);
    if (disableWrite) return;
    const midiFileName = `${this.alsBasename}-merged.mid`;
    let logMsg;
    if (this.zipEntryManager) {
      this.zipEntryManager.addEntry(midiFileName, mergedMidiData);
      if (isIOEnable) logMsg = `\n✅  Add Merged MIDI data to Zip Entry: ${this.alsBasename}\n`;
    } else {
      const outputPath = `${this.outputDir}/${midiFileName}`;
      ufsWriteFile(outputPath, /** @type {BlobPart} */ (mergedMidiData), `🐛 ufs::writeBuffer - ${outputPath}`, "binary", { retries: 1 });
      if (isIOEnable) logMsg = `✅ Merged MIDI exported: ${outputPath}`.green;
    }
    isIOEnable && exportLog(logMsg);
  }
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
  exportTrack(midiTrack, options, alsGlobalTempoEvents, isMergeTracks, cb) {
    const trackLane = processMidiTrack(midiTrack, options.midiBuilderOptions, alsGlobalTempoEvents, cb);
    if (!trackLane) return;
    //! final step - write midi track json data (always)
    this.writeTrackJsonFile(trackLane, normalizeName(midiTrack.Name.EffectiveName.Value, midiTrack.Id));
    if (isMergeTracks) return trackLane;
  }
  /**
   * Write the midi clip map and tempo event data as JSON files for the current track.
   *
   * + CAVEAT: - **MUST apply `normalizeName(midiTrackName, midiTrack.Id)` to `sanitizedTrackName` before call**.
   *
   * @param {Record<string, unknown>} trackData Object containing all exported midi clip data for the track, keyed by clip name.
   * @param {string} sanitizedTrackName
   */
  writeTrackJsonFile(trackData, sanitizedTrackName) {
    if (disableWrite) return;
    const mgr = this.zipEntryManager;
    const trackJson = stringify(trackData, excludeStringifyReplacer("ccMap", "notes", "pitchBends", "channelPressures", "meta"), 2);
    const outputSubPath = `${sanitizedTrackName}/${sanitizedTrackName}${CLIP_MAP_FILE_SUFFIX}`;
    let logMsg;
    if (mgr) {
      mgr.addEntry(outputSubPath, trackJson);
      if (isIOEnable) logMsg = `| > 🎫  Add Track data json to Zip Entry: ${sanitizedTrackName}`;
    } else {
      const outputPath = `${this.outputDir}/${outputSubPath}`;
      ufsWriteFile(outputPath, trackJson, `🐛 ufs::writeText - ${outputPath}`, "utf8", { retries: 1 });
      if (isIOEnable) logMsg = `| > 🎫 Export Track data json: ${outputPath}`;
    }
    isIOEnable && exportLog(logMsg);
  }
};
__decorate([inspects.inspect(time)], MidiClipExporter.prototype, "exportAllMidiClips", null);
MidiClipExporter = __decorate([inspects.injectAspect(enterTimestamp)], MidiClipExporter);
export { MidiClipExporter };
/**
 * @type {typeof import("../fflate-div/zip.origin.mts")}
 */
let _zipMod;
/**
 * @sinze v1.23.2
 */
const getZipper = async () => {
  if (!_zipMod) {
    const suffix = ufs.env === "node" ? ".node" : "";
    _zipMod = await import(/* @vite-ignore */ /* webpackIgnore: true */ `../fflate-div/zip.origin${suffix}.mjs`);
  }
  return _zipMod;
};