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
 * @file src/lib/ableton/cc-event-marshaller.mts
 * @summary Prototype CC/Bezier marshaller based on resolved clip playback ranges.
 * @todo rename to `envelope-event-marshaller`
 */
import type { LiveTypes, TFloatEvent, TClipPlayback, TPlaybackRange, TempoEvent, TEnvelopeEvent, ControlChangeEvent } from "./types.mts";
/**
 * Count the CC events emitted by a resolved clip playback contract.
 *
 * The input must already contain expanded Bezier samples and be sorted by time.
 *
 * @param {TEnvelopeEvent[]} events
 * @param {TClipPlayback | TPlaybackRange | number} clipPlayback
 */
export declare const computeEnvelopeEventSize: (events: TEnvelopeEvent[], clipPlayback: TClipPlayback | TPlaybackRange | number) => number;
export type TWriteEventRange<GSourceEvents, GToEventBuffer> = (
  sourceEvents: GSourceEvents[],
  toBuffer: GToEventBuffer[],
  bufferIndex: number,
  range: TPlaybackRange | number,
  playbackOffset: number,
  offsetTimeInArrangementView: number,
  repeat?: number,
) => number;
export type TConvertEventsFunction<GSourceEvents, GToEventBuffer> = (sourceEvents: GSourceEvents[], toEventBuffer: GToEventBuffer[], clipPlayback: TClipPlayback | TPlaybackRange | number, bufferIndex: number) => number;
/**
 * Marshal one sorted and Bezier-expanded `Envelope` event stream.
 *
 * @param {TEnvelopeEvent[]} events
 * @param {TClipPlayback | TPlaybackRange | number} clipPlayback
 * @todo currently, unused...
 */
export declare const adjustEnvelopeEvents: (events: TEnvelopeEvent[], clipPlayback: TClipPlayback | TPlaybackRange | number) => TEnvelopeEvent[];
/**
 * Render one Live `FloatEvent` stream as explicit source-time MIDI envelope events.
 *
 * The element at index `0` is treated as a dummy event and is never emitted.
 * Each pair of real events defines one segment:
 *
 * - A segment whose start event has Bezier parameters is rendered as a Bezier curve.
 * - Any other non-constant segment is rendered as a linear curve.
 * - Same-time and equal-value segments are not expanded; their source endpoint is preserved.
 *
 * The initial source point is emitted once. Each completed segment then appends only
 * its intermediate samples and exact endpoint `(start, end]`, preventing duplication
 * at boundaries shared by adjacent segments.
 *
 * Curve expansion is performed before playback-range selection so that a subsequent
 * range-index search can retain all generated samples without separately mapping a
 * look-ahead endpoint.
 *
 * Event times in `floatEvents` use the source timeline, whereas
 * `alsGlobalTempoEvents` uses the Arrangement timeline. `arrangementOffsetTime`
 * identifies the Arrangement position corresponding to source time `0` and is used
 * to translate tempo-event times into the source timeline.
 *
 * The input arrays are not modified. Returned events remain in source-time order.
 *
 * @param {TFloatEvent[]} floatEvents __IT IS ASSUMED THAT THERE IS ALWAYS A `DUMMY EVENT` AT INDEX 0__.
 *   Live envelope events. Index `0` must contain a dummy event; real events start at index `1`.
 *   Bezier control parameters, when present, belong to the segment's start event.
 * @param {number} targetNumber The controllerTarget number
 * + `-2`: **PitchBendEvent**
 * + `-1`: **ChannelPressureEvent**
 * + `0` or more: `ControlChangeEvent`
 * @param {TempoEvent[]} alsGlobalTempoEvents Sorted Arrangement tempo map used to determine the sampling interval of each completed segment.
 * @param {number} arrangementOffsetTime Arrangement time corresponding to source time `0`.
 * @param {number=} frequency Sampling frequency in Hz.
 * @returns {TEnvelopeEvent[]} Expanded source-time envelope events, including generated linear and Bezier samples.
 */
export declare const createSourceEnvelopeEvents: (floatEvents: TFloatEvent[], targetNumber: number, alsGlobalTempoEvents: TempoEvent[], arrangementOffsetTime: number, frequency?: number) => TEnvelopeEvent[];
export type TCreateEnvelopeEventMapReturn = [envelopeEventMap: Record<string, TEnvelopeEvent[]>, knownCCEvents: number[], afterFlattenSize: number, preserveSlot?: number];
/**
 * @param {Record<string, TEnvelopeEvent[]>} envelpeEventMap
 * @param {number} knownCCEvents
 * @returns {Record<string, ControlChangeEvent[]>}
 */
export declare const extractCCEventsFrom: (envelpeEventMap: Record<string, TEnvelopeEvent[]>, knownCCEvents: number[]) => Record<string, ControlChangeEvent[]>;
export type TCreateEnvelopeEventsReturn<GEliminate extends boolean | undefined> = [
  envelopeMap: Record<string, TEnvelopeEvent[]>,
  knownCCEvents: number[],
  ...([GEliminate] extends [true] ? [afterFlattenSize: number, reducedEnvelopeCount: number] : [afterFlattenSize: number, preserveSlot?: number]),
];
/**
 * @import { TCreateEnvelopeEventsReturn } from "./cc-event-marshaller.mts";
 */
/**
 * @template {boolean | undefined} GEliminate
 * @template {TCreateEnvelopeEventsReturn<GEliminate>} GReturn
 *
 * @param {LiveTypes.TMidiClip} clip
 * @param {LiveTypes.TControllerTargetMarshaller} trackCCMap
 * @param {TClipPlayback | TPlaybackRange | number} clipPlayback
 * @param {TempoEvent[]} alsGlobalTempoEvents
 * @param {GEliminate=} eliminateEnvelopeEvents
 * @param {number=} frequency Sampling frequency in Hz.
 * @returns {GReturn}
 */
export declare const createEnvelopeEvents: <GEliminate extends boolean | undefined, GReturn = TCreateEnvelopeEventsReturn<GEliminate>>(
  clip: LiveTypes.TMidiClip,
  trackCCMap: LiveTypes.TControllerTargetMarshaller,
  clipPlayback: TClipPlayback | TPlaybackRange | number,
  alsGlobalTempoEvents: TempoEvent[],
  eliminateEnvelopeEvents?: GEliminate,
  frequency?: number,
) => GReturn;
