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
import { exportLog, isLoggable } from "../core/logger.mjs";
import { ceilIndex, floorIndex } from "../core/bn-search.mjs";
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
export const DEFAULT_TEMPEE_EVENTS = [{ bpm: 120, time: 0 }];
/**
 * divide beat by frequency
 * @param {number} bpm
 * @param {number=} [frequency=480]
 * @date 2026/09/08 02:38
 */
export const beatIntervalByFrequency = (bpm, frequency = 480) => bpm / (frequency * 60);
const NO_FIRST_TEMPO_MSG = "| > ⚠️  No tempo at the start — let's fix that 😎";
/**
 * @param {TempoEvent[]} globalTempoEvents Must sort by `time`
 * @param {number} tempoRangeStart TIME IN BEATS
 * @param {number} tempoRangeEnd TIME IN BEATS
 * @returns {TempoEvent[]} new `TempoEvent[]` in range
 * @date 2026/08/14 22:43:11
 */
const extractTempoEventsByRange = (globalTempoEvents, tempoRangeStart, tempoRangeEnd) => {
  /**
   * Tempo Events within range
   * @type {TempoEvent[]}
   */
  const tempoEventsWithinRange = [];
  let startIndex = ceilIndex(globalTempoEvents, tempoRangeStart, "time");
  if (startIndex < 0) return tempoEventsWithinRange;
  const endIndex = floorIndex(globalTempoEvents, tempoRangeEnd, "time") + 1;
  if (endIndex <= startIndex) return tempoEventsWithinRange;
  while (startIndex < endIndex) {
    const tempoEvent = globalTempoEvents[startIndex++];
    tempoEventsWithinRange.push({
      bpm: tempoEvent.bpm,
      time: tempoEvent.time - tempoRangeStart,
    });
  }
  return tempoEventsWithinRange;
};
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
export const createClipTempoEvents = (
  globalTempoEvents,
  clipStartInBeats,
  adjustTimeOftempee,
  clipLength,
) => {
  const tempoRangeStart = clipStartInBeats - adjustTimeOftempee;
  const tempoRangeEnd = tempoRangeStart + clipLength;
  const clipLocalTempoEvents = extractTempoEventsByRange(globalTempoEvents, tempoRangeStart, tempoRangeEnd);
  const firstTempo = clipLocalTempoEvents[0];
  if (!firstTempo || firstTempo.time !== 0) {
    const prevTempoIndex = floorIndex(globalTempoEvents, tempoRangeStart, "time");
    const fallbackBpm = prevTempoIndex < 0 ? 120 : globalTempoEvents[prevTempoIndex].bpm;
    clipLocalTempoEvents.unshift({
      bpm: fallbackBpm,
      time: 0,
    });
  }
  return clipLocalTempoEvents;
};
/** @type {(events: TempoEvent[], at: string) => true | undefined} */
export const isTempeeInvalid = (events, at) => {
  if (events.length === 0) {
    exportLog(`⚠️  ${at}: tempoMap is empty. Using default BPM=120`);
    return true;
  }
};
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
export const decideBaseTempee = (tempoEvents) => {
  if (isTempeeInvalid(tempoEvents, "decideBaseTempee")) {
    return 120;
  }
  let formalBpm;
  const firstTempo = tempoEvents[0];
  const secondTempo = tempoEvents[1];
  if (secondTempo && firstTempo.time === secondTempo.time) {
    if (firstTempo.time === 0) {
      const thirdTempo = tempoEvents[2];
      if (thirdTempo && secondTempo.bpm === thirdTempo.bpm) {
        formalBpm = secondTempo.bpm;
      }
    }
  }
  return formalBpm ? formalBpm : firstTempo.bpm;
};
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
export const convertBeatsToScaledBeats = (time, tempoEvents, baseTempee) => {
  if (isTempeeInvalid(tempoEvents, "convertBeatsToScaledBeats")) tempoEvents = DEFAULT_TEMPEE_EVENTS;
  baseTempee ??= decideBaseTempee(tempoEvents);
  let resultTime = 0;
  const lastTempoIndex = tempoEvents.length - 1;
  for (let tempoIndex = 0; tempoIndex < lastTempoIndex; ) {
    const current = tempoEvents[tempoIndex++];
    const currentTime = current.time;
    const nextTime = tempoEvents[tempoIndex].time;
    if (currentTime === nextTime) continue;
    if (time < nextTime) {
      return resultTime + (time - currentTime) * (baseTempee / current.bpm);
    }
    resultTime += (nextTime - currentTime) * (baseTempee / current.bpm);
  }
  const last = tempoEvents[lastTempoIndex];
  return resultTime + /*deltaBeats*/ (time - last.time) * /*scale*/ (baseTempee / last.bpm);
};
/**
 * @param {NoteEvent[]} source
 * @param {TBeatScaler} scale
 * @returns {NoteEvent[]}
 */
