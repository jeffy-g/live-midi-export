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
 * @file src/lib/tempee/tempee-util.mts
 * @summary tempee Burning / Time conversion
 */
import type { TEnvelopeEvent, NoteEvent, ControlChangeEvent, TempoEvent, TMidiClipData } from "../../types/index.mts";
/**
 * @import { TEnvelopeEvent, NoteEvent, ControlChangeEvent, TempoEvent, TMidiClipData } from "../../types/index.mts";
 * @import { TApplyTempeeToEventsReturn } from "./tempee-util.mts";
 */
/**
 * Default tempo events used when a project has no tempo map.
 * Always represents __120 BPM at time 0__.
 * ```
 * [{ bpm: 120, time: 0 }]
 * ```
 * @type {TempoEvent[]}
 */
export declare const DEFAULT_TEMPEE_EVENTS: {
  bpm: number;
  time: number;
}[];
/**
 * divide beat by frequency
 * @param {number} bpm
 * @param {number=} [frequency=480]
 * @date 2026/09/08 02:38
 */
export declare const beatIntervalByFrequency: (bpm: number, frequency?: number) => number;
/**
 * Generate a new TempoEvent array for a MIDI clip, clipped and shifted to match the clip region.
 * @param globalTempoEvents Full project tempo map. (Must sort by `time`)
 * @param clipStartInBeats Start position of the clip (in beats).
 * @param adjustTimeOftempee Time offset to apply to each event (in beats).
 * @param clipLength Length of the clip (in beats).
 * @type {(tempoEvents: TempoEvent[], clipStartInBeats: number, adjustTimeOftempee: number, clipLength: number) => TempoEvent[]}
 * @returns New tempo event array relative to the clip start. (__`not length 0`__)
 * @example
 * ```ts
 * const events = createClipTempoEvents(
 *   [{ bpm: 120, time: 0 }, { bpm: 130, time: 16 }],
 *   8, 0, 8
 * );
 * // → events from beat 8–16, shifted to start at 0
 * ```
 */
export declare const createClipTempoEvents: (
  globalTempoEvents: TempoEvent[],
  clipStartInBeats: number,
  adjustTimeOftempee: number, // 0 (clip) or the resolved origin tempo-window offset
  clipLength: number,
) => TempoEvent[];
/** @type {(events: TempoEvent[], at: string) => true | undefined} */
export declare const isTempeeInvalid: (events: TempoEvent[], at: string) => true | undefined;
/**
 * Determine the base BPM for the project, handling special Ableton Live quirks.
 *
 * Ableton Live sometimes inserts an internal dummy tempo (120 BPM at time 0),
 * followed immediately by the real tempo at the same timestamp.
 * If two events share time 0, and the second matches the third, the second BPM
 * is considered the true base tempo.
 *
 * + If `[0s:120]` and `[0s:X]` are consecutive and the next event keeps `X`,
 *   `X` is treated as the true base BPM; otherwise the first BPM is used.
 *
 * @param {TempoEvent[]} tempoEvents - Project or Clip tempo events.
 * @returns Base BPM (defaults to 120 when tempo map is empty).
 */
export declare const decideBaseTempee: (tempoEvents: TempoEvent[]) => number;
/**
 * Convert a beat position to scaled beats at the reference tempo using a tempo map.
 * Preserve elapsed time when played at the reference tempo.
 *
 * + If `baseTempee` is omitted, {@link decideBaseTempee} is used.
 *
 * Each segment is scaled relative to the base tempo so that
 * tempo curves preserve duration accuracy.
 *
 * @param {number} time - Original position in beats.
 * @param {TempoEvent[]} tempoEvents - Tempo events with positions in beats.
 * @param {number=} baseTempee - Reference tempo in BPM.
 * @returns Scaled position in beats at the reference tempo.
 */
export declare const convertBeatsToScaledBeats: (time: number, tempoEvents: TempoEvent[], baseTempee?: number) => number;
export type TApplyTempeeToEventsReturn = [notes: NoteEvent[], flattenCC: ControlChangeEvent[], pitchBends?: TEnvelopeEvent[], channelPressures?: TEnvelopeEvent[]];
/**
 * Apply tempee scaling to both note and CC events, optionaly `pitchBends` and `channelPressures` events.
 *
 * - Notes: adjusts `time` and `duration` using the scaled tempo.
 * - CC events: adjusts only `time`. (Assuming the value of {@link TMidiClipData.cc `TMidiClipSummary.cc()`} )
 *
 * Behavior:
 * - If `tempoMap` is empty, falls back to {@link DEFAULT_TEMPEE_EVENTS}.
 * - If no tempo exists at time 0, one is inserted automatically.
 *
 * @param {NoteEvent[]} noteEvents Original note events array. (Must sort by `time`)
 * @param {ControlChangeEvent[]} ccEvents Original CC events array. (Must flatten, Must sort by `time`, update event time)
 * @param {TempoEvent[]} clipTempoEvents Tempo events.
 * @param {TEnvelopeEvent[]=} pitchBends
 * @param {TEnvelopeEvent[]=} channelPressures
 * @returns {TApplyTempeeToEventsReturn} Array containing new `notes` and `cc` arrays with scaled times (and durations).
 *
 * @example
 * ```ts
 * const [notes, flattenCC] = applyTempeeToEvents(notes, ccs, tempoMap);
 * console.log(notes[0].time, flattenCC[0].time);
 * ```
 */
export declare const applyTempeeToEvents: (noteEvents: NoteEvent[], ccEvents: ControlChangeEvent[], clipTempoEvents: TempoEvent[], pitchBends?: TEnvelopeEvent[], channelPressures?: TEnvelopeEvent[]) => TApplyTempeeToEventsReturn;
/**
 * + Clip data with an envelope containing the tempo event is constructed based on the `clip` parameter type.
 *
 * @template {TMidiClipData} GMidiClipType
 * @param {GMidiClipType} clip Original note events array. (Must sort by `time`)
 * @param {TempoEvent[]} clipTempoEvents MUST Be `Clip local temp events`.
 * @returns {[newClipData: GMidiClipType, newTempoEvents: [baseTempo: TempoEvent]]}
 *   A new `TMidiClipData` is constructed from the `clip` parameters. (will be update `clipLength` too)
 */
export declare const applyTempeeTo: <GMidiClipType extends TMidiClipData>(clip: GMidiClipType, clipTempoEvents: TempoEvent[]) => [newClipData: GMidiClipType, newTempoEvents: [baseTempo: TempoEvent]];
export type TBeatScaler = (time: number) => number;
/**
 * Compile a sorted, nonempty tempo map without changing its segment boundaries.
 * @param {readonly TempoEvent[]} tempoEvents
 * @param {number} baseTempo
 * @returns {TBeatScaler}
 * @import {TBeatScaler} from "./tempo-beat-scaler.mts"
 */
export declare const createTempoBeatScaler: (tempoEvents: readonly TempoEvent[], baseTempo: number) => TBeatScaler;
