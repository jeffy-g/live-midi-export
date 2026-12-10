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
 * @file src/lib/ableton/live-constants.mts
 */
export { abletonColorPalette, getColorFromIndex } from "@jeffy-g/live-midi-types";
import type { TMidiTrack, TFloatEvent } from "./types.mts";
/**
 * @import { TMidiTrack, TFloatEvent } from "./types.mts";
 */
/**
 * NOTE: Works on browser and Node (must import `"colors.tsz"`)
 */
export declare function showLiveColors(): void;
/**
 * Offset for controller target index in Ableton Live.
 */
export declare const CONTROLLER_TARGET_OFFSET = 2;
/**
 * Default PPQ (Pulses Per Quarter note). Highest resolution for MIDI export.
 */
export declare const defaultPPQ = 1920;
/**
 * default `envelopeSamplingFrequency`
 * @date 2026/09/18 00:05:20
 */
export declare const defaultSamplingFrequency = 120;
/**
 * Internal flags for Ableton Live XML parsing.
 * @property {number} defaultTimeStart - Used as zero point in Ableton's time representation.
 */
export declare const liveInternalFlags: {
  /**
   * NOTE: Maybe means **0**
   */
  defaultTimeStart: -63072000;
};
/**
 * MIDI CC number to name map.
 * @see {@link https://anotherproducer.com/online-tools-for-musicians/midi-cc-list/ MIDI CC List for Continuous Controllers}
 * @see {@link https://midi.org/spec-detail MIDI Reference Tables}
 * @type {Array<string | undefined>}
 */
export declare const ccNameMap: Array<string | undefined>;
/**
 * ```
 * return (cc >= 0) ? ccNameMap[cc] : _otherEventNames[cc + 2];
 * ```
 * @param {number} cc
 * @perf visit {@link https://jsbench.me/nmmtzwgxun/1 nullish operator bench #2}
 * @remarks visit {@link https://tsplay.dev/WvOBQw tsplay}
 */
export declare const getControllerName: (cc: number) => string;
export declare const enum ESpecialControllerTarget {
  PitchBend = -2,
  ChannelPressure = -1,
}
export type TResolvedControllerTarget = ESpecialControllerTarget;
/**
 * @param {TMidiTrack} midiTrack
 * @date 2026/08/11 13:29:46
 * @nextstep planning to - [`Implement PithBend/ChannelPressure event plan`](./implement-pitchbend_channelpressure-plan.md)
 */
export declare const installControllerTargetMarshaller: (midiTrack: TMidiTrack) => void;
/**
 * Type guard for `TBezierCurveParameters`.
 * @param {TFloatEvent} floatEvent Bezier curve candidate
 * @returns {bc is Required<TFloatEvent>} `true` if `TBezierCurveParameters`
 */
export declare const isBezierCurve: (floatEvent: TFloatEvent) => floatEvent is Required<TFloatEvent>;
export type TPitchClasses = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export type TPitchClassWithOctave = `${TPitchClasses[number]}${-1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}`;
/**
 * @import { TPitchClasses, TPitchClassWithOctave, TResolvedControllerTarget } from "./live-constants.mts";
 */
/**
 * MIDI note number to note name map (e.g. 60 -> "C4").
 * @type {TPitchClassWithOctave[]}
 */
export declare const noteNumberToNameMap: TPitchClassWithOctave[];
/**
 * Note name to MIDI note number map (e.g. "C4" -> 60).
 * @type {Record<TPitchClassWithOctave, number>}
 */
export declare const nameToNoteNumberMap: Record<TPitchClassWithOctave, number>;