const scaleNoteEvents = (source, scale) => {
  /** @type {NoteEvent[]} */
  const notes = Array(source.length).fill(undefined);
  for (let idx = 0, length = source.length; idx < length; ) {
    const note = source[idx];
    const start = scale(note.time);
    const end = scale(note.time + note.duration);
    notes[idx++] = { pitch: note.pitch, velocity: note.velocity, time: start, duration: end - start };
  }
  return notes;
};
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
export const applyTempeeToEvents = (noteEvents, ccEvents, clipTempoEvents, pitchBends, channelPressures) => {
  if (isTempeeInvalid(clipTempoEvents, "applyTempeeToEvents")) {
    clipTempoEvents = DEFAULT_TEMPEE_EVENTS;
  }
  if (clipTempoEvents[0].time > 0) {
    isLoggable() && exportLog(NO_FIRST_TEMPO_MSG);
    clipTempoEvents.unshift({ time: 0, bpm: clipTempoEvents[0].bpm });
  }
  const scale = createTempoBeatScaler(clipTempoEvents, decideBaseTempee(clipTempoEvents));
  return [scaleNoteEvents(noteEvents, scale), scaleEnvelopeEvents(ccEvents, scale, true), pitchBends && scaleEnvelopeEvents(pitchBends, scale), channelPressures && scaleEnvelopeEvents(channelPressures, scale)];
};
/**
 * + Clip data with an envelope containing the tempo event is constructed based on the `clip` parameter type.
 *
 * @template {TMidiClipData} GMidiClipType
 * @param {GMidiClipType} clip Original note events array. (Must sort by `time`)
 * @param {TempoEvent[]} clipTempoEvents MUST Be `Clip local temp events`.
 * @returns {[newClipData: GMidiClipType, newTempoEvents: [baseTempo: TempoEvent]]}
 *   A new `TMidiClipData` is constructed from the `clip` parameters. (will be update `clipLength` too)
 */
