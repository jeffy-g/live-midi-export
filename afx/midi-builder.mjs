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
 * @file src/afx/midi-builder.mts
 */
import { fstringify, headerTimestamp, isTruthy, selectFromEnv } from "../lib/core/utils.mjs";
import { dumpEvents, exportLog, isLoggable } from "../lib/core/logger.mjs";
const te = new TextEncoder();
const version = "v2.1.0";
const exportBy = "jeffy-g <hirotom1107@gmail.com>";
const toolVersion = selectFromEnv("LME_DBG_PARSE", (flag) => (isTruthy(flag) ? "v0.0.0" : version));
/**
 * @param {TBuildMidiResultDebug} buildMidiResult
 * @param {TTruthy=} isTempeeBurn
 */
export const fireDumpEvents = (buildMidiResult, isTempeeBurn) => {
  if (!isLoggable()) return;
  const midiContainer = buildMidiResult.midi;
  const tempEvents = isTempeeBurn
    ? midiContainer.tempoAutomation
    :
      buildMidiResult.tempeesOfClip;
  if (tempEvents) {
    exportLog("🚀  Dumping Tempo Events... Let's groove!");
    dumpEvents(tempEvents);
  }
  exportLog("🎹  Grooving Note Events... Feel the vibe!");
  dumpEvents(buildMidiResult.processedNotes);
  exportLog("🎛️  Spinning CC Events... Control in hand!");
  dumpEvents(buildMidiResult.processedCc);
};
/**
 * Generates a formatted text summary of MIDI clip information and export context.
 * This text can be used for various purposes, such as display in a CLI or logging.
 *
 * @param {Omit<IMidiClipInfo, "alsGlobalTempoEvents">} midiData - Partial MIDI clip information.
 * @param {IExportContext} context - The export context.
 * @param {true=} standAlone
 * @returns A formatted string containing the MIDI clip summary.
 */
export const createMidiClipSummaryText = (
  midiData,
  context,
  standAlone,
) => {
  const { id = "Merged-clip", notes } = midiData;
  const buildOpt = context.midiBuilderOptions;
  let summaries =
    "================ [General Infos] ================" +
    (standAlone
      ? `
ALS name   : ${context.alsBasename}`
      : "") +
    `
Clip ID    : ${id}
Clip Name  : ${midiData.clipName || id}
Clip Start : ${midiData.clipStartInBeats}
Clip Length: ${midiData.clipLength}
================== [Tool Infos] =================` +
    (standAlone
      ? `
Tool version : ${toolVersion}
Exported At  : ${headerTimestamp()}
Export Mode  : tempeeBurn=${!!buildOpt.applyTempeeBurn}
PPQ          : ${buildOpt.ppq}`
      : "") +
    `
NoteCount    : ${notes.length}
EnvelopeCount: ${midiData.totalEnvelopeCount}
AdjustTimeOfTempee: ${midiData.adjustTimeOftempee}`;
  if (standAlone) {
    summaries += `\n============ [TMidiBuilderOptions] ==============
eliminateTempoEvents     : ${!!buildOpt.eliminateTempoEvents}
eliminateEnvelopeEvents  : ${!!buildOpt.eliminateEnvelopeEvents}
envelopeSamplingFrequency: ${buildOpt.envelopeSamplingFrequency}`;
  }
  return summaries;
};
export const createMargedMidiClipSummaryText = (context) => {
  const buildOpt = context.midiBuilderOptions;
  return `================ [General Infos] ================
ALS name   : ${context.alsBasename}
================== [Tool Infos] =================
Tool version : ${toolVersion}
Exported At  : ${headerTimestamp()}
Export Mode  : mergeTracks=${!!buildOpt.mergeTracks}, tempeeBurn=${!!buildOpt.applyTempeeBurn}
PPQ          : ${buildOpt.ppq}
============ [TMidiBuilderOptions] ==============
eliminateTempoEvents     : ${!!buildOpt.eliminateTempoEvents}
eliminateEnvelopeEvents  : ${!!buildOpt.eliminateEnvelopeEvents}
envelopeSamplingFrequency: ${buildOpt.envelopeSamplingFrequency}`;
};
const CREATOR_INFO = "CREATOR_INFO: This MIDI file was exported by @jeffy-g/live-midi-export";
/**
 * 📝 REMARKS:
 *
 * + While meta tags can use "copyright" and "lyrics" in addition to "text", it's best to unify them to "text" for compatibility reasons.
 * + You could add text to the track using `addText()`, but consolidating it in the header is cleaner and easier to understand!
 *
 * @template {IMetaTextEventsContainer<GTimeProp>} GSubject
 * @template {TTimeProp} [GTimeProp="time"]
 * @template {true | undefined} [GStandAlone=undefined]
 * @param {GSubject} subject
 * @param {GSubject extends { channel: number } ? TMidiClipSummary : [GStandAlone] extends [undefined] ? undefined : TMidiClipSummary} midiData
 * @param {IExportContext} context
 * @param {GTimeProp} [timeProp="time"]
 * @param {GStandAlone=} standAlone
 * @version 1.1 (2026/09/29 02:18:31)
 * @version 2.0 (2026/10/10 16:42:39, refactor of generics etc)
 */
