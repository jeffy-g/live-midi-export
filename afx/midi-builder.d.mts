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
import type * as fflate from "../fflate-div/index.mts";
import type { NoteEvent, ControlChangeEvent, TempoEvent } from "@jeffy-g/live-midi-types";
import type { IMidiClipInfo, IExportContext, TMidiClipSummary, IZedmeeZipEntryManager, IMidiClipContainer, IMetaTextEventsContainer, TTimeProp } from "../types/index.mts";
export type TBuildMidiResultDebug = {
  midi: IMidiClipContainer;
  processedNotes: NoteEvent[];
  processedCc: ControlChangeEvent[];
  tempeesOfClip: TempoEvent[];
};
/**
 * @param {TBuildMidiResultDebug} buildMidiResult
 * @param {TTruthy=} isTempeeBurn
 */
export declare const fireDumpEvents: (buildMidiResult: TBuildMidiResultDebug, isTempeeBurn?: TTruthy) => void;
/**
 * Generates a formatted text summary of MIDI clip information and export context.
 * This text can be used for various purposes, such as display in a CLI or logging.
 *
 * @param {Omit<IMidiClipInfo, "alsGlobalTempoEvents">} midiData - Partial MIDI clip information.
 * @param {IExportContext} context - The export context.
 * @param {true=} standAlone
 * @returns A formatted string containing the MIDI clip summary.
 */
export declare const createMidiClipSummaryText: (midiData: Omit<IMidiClipInfo, "alsGlobalTempoEvents">, context: IExportContext, standAlone?: true) => string;
export declare const createMargedMidiClipSummaryText: (context: IExportContext) => string;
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
export declare const setMetaDataTo: <GSubject extends IMetaTextEventsContainer<GTimeProp>, GTimeProp extends TTimeProp = "time", GStandAlone extends true | undefined = undefined>(
  subject: GSubject,
  midiData: GSubject extends {
    channel: number;
  }
    ? TMidiClipSummary
    : [GStandAlone] extends [undefined]
      ? undefined
      : TMidiClipSummary,
  context: IExportContext,
  timeProp?: GTimeProp,
  standAlone?: GStandAlone,
) => void;
/**
 * @param {IMetaTextEventsContainer<TTimeProp>} midiContainer
 * @param {{ songTitle?: string; source?: string; user?: string; }} context
 * @param {TTimeProp} [timeProp="time"]
 */
export declare const injectMetaData: (
  midiContainer: IMetaTextEventsContainer<TTimeProp>,
  context: {
    songTitle?: string;
    source?: string;
    user?: string;
  },
  timeProp?: TTimeProp,
) => void;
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
export declare class ZedmeeZipEntryManager implements IZedmeeZipEntryManager {
  /**
   * zipEntries holds the entries to be added to the zip.
   * @type {fflate.AsyncZippable}
   */
  zipEntries: fflate.AsyncZippable;
  /**
   * Adds a zip entry with the specified path and data.
   * @param {string} zipEntryPath The path for the zip entry.
   * @param {Uint8Array | string} data The data to be added to the zip entry.
   */
  addEntry(zipEntryPath: string, data: Uint8Array | string): void;
  /**
   * Adds a MIDI file entry to the zip.
   * @param {IMidiClipContainer} midi The MIDI object to add.
   * @param {IExportContext} context The export context containing metadata.
   * @param {string} sanitizeClipName The sanitized name for the MIDI clip.
   * @returns {boolean} True if the entry was added successfully, false otherwise.
   */
  addMidiFileEntry(midi: IMidiClipContainer, context: IExportContext, sanitizeClipName: string): boolean;
}
/**
 * @import * as fflate from "../fflate-div/index.mts";
 * @import { NoteEvent, ControlChangeEvent, TempoEvent } from "@jeffy-g/live-midi-types";
 * @import { IMidiClipInfo, TOptions, IExportContext, IZedmeeZipEntryManager, IMidiClipContainer } from "../types/index.mts";
 * @import { TMidiTrackInfo, TMidiClipSummary, IDebugOptions, IMetaTextEventsContainer, TTimeProp, TMetaText } from "../types/index.mts";
 * @import { TBuildMidiResultDebug } from "./midi-builder.mts"
 */