export const applyTempeeTo = (clip, clipTempoEvents) => {
  if (isTempeeInvalid(clipTempoEvents, "applyTempeeTo")) {
    clipTempoEvents = DEFAULT_TEMPEE_EVENTS;
  }
  if (clipTempoEvents[0].time > 0) {
    isLoggable() && exportLog(NO_FIRST_TEMPO_MSG);
    clipTempoEvents.unshift({ time: 0, bpm: clipTempoEvents[0].bpm });
  }
  const baseTempee = decideBaseTempee(clipTempoEvents);
  const scale = createTempoBeatScaler(clipTempoEvents, baseTempee);
  const sourceCCMap = clip.ccMap;
  const ccMap = {};
  for (const ccNumber in sourceCCMap) {
    ccMap[ccNumber] = scaleEnvelopeEvents(sourceCCMap[ccNumber], scale, true);
  }
  const converted = {
    ...clip,
    notes: scaleNoteEvents(clip.notes, scale),
    ccMap,
    clipLength: scale(clip.clipLength),
  };
  //! These envelope events are likely to be limited,
  //! so we'll process them separately to avoid adding properties to the `converted` object.
  if (clip.pitchBends) {
    converted.pitchBends = scaleEnvelopeEvents(clip.pitchBends, scale);
  }
  if (clip.channelPressures) {
    converted.channelPressures = scaleEnvelopeEvents(clip.channelPressures, scale);
  }
  return [converted, [{ bpm: baseTempee, time: 0 }]];
};
/** @type {<GEvent extends TEnvelopeEvent>(sourceEvents: GEvent[], scale: TBeatScaler, asCC?: true) => GEvent[]} */
const scaleEnvelopeEvents = (sourceEvents, scale, asCC) => {
  const sourceLen = sourceEvents.length;
  const converted = Array(sourceLen).fill(undefined);
  if (asCC) {
    for (let idx = 0; idx < sourceLen; ) {
      const event = sourceEvents[idx];
      converted[idx++] = { time: scale(event.time), value: event.value, controller: event.controller };
    }
    return converted;
  }
  for (let idx = 0; idx < sourceLen; ) {
    const event = sourceEvents[idx];
    converted[idx++] = { time: scale(event.time), value: event.value };
  }
  return converted;
};
/**
 * Compile a sorted, nonempty tempo map without changing its segment boundaries.
 * @param {readonly TempoEvent[]} tempoEvents
 * @param {number} baseTempo
 * @returns {TBeatScaler}
 * @import {TBeatScaler} from "./tempo-beat-scaler.mts"
 */
export const createTempoBeatScaler = (tempoEvents, baseTempo) => {
  const tempoEventsLen = tempoEvents.length;
  if (tempoEventsLen === 1) {
    const origin = tempoEvents[0].time;
    const scale = baseTempo / tempoEvents[0].bpm;
    return (time) => (time - origin) * scale;
  }
  const timeLine = new Float64Array(tempoEventsLen);
  const scales = new Float64Array(tempoEventsLen);
  const accumulated = new Float64Array(tempoEventsLen);
  for (let idx = 0, total = 0; idx < tempoEventsLen; ) {
    const event = tempoEvents[idx];
    timeLine[idx] = event.time;
    scales[idx] = baseTempo / event.bpm;
    accumulated[idx] = total;
    const next = tempoEvents[++idx];
    if (next && next.time !== event.time) total += (next.time - event.time) * scales[idx - 1];
  }
  let firstSegment = 0;
  while (firstSegment + 1 < tempoEventsLen && timeLine[firstSegment + 1] === timeLine[0]) firstSegment++;
  let cursor = firstSegment;
  const lastIndex = tempoEventsLen - 1;
  const firstTime = timeLine[0];
  let segmentTime = timeLine[cursor];
  let segmentEnd = cursor < lastIndex ? timeLine[cursor + 1] : Infinity;
  let segmentScale = scales[cursor];
  let segmentTotal = accumulated[cursor];
  return (time) => {
    const previousCursor = cursor;
    if (time < firstTime) {
      cursor = firstSegment;
    } else if (time < segmentTime || (cursor < lastIndex && time >= segmentEnd)) {
      const nextCursor = cursor + 1;
      if (time >= segmentEnd && (nextCursor === lastIndex || time < timeLine[nextCursor + 1])) {
        cursor = nextCursor;
      } else if (time < segmentTime && cursor > 0 && time >= timeLine[cursor - 1]) {
        cursor--;
      } else {
        let low = time >= segmentTime ? nextCursor : 0;
        let high = time >= segmentTime ? lastIndex : cursor - 1;
        let found = 0;
        while (low <= high) {
          const middle = low + ((high - low) >>> 1);
          if (timeLine[middle] <= time) {
            found = middle;
            low = middle + 1;
          } else {
            high = middle - 1;
          }
        }
        cursor = found;
      }
    }
    if (cursor !== previousCursor) {
      segmentTime = timeLine[cursor];
      segmentEnd = cursor < lastIndex ? timeLine[cursor + 1] : Infinity;
      segmentScale = scales[cursor];
      segmentTotal = accumulated[cursor];
    }
    return segmentTotal + (time - segmentTime) * segmentScale;
  };
};