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
import { ensureAsArray } from "../core/utils.mjs";
import { ceilIndex, floorIndex } from "../core/bn-search.mjs";
import { exportLog, isLoggable, GRAY_LEVEL } from "../core/logger.mjs";
import { compactTimedEventsByValue, decideBaseEvent } from "../midi/midi-util.mjs";
import { getControllerName, isBezierCurve } from "./live-constants.mjs";
import { processEnvelopeCompletion, createEnvelopeEvent } from "./envelope-completion.mjs";
/**
 * @import {
 *   LiveTypes, TFloatEvent, TClipPlayback, TPlaybackRange, TempoEvent, ControlChangeEvent, TEnvelopeEvent
 * } from "./types.mts";
 * @import { TEliminateEventsComparator } from "../midi/midi-util.mts";
 */
/**
 * @param {TEnvelopeEvent[]} events
 * @param {TPlaybackRange} range
 */
const countEnvelopeEventsInRange = (events, range) => {
  const startIndex = ceilIndex(events, range.start, "time");
  if (startIndex < 0) return 0;
  const endIndex = floorIndex(events, range.end, "time") + 1;
  return endIndex > startIndex ? endIndex - startIndex : 0;
};
/**
 * Count the CC events emitted by a resolved clip playback contract.
 *
 * The input must already contain expanded Bezier samples and be sorted by time.
 *
 * @param {TEnvelopeEvent[]} events
 * @param {TClipPlayback | TPlaybackRange | number} clipPlayback
 */
export const computeEnvelopeEventSize = (events, clipPlayback) => {
  if (typeof clipPlayback === "number") return events.length;
  if (!("head" in clipPlayback)) {
    return countEnvelopeEventsInRange(events, clipPlayback);
  }
  let size = countEnvelopeEventsInRange(events, clipPlayback.head);
  const body = clipPlayback.body;
  if (body) size += countEnvelopeEventsInRange(events, body) * body.repeat;
  const tail = clipPlayback.tail;
  if (tail) size += countEnvelopeEventsInRange(events, tail);
  return size;
};
/**
 * @param {TEnvelopeEvent[]} events
 * @param {number} startIndex
 * @param {number} endIndex
 * @param {TEnvelopeEvent[]} envelopeBuffer
 * @param {number} bufferIndex
 * @param {number} timeAdjust
 * @date 2026/08/20 17:15:04
 */
const copyEnvelopesTo = (events, startIndex, endIndex, envelopeBuffer, bufferIndex, timeAdjust) => {
  while (startIndex < endIndex) {
    const event = events[startIndex++];
    envelopeBuffer[bufferIndex++] = createEnvelopeEvent(event.time - timeAdjust, event.value, event.controller, event.source);
  }
  return bufferIndex;
};
/**
 * @param {TEnvelopeEvent[]} events
 * @param {TEnvelopeEvent[]} envelopeBuffer
 * @param {number} bufferIndex
 * @param {TPlaybackRange} range
 * @param {number} playbackOffset
 * @param {number=} [repeat=1]
 */
const writeEnvelopeEventsRange = (events, envelopeBuffer, bufferIndex, range, playbackOffset, repeat = 1) => {
  const startIndex = ceilIndex(events, range.start, "time");
  if (startIndex < 0) return bufferIndex;
  const endIndex = floorIndex(events, range.end, "time") + 1;
  if (endIndex <= startIndex) return bufferIndex;
  let start = range.start;
  let sourceLength = range.end - start;
  while (repeat--) {
    bufferIndex = copyEnvelopesTo(events, startIndex, endIndex, envelopeBuffer, bufferIndex, start - playbackOffset);
    playbackOffset += sourceLength;
  }
  return bufferIndex;
};
/**
 * @import { TConvertEventsInner } from "./cc-event-marshaller.mts"
 * @param sourceEvents
 * @param envelopeBuffer
 * @param clipPlayback
 * @param bufferIndex
 * @type {TConvertEventsFunction<TEnvelopeEvent, TEnvelopeEvent>}
 */
const writeEnvelopeEvents = (sourceEvents, envelopeBuffer, clipPlayback, bufferIndex) => {
  if (typeof clipPlayback === "number") {
    for (let eventIndex = 0, eventsLen = sourceEvents.length; eventIndex < eventsLen; ) {
      const event = sourceEvents[eventIndex++];
      envelopeBuffer[bufferIndex++] = createEnvelopeEvent(event.time - clipPlayback, event.value, event.controller, event.source);
    }
    return bufferIndex;
  }
  if (!("head" in clipPlayback)) {
    return writeEnvelopeEventsRange(sourceEvents, envelopeBuffer, bufferIndex, clipPlayback, 0);
  }
  const head = clipPlayback.head;
  bufferIndex = writeEnvelopeEventsRange(sourceEvents, envelopeBuffer, bufferIndex, head, 0);
  let playbackOffset = head.end - head.start;
  const body = clipPlayback.body;
  if (body) {
    const repeat = body.repeat;
    bufferIndex = writeEnvelopeEventsRange(sourceEvents, envelopeBuffer, bufferIndex, body, playbackOffset, repeat);
    playbackOffset += (body.end - body.start) * repeat;
  }
  const tail = clipPlayback.tail;
  if (tail) {
    bufferIndex = writeEnvelopeEventsRange(sourceEvents, envelopeBuffer, bufferIndex, tail, playbackOffset);
  }
  return bufferIndex;
};
/**
 * Marshal one sorted and Bezier-expanded `Envelope` event stream.
 *
 * @param {TEnvelopeEvent[]} events
 * @param {TClipPlayback | TPlaybackRange | number} clipPlayback
 * @todo currently, unused...
 */
export const adjustEnvelopeEvents = (events, clipPlayback) => {
  const expectedSize = computeEnvelopeEventSize(events, clipPlayback);
  const envelopeBuffer = Array(expectedSize).fill(undefined);
  const actualSize = writeEnvelopeEvents(events, envelopeBuffer, clipPlayback, 0);
  if (actualSize !== expectedSize) envelopeBuffer.length = actualSize;
  return envelopeBuffer;
};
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
export const createSourceEnvelopeEvents = (floatEvents, targetNumber, alsGlobalTempoEvents, arrangementOffsetTime, frequency) => {
  const envelopeEvents = [];
  const eventsLen = floatEvents.length;
  if (eventsLen < 2) return envelopeEvents;
  let currentFloatEvent = floatEvents[1];
  let currentTime = +currentFloatEvent.Time;
  let currentValue = +currentFloatEvent.Value;
  let isCurrentBezier = isBezierCurve(currentFloatEvent);
  const ccNumber = targetNumber >= 0 ? targetNumber : void 0;
  //! The first segment owns the initial point.
  //! Emit the initial source point once; completed segments append only (start, end].
  envelopeEvents.push(createEnvelopeEvent(currentTime, currentValue, ccNumber));
  for (let eventIndex = 2; eventIndex < eventsLen; ) {
    const nextFloatEvent = floatEvents[eventIndex++];
    const nextTime = +nextFloatEvent.Time;
    const nextValue = +nextFloatEvent.Value;
    if (nextTime > currentTime && nextValue !== currentValue) {
      processEnvelopeCompletion(envelopeEvents, targetNumber, currentFloatEvent, nextFloatEvent, alsGlobalTempoEvents, arrangementOffsetTime, isCurrentBezier ? true : undefined, frequency);
    } else {
      envelopeEvents.push(createEnvelopeEvent(nextTime, nextValue, ccNumber));
    }
    const isNextBezier = isBezierCurve(nextFloatEvent);
    if (isCurrentBezier && isNextBezier) {
      isLoggable() && exportLog(`| - - - > 🔥 Consecutive Bezier events have been detected 👀, time: ${nextFloatEvent.Time}, value: ${nextFloatEvent.Value}`);
    }
    currentFloatEvent = nextFloatEvent;
    currentTime = nextTime;
    currentValue = nextValue;
    isCurrentBezier = isNextBezier;
  }
  return envelopeEvents;
};
/** @type {(eliminateEnvelopeEvents?: boolean) => unknown[]} */
const emitDummy = (eliminateEnvelopeEvents) => (eliminateEnvelopeEvents ? [{}, [], 0, 0] : [{}, [], 0]);
/**
 * @typedef {[envelopeEventMap: Record<string, TEnvelopeEvent[]>, knownCCEvents: number[], afterFlattenSize: number, preserveSlot?: number]} TCreateEnvelopeEventMapReturn
 */
/**
 * @param {LiveTypes.TClipEnvelope[]} envelopes
 * @param {LiveTypes.TControllerTargetMarshaller} trackCCMap
 * @param {TClipPlayback | TPlaybackRange | number} clipPlayback
 * @param {TempoEvent[]} alsGlobalTempoEvents
 * @param {number=} frequency Sampling frequency in Hz.
 * @returns {TCreateEnvelopeEventMapReturn}
 */
const createEnvelopeEventMap = (clip, trackCCMap, clipPlayback, alsGlobalTempoEvents, frequency) => {
  const envelopes = ensureAsArray(clip.Envelopes.Envelopes?.ClipEnvelope);
  if (!envelopes.length) return emitDummy();
  /** @type {TCreateEnvelopeEventMapReturn[0]} */
  const envelopeEventMap = {};
  /** @type {TCreateEnvelopeEventMapReturn[1]} */
  const knownCCEvents = [];
  const arrangementOffsetTime = +clip.Time;
  let afterFlattenSize = 0;
  for (let envelopeIndex = 0, envelopesLen = envelopes.length; envelopeIndex < envelopesLen; ) {
    const envelope = envelopes[envelopeIndex++];
    const pointeeId = envelope.EnvelopeTarget.PointeeId.Value;
    const targetNumber = trackCCMap.LookupControllerTarget(pointeeId);
    if (targetNumber === void 0) {
      isLoggable() && exportLog("| - - > " + `createEnvelopeEventMap - ⚠️  Unknown PointeeId: ${pointeeId.cyan}`.red);
      continue;
    }
    isLoggable() && exportLog(`| - - > 🧮 Start "${getControllerName(targetNumber).magenta}" ${`(${targetNumber})`.gray(GRAY_LEVEL)} event collection!`);
    const floatEvents = ensureAsArray(envelope.Automation.Events.FloatEvent);
    let envelopeEvents = createSourceEnvelopeEvents(floatEvents, targetNumber, alsGlobalTempoEvents, arrangementOffsetTime, frequency);
    let computeEventsSize;
    if (typeof clipPlayback !== "number") {
      if ((computeEventsSize = computeEnvelopeEventSize(envelopeEvents, clipPlayback))) {
        const envelopeBuffer = Array(computeEventsSize).fill(undefined);
        const resultSize = writeEnvelopeEvents(envelopeEvents, envelopeBuffer, clipPlayback, 0);
        if (resultSize !== computeEventsSize) {
          envelopeBuffer.length = resultSize;
          isLoggable() && exportLog(`| - - > ⚠️  createEnvelopeEventMap: computeEventsSize=${computeEventsSize} resultSize=${resultSize}`);
        }
        envelopeEvents = envelopeBuffer;
      }
    } else {
      computeEventsSize = envelopeEvents.length;
    }
    //! `computeEventsSize` can have a case of `0`.
    if (!computeEventsSize) {
      isLoggable() && exportLog(`| - - - > Envelope Events info: "${getControllerName(targetNumber).magenta}" ${`(${targetNumber})`.gray(GRAY_LEVEL)} event skipped!`);
      continue;
    }
    if (envelopeEvents[0].time > 0) {
      const baseEvent = decideBaseEvent(envelopeEvents, "value");
      envelopeEvents.unshift({ ...baseEvent, time: 0 });
      computeEventsSize++;
    }
    targetNumber >= 0 && knownCCEvents.push(targetNumber);
    isLoggable() && exportLog("| - - - > Envelope Events info: resultSize=" + envelopeEvents.length + " computed=" + computeEventsSize);
    afterFlattenSize += computeEventsSize;
    envelopeEventMap[targetNumber] = envelopeEvents;
  }
  return [envelopeEventMap, knownCCEvents.sort((a, b) => a - b), afterFlattenSize, undefined];
};
/**
 * @param {Record<string, TEnvelopeEvent[]>} envelpeEventMap
 * @param {number} knownCCEvents
 * @returns {Record<string, ControlChangeEvent[]>}
 */
export const extractCCEventsFrom = (envelpeEventMap, knownCCEvents) => {
  /** @type {Record<string, ControlChangeEvent[]>} */
  const ccMap = {};
  for (let idx = 0, length = knownCCEvents.length; idx < length; ) {
    const controller = knownCCEvents[idx++];
    ccMap[controller] = envelpeEventMap[controller];
  }
  return ccMap;
};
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
export const createEnvelopeEvents = (clip, trackCCMap, clipPlayback, alsGlobalTempoEvents, eliminateEnvelopeEvents, frequency) => {
  var createEnvelopeEventMapReturn = createEnvelopeEventMap(clip, trackCCMap, clipPlayback, alsGlobalTempoEvents, frequency);
  if (!eliminateEnvelopeEvents) return /** @type {any} */ (createEnvelopeEventMapReturn);
  var afterEliminatedSize = eliminateEnvelopeEventMap(createEnvelopeEventMapReturn[0]);
  createEnvelopeEventMapReturn[3] = createEnvelopeEventMapReturn[2] - afterEliminatedSize;
  createEnvelopeEventMapReturn[2] = afterEliminatedSize;
  return /** @type {any} */ (createEnvelopeEventMapReturn);
};
const floor = Math.floor;
/** @type {TEliminateEventsComparator} */
const isDiff = (a, b) => floor(a) !== floor(b);
/**
 * + Overwrite `envelopeEventMap`
 * @param {Record<string, TEnvelopeEvent[]>} envelopeEventMap
 * @returns After eliminated cc event total size
 */
const eliminateEnvelopeEventMap = (envelopeEventMap) => {
  let afterEliminatedSize = 0;
  for (const targetNumber in envelopeEventMap) {
    const sourceEnvelopeEvents = envelopeEventMap[targetNumber];
    /** @type {typeof sourceEnvelopeEvents} */
    const envelopeBuffer = [];
    compactTimedEventsByValue(sourceEnvelopeEvents, envelopeBuffer, "value", isDiff);
    envelopeEventMap[targetNumber] = envelopeBuffer;
    afterEliminatedSize += envelopeBuffer.length;
  }
  return afterEliminatedSize;
};