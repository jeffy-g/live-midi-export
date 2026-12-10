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
 * @file src/lib/midi/midi-util.mts
 */
import type { TMidiClip } from "../../types/index.mts";
/**
 * Returns the export name for a MIDI clip.
 *
 * **name が設定されていない case があるので、ここで対応する**
 *
 * ```
 * // empty name will be:
 * `${MIDI_CLIP_PREFIX}${createHexKey()}`
 * ```
 *
 * @param {TMidiClip} clip MIDI clip XML object
 * @returns Export name
 */
export declare const toMidiClipName: (clip: TMidiClip) => string;
/**
 * Live-compatible position representation.
 * - Format: "bar.beat.sixteenth" (each beat starting with 1)
 * - Example: "191.3.1" represents bar 191, beat 3, and 1/16th note.
 */
export type TLiveBarBeatTick = `${number}.${number}.${number}`;
/**
 * @date 2026/09/25 04:56:18
 */
export type TLiveBarBeatSixteenth = `${number}.${number}.${number}`;
/**
 * 拍子の文字列。
 * - 形式: "n/d"（n=分子, d=分母）
 * - 本モジュールの計算は「分母基準の拍（denominator‑unit beats）」に基づく
 */
export type TTimeSignature = `${number}/${number}`;
/**
 * Converts a Live-style time string ("bar.beat.sixteenth") and a time signature ("4/4")
 * into the total number of beats from the beginning.
 *
 * @param {TLiveBarBeatTick} position - Live-style position string, e.g., "191.3.1"
 * @param {TTimeSignature} timeSignature - Time signature string, e.g., "4/4"
 * @returns number of beats from the beginning (can be fractional)
 * @author Fesser (ChatGPT)
 * @version 1.1 (jeffy-g, 2026/09/11 16:21:04)
 */
export declare const livePositionToBeats: (position: TLiveBarBeatTick, timeSignature?: TTimeSignature) => number;
/**
 * Live 位置（"bar.beat.tick"）と拍子（"n/d"）から、分母基準の総拍数を算出します。
 *
 * 注意:
 * - 第 3 成分（tick）は「拍内の tick 数」。例: 4/4 かつ ticksPerBeat=480 で tick=1 は 1/480 拍。
 * - 戻り値は分母基準の拍（denominator‑unit beats）。6/8 なら 1 拍 = 8 分音符。
 * @param {TLiveBarBeatTick} barBeatTick
 * @param {TTimeSignature} timeSignature
 * @param {number=} ticksPerBeat
 *
 * @example
 * getBeatNumber("191.3.1", "4/4") // ≈ 762.00208...
 */
export declare const getBeatNumber: (barBeatTick: TLiveBarBeatTick, timeSignature: TTimeSignature, ticksPerBeat?: number) => number;
/**
 * Converts beats to Ableton Live position string.
 *
 * ```
 * beatsToLivePosition(762.5); // "191.3.3"
 * ```
 * @param {number} beats Beat count
 * @param {string=} [timeSignature="4/4"] Time signature (default "4/4")
 * @returns {TLiveBarBeatSixteenth} Live position string
 */
export declare const beatsToLivePosition: (beats: number, timeSignature?: TTimeSignature) => TLiveBarBeatSixteenth;
/**
 * ~~The value of **`previous`** will be `undefined` only the first time it is called.~~
 */
export type TEliminateEventsComparator = (previous: number, current: number) => boolean;
/**
 * @template {string} GValueKey
 * @template {{ time: number } & { [prop in GValueKey]: number }} GEvent
 * @param {GEvent[]} events The array of events to filter.
 * @param {GEvent[]} buffer The array of events buffer.
 * @param {GValueKey} propName
 * @param {TEliminateEventsComparator} isDiffValue
 * @date 2026/09/13 02:14:08
 * @version 1.0
 */
export declare const compactTimedEventsByValue: <
  GValueKey extends string,
  GEvent extends {
    time: number;
  } & { [prop in GValueKey]: number },
>(
  events: GEvent[],
  buffer: GEvent[],
  propName: GValueKey,
  isDiffValue: TEliminateEventsComparator,
) => void;
/**
 * @template {string} GValueKey
 * @template {{ time: number } & { [prop in GValueKey]: number }} GEvent
 * @param {GEvent[]} envlopeEvents
 * @param {GValueKey} prop
 * @returns {GEvent}
 */
export declare const decideBaseEvent: <
  GValueKey extends string,
  GEvent extends {
    time: number;
  } & { [prop in GValueKey]: number },
>(
  envlopeEvents: GEvent[],
  prop: GValueKey,
) => GEvent;
/**
 * @import { TMidiClip } from "../../types/index.mts";
 * @import { TLiveBarBeatTick, TTimeSignature } from "./midi-util.mts";
 */
