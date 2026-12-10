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
 * @file src/afx/midi-exporter.mts
 * @description Writes a standard MIDI file from extracted clip data
 */
import type { TExporterCallback, IMetaTextEventsContainer, IMidiClipContainer, IExportContext, TempoEvent, TMidiTrackInfo } from "../types/index.mts";
import type { TAbletonLiveSetMidi } from "../lib/midi/encode-midi-project.mjs";
/**
 * @date 2026/09/29 10:17:34
 */
export interface IMidiEncode extends IMidiClipContainer, IMetaTextEventsContainer<"time">, TAbletonLiveSetMidi {}
/**
 * Immediate encode from ALS Object
 *
 * @param clipInfo
 * @param context
 * @type {TExporterCallback}
 */
export declare const writeMidiFromAlsObject: TExporterCallback;
/**
 * @param {TMidiTrackInfo[]} trackInfos
 * @param {TempoEvent[]} tempoAutomation
 * @param {IExportContext} context
 * @returns {Uint8Array}
 * @throws {Error} If the number of input tracks exceeds __`16`__.
 * @date 2026/10/09 18:52:20
 */
export declare const buildMergedMidiFromAlsTracks: (trackInfos: TMidiTrackInfo[], tempoAutomation: TempoEvent[], context: IExportContext) => Uint8Array;
