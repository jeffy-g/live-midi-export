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
 * @file src/lib/ableton/envelope-completion.mts
 * @summary Prototype: frequency-based linear / Bezier completion for one source CC segment.
 */
import type { TEnvelopeEvent, TempoEvent, TFloatEvent } from "./types.mjs";
/**
 * Append a completed segment without changing the source events or tempo map.
 *
 * Input contract:
 * - The caller starts raw FloatEvent traversal at index 1 and resolves same-time groups first.
 * - startEvent.Time < endEvent.Time; both events and tempoEvents use the same beat timeline.
 * - tempoEvents is sorted and contains an effective tempo at or before the segment start.
 * - BPM and frequency are positive. A valid Bezier chain has a normal terminal event;
 *   an intermediate Bezier event may end one segment and start the next.
 *
 * Sampling uses the BPM at the beginning of each step. A step crossing a tempo change
 * is an approximation, not an exact wall-clock interval of 1 / frequency seconds.
 * The sampling grid starts anew at each segment's start event.
 *
 * Same-time normalization, Time=0 initialization, playback mapping,
 * target resolution and MIDI value quantization remain outside this prototype.
 *
 * Each completed segment then appends only
 * its intermediate samples and exact endpoint `(start, end]`, preventing duplication
 * at boundaries shared by adjacent segments.
 *
 * @param {TEnvelopeEvent[]} evelopeBuffer Destination buffer, appended in source-time order for this controller.
 * @param {number} controller CC number.
 * @param {TFloatEvent} startEvent Bezier control points, when present, belong to this event.
 * @param {TFloatEvent} endEvent Fixed segment endpoint.
 * @param {TempoEvent[]} maybeAlsGlobalTempoEvents Tempo map aligned to the source event timeline.
 * @param {number} arrangementOffsetTime
 * @param {true=} [isBezierCurve]
 * @param {number=} [frequency=120] Sampling frequency in Hz.
 * @date 2026/09/09
 * @version 1.2
 * @version 1.3 add `arrangementOffsetTime` parameter (2026/09/12 15:08:32)
 * @version 1.4 exclude first event (2026/09/16 14:03:46)
 * @remarks There is no handling for cases where tempo changes occur between points, but this is excluded here.
 */
export declare const processEnvelopeCompletion: (
  evelopeBuffer: TEnvelopeEvent[],
  controller: number,
  startEvent: TFloatEvent,
  endEvent: TFloatEvent,
  maybeAlsGlobalTempoEvents: TempoEvent[],
  arrangementOffsetTime: number,
  isBezierCurve?: true,
  frequency?: number,
) => void;
/** @type {(time: number, value: number, controller?: number) => TEnvelopeEvent} */
export declare const createEnvelopeEvent: (time: number, value: number, controller?: number, source?: TEnvelopeEvent["source"]) => TEnvelopeEvent;
/**
 * @import {
 *   TEnvelopeEvent,
 *   TempoEvent, TFloatEvent,
 *   TBezierCurveParameters
 * } from "./types.mjs";
 */
