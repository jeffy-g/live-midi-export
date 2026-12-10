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
 * @file src/afx/live-set-builder.mts
 * @description Build TParsedAbletonLiveSet object from Ableton Live als/xml file.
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
import { exportLog, isLoggable } from "../lib/core/logger.mjs";
import { ufsWriteFile } from "../io/index.mjs";
import { processMidiTrack } from "./afx-utils.mjs";
import { getMidiTracks } from "../lib/ableton/als-path.mjs";
import { handleElimination } from "../lib/tempee/apply-tempee-map.mjs";
import { extractGlobalTempoEvents } from "../lib/tempee/index.mjs";
import { ufs, fstringify, handleError, getOutputRoot, sanitizeFileName } from "../lib/core/utils.mjs";
import inspects, { /* enter, */ enterTimestamp, time } from "../debug/inspect.mjs";
/** @type {(e: unknown, alsOrXmlPath: string) => never} */
/**
 * @param {unknown} e
 * @param {string} alsOrXmlPath
 * @throws {typeof e}
 */
const onError = (e, alsOrXmlPath) => {
  handleError(e, `Error building Ableton Live Set from: ${alsOrXmlPath}`);
  throw e;
};
/**
 * @class LiveSetBuilder
 * @description Build TParsedAbletonLiveSet object from Ableton Live als/xml file.
 */
let LiveSetBuilder = class LiveSetBuilder {
  /** @type {ILiveAlsReader} */
  reader;
  /**
   * @param {ILiveAlsReader} reader Reader instance for Ableton Live als/xml files.
   */
  constructor(reader) {
    this.reader = reader;
  }
  /**
   * Create `TParsedAbletonLiveSet` object from the specified als/xml file.
   *
   * @param {string} alsOrXmlPath Path to Ableton Live als/xml file.
   * @param {TOptions} options Export options.
   * @returns {Promise<TAbletonLiveSet | undefined>} Parsed Ableton Live Set data
   * @throws {Error}
   */
  async createLiveSetFrom(alsOrXmlPath, options) {
    try {
      isLoggable() && exportLog(`📄 Loading Project File: ${alsOrXmlPath}`.cyan);
      const parsed = await this.reader.parse(alsOrXmlPath);
      const alsBasename = ufs.basename(alsOrXmlPath, ufs.extname(alsOrXmlPath));
      return this.buildProject(parsed, alsBasename, options);
    } catch (e) {
      onError(e, alsOrXmlPath);
    }
  }
  /**
   * Create `TParsedAbletonLiveSet` object from the specified als/xml file.
   *
   * + then export as **JSON** data
   *
   * @param {string} alsOrXmlPath
   * @param {TOptions} options
   */
  async exportAlsProjectJson(alsOrXmlPath, options) {
    try {
      const alsProject = await this.createLiveSetFrom(alsOrXmlPath, options);
      if (!alsProject) return;
      const outputFile = `${getOutputRoot()}/${sanitizeFileName(alsProject.alsName)}.json`;
      ufsWriteFile(outputFile, fstringify(alsProject), `🐛 ufs::writeJSON - ${outputFile}`, "utf8", { retries: 1 });
      isLoggable() && exportLog(`✅ Project exported to: ${outputFile}`);
    } catch (e) {
      onError(e, alsOrXmlPath);
    }
  }
  /**
   * Build TParsedAbletonLiveSet object from parsed als data.
   *
   * @param {TAbletonAls}als Parsed Ableton Live als data
   * @param {string} alsBasename Base name of the als file
   * @param {TOptions}opt Export options
   * @returns Built project data
   */
  buildProject(als, alsBasename, opt) {
    let midiBuilderOptions = opt.midiBuilderOptions;
    midiBuilderOptions.liveAppCodeName = als.Ableton.Creator;
    /** @type {TAbletonLiveSet} */
    const liveSet = {
      alsName: alsBasename,
      ticksPerQuarter: midiBuilderOptions.ppq,
      tracks: [],
      tempoAutomation: [],
    };
    const midiTracks = getMidiTracks(als);
    if (!midiTracks) {
      return liveSet;
    }
    const alsGlobalTempoEvents = extractGlobalTempoEvents(als);
    const tracks = liveSet.tracks;
    for (const midiTrack of midiTracks) {
      const trackInfo = processMidiTrack(midiTrack, midiBuilderOptions, alsGlobalTempoEvents);
      if (trackInfo) {
        tracks.push(trackInfo);
      }
    }
    //! Unlike MidiClipExporter, LiveSetBuilder has no later MIDI header boundary.
    //! Eliminate the global map here, immediately before storing project-level tempoAutomation.
    liveSet.tempoAutomation = midiBuilderOptions.eliminateTempoEvents ? handleElimination(alsGlobalTempoEvents) : alsGlobalTempoEvents;
    return liveSet;
  }
};
__decorate([inspects.inspect(time)], LiveSetBuilder.prototype, "buildProject", null);
LiveSetBuilder = __decorate([inspects.injectAspect(enterTimestamp)], LiveSetBuilder);
export { LiveSetBuilder };
/**
 * @import { ILiveAlsReader } from "../io/live-als-reader.mts";
 * @import {
 *   TOptions,
 *   TMidiTrackInfo,
 *   TAbletonLiveSet,
 *   TMidiBuilderOptions,
 *   TAbletonAls, TMidiTrack,
 * } from "../types/index.mts";
 */