export const setMetaDataTo = (subject, midiData, context, timeProp, standAlone) => {
  if (!timeProp) timeProp = "time";
  const isTrackObj = typeof subject.channel === "number";
  /** @type {number} */
  let value;
  /** @type {string} */
  let metaTextRaws;
  if (isTrackObj) {
    value = midiData.clipStartInBeats;
    if (timeProp === "ticks") value *= context.midiBuilderOptions.ppq;
    metaTextRaws = createMidiClipSummaryText(midiData, context);
  } else {
    value = 0;
    metaTextRaws = standAlone ? createMidiClipSummaryText(midiData, context, true) : createMargedMidiClipSummaryText(context);
  }
  //! Meta tag data generation
  const metaTexts = [];
  for (let idx = 0, textLines = metaTextRaws.split("\n"), lineLen = textLines.length; idx < lineLen; ) {
    const event = /** @type {TMetaText<GTimeProp>} */ ({
      type: 1 /* ESMFEventType.text */,
      text: textLines[idx++],
    });
    event[timeProp] = value;
    metaTexts.push(event);
  }
  //! marged track midi
  /** @type {Array<TMetaText<GTimeProp>>} */
  let textEvents;
  let event;
  if (isTrackObj) {
    event = /** @type {TMetaText<GTimeProp>} */ ({
      type: 6 /* ESMFEventType.marker */,
      text: midiData.clipName,
    });
  } else {
    //! One track midi/marged track midi
    //! Set meta text event to Conductor track (midi header object)
    event = /** @type {TMetaText<GTimeProp>} */ ({
      type: 1 /* ESMFEventType.text */,
      text: CREATOR_INFO,
    });
  }
  event[timeProp] = value;
  textEvents = [event];
  for (let idx = 0, metaTextsLen = metaTexts.length; idx < metaTextsLen; ) {
    textEvents.push(metaTexts[idx++]);
  }
  subject.addTexts(textEvents);
};
const emitMetaText = (text, timeProp) => {
  return { type: 1 /* ESMFEventType.text */, text, [timeProp]: 0 };
};
/**
 * @param {IMetaTextEventsContainer<TTimeProp>} midiContainer
 * @param {{ songTitle?: string; source?: string; user?: string; }} context
 * @param {TTimeProp} [timeProp="time"]
 */
export const injectMetaData = (midiContainer, context, timeProp = "time") => {
  const user = context.user ?? exportBy;
  const textEvents = [emitMetaText("================== [Extra Info] =================", timeProp)];
  if (context.source) {
    textEvents.push(emitMetaText(`Source: ${context.source}`, timeProp));
  }
  textEvents.push(emitMetaText(`Exported by: ${user}`, timeProp));
  if (context.songTitle) {
    midiContainer.songTitle = context.songTitle;
  }
  midiContainer.addTexts(textEvents);
};
/** @type {fflate.AsyncZipOptions} */
const ZIP_OPTIONS = {
};
/**
 * ZedmeeZipEntryManager manages zip entries for MIDI files.
 * This class provides methods to add MIDI file entries
 * and manage zip entries for export.
 * @class ZedmeeZipEntryManager
 * @implements {IZedmeeZipEntryManager}
 * @example
 * const zipManager = new ZedmeeZipEntryManager();
 * zipManager.addEntry("path/to/entry", new Uint8Array([1, 2, 3]));
 * zipManager.addMidiFileEntry(midi, context, "<sanitizeClipName>");
 */
export class ZedmeeZipEntryManager {
  /**
   * zipEntries holds the entries to be added to the zip.
   * @type {fflate.AsyncZippable}
   */
  zipEntries = {};
  /**
   * Adds a zip entry with the specified path and data.
   * @param {string} zipEntryPath The path for the zip entry.
   * @param {Uint8Array | string} data The data to be added to the zip entry.
   */
  addEntry(zipEntryPath, data) {
    if (typeof data === "string") {
      data = te.encode(data);
    }
    this.zipEntries[zipEntryPath] = [data, ZIP_OPTIONS];
  }
  /**
   * Adds a MIDI file entry to the zip.
   * @param {IMidiClipContainer} midi The MIDI object to add.
   * @param {IExportContext} context The export context containing metadata.
   * @param {string} sanitizeClipName The sanitized name for the MIDI clip.
   * @returns {boolean} True if the entry was added successfully, false otherwise.
   */
  addMidiFileEntry(midi, context, sanitizeClipName) {
    try {
      const zipEntryPath = `${context.subDir}/${sanitizeClipName}.mid`;
      this.addEntry(zipEntryPath, midi.toArray());
      if (context.debugOptions?.dumpMidiJson) {
        this.addEntry(zipEntryPath + ".json", te.encode(fstringify(midi.toJSON())));
      }
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  }
}
/**
 * @import * as fflate from "../fflate-div/index.mts";
 * @import { NoteEvent, ControlChangeEvent, TempoEvent } from "@jeffy-g/live-midi-types";
 * @import { IMidiClipInfo, TOptions, IExportContext, IZedmeeZipEntryManager, IMidiClipContainer } from "../types/index.mts";
 * @import { TMidiTrackInfo, TMidiClipSummary, IDebugOptions, IMetaTextEventsContainer, TTimeProp, TMetaText } from "../types/index.mts";
 * @import { TBuildMidiResultDebug } from "./midi-builder.mts"
 */