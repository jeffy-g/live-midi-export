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
 * @file src/lib/ableton/als-path.mts
 */
import type { TMasterTrack, TMidiTrack, TAbletonAls, TAutomationEnvelope } from "../../types/index.mts";
/**
 * @import { TMasterTrack, TMidiTrack, TAbletonAls, TAutomationEnvelope } from "../../types/index.mts";
 */
/**
 * 完全ではないが、live12 の format に対応 (Ableton Live 12.3.8)
 *
 * + live 12 では、`MasterTrack` がなくなり、__`MainTrack`__ に rename
 *
 * @param {TAbletonAls} als
 * @returns {TMasterTrack} `TLiveSet.MasterTrack || TLiveSet.MainTrack`
 */
export declare const getMasterTrack: (als: TAbletonAls) => TMasterTrack;
/**
 * + utility function
 * @param {TAbletonAls} als
 */
export declare const getGlobalTempoNode: (als: TAbletonAls) => import("../../types/index.mts").TTempo;
/**
 * + utility function
 * @param {TAbletonAls} als
 * @returns {TAutomationEnvelope[]}
 */
export declare const getGlobalTempoAutomationRoots: (als: TAbletonAls) => TAutomationEnvelope[];
/**
 * Additionally, it verifies that Ableton.LiveSet.Tracks.MidiTrack has valid data.
 *
 * This function returns an array of MidiTrack objects.
 * If there are no valid MidiTrack objects, it will log a warning.
 * It is useful for ensuring that the MIDI tracks are correctly parsed from the Ableton Live Set.
 *
 * @param {TAbletonAls} als Ableton Live Set object
 */
export declare const getMidiTracks: (als: TAbletonAls) => UWrap<TMidiTrack[]>;
/**
 * @param {TMidiTrack} track
 * @param {string=} midiTrackName
 */
export declare const getMidiClipsFromMidiTrack: (track: TMidiTrack, midiTrackName?: string) => import("../../types/index.mts").TMidiClip[] | undefined;
/**
 * ```
 * "/MidiTrack/DeviceChain/MidiOutputRouting/LowerDisplayString/@Value"
 * ```
 * @param {TMidiTrack} midiTrack The source MIDI track.
 * @returns {number} The MIDI output channel as a zero-based index, or `0` if no channel number is found.
 */
export declare const getMidiOutChannel: (midiTrack: TMidiTrack) => number;
