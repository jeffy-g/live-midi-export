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
 * @file src/lib/midi/encode-midi-project.mts
 */
import type { MidiData } from "@jeffy-g/live-midi-types/midi10-smf-types";
import type { TMidiTrackInfo, TParsedAbletonLiveSet, MetaTextEvent } from "../../types/index.mts";
export type TMidiTrackInfoEncode = Omit<TMidiTrackInfo, "color" | "annotation" | "originId" | "id">;
export type TAbletonLiveSetMidi = TParsedAbletonLiveSet<TMidiTrackInfoEncode> & {
  meta: MetaTextEvent[];
};
/**
 * Convert the MIDI object to an array.
 * @param {TAbletonLiveSetMidi} alsObject
 * @param {true=} exportEachClipAsis export eash clip as is
 * @returns {Uint8Array}
 * @date 2026/09/27 02:49
 * @import { TMidiTrackInfoEncode, TAbletonLiveSetMidi } from "./encode-midi-project.mts"
 */
export declare const encode: (alsObject: TAbletonLiveSetMidi, exportEachClipAsis?: true) => Uint8Array;
/**
 * @param {TAbletonLiveSetMidi} alsObject
 * @param {true=} exportEachClipAsis export eash clip as is
 * @returns {MidiData}
 * @date 2026/09/27 02:49
 */
export declare const toPrecompileMidi: (alsObject: TAbletonLiveSetMidi, exportEachClipAsis?: true) => MidiData;
