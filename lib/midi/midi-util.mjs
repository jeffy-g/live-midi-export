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
import { createHexKey } from "../core/utils.mjs";
const MIDI_CLIP_PREFIX = "midiclip-";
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
export const toMidiClipName = (clip) => clip.Name.Value || `${MIDI_CLIP_PREFIX}${createHexKey()}`;
const _isnan = Number.isNaN;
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
export const livePositionToBeats = (position, timeSignature = "4/4") => {
  let bar, beat, sixteenth;
  let beatsPerBar;
  {
    let x = position.indexOf(".");
    bar = +position.slice(0, x);
    let x2 = position.indexOf(".", x + 1);
    beat = +position.slice(x + 1, x2);
    sixteenth = +position.slice(x2 + 1);
    timeSignature || (timeSignature = "4/4");
    x = timeSignature.indexOf("/");
    beatsPerBar = +timeSignature.slice(0, (x > 0 && x) || void 0);
  }
  if (_isnan(bar) || _isnan(beat) || _isnan(sixteenth) || _isnan(beatsPerBar)) {
    throw new Error("Invalid input format.");
  }
  const totalBeats = (bar - 1) * beatsPerBar + (beat - 1) + (sixteenth - 1) / 4;
  return totalBeats;
};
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
export const getBeatNumber = (barBeatTick, timeSignature, ticksPerBeat = 480) => {
  let bar, beat, tick;
  let numerator, denominator;
  {
    let x = barBeatTick.indexOf(".");
    bar = +barBeatTick.slice(0, x) - 1;
    let x2 = barBeatTick.indexOf(".", x + 1);
    beat = +barBeatTick.slice(x + 1, x2) - 1;
    tick = +barBeatTick.slice(x2 + 1) | 0;
    timeSignature || (timeSignature = "4/4");
    x = timeSignature.indexOf("/");
    numerator = +timeSignature.slice(0, (x > 0 && x) || void 0);
    denominator = (x > 0 && +timeSignature.slice(x + 1)) || void 0;
  }
  const beatsPerBar = numerator;
  const inv = (denominator || 4) / (ticksPerBeat * 4);
  return bar * beatsPerBar + beat + tick * inv;
};
const min = Math.min,
  max = Math.max,
  floor = Math.floor,
  round = Math.round;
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
export const beatsToLivePosition = (beats, timeSignature = "4/4") => {
  timeSignature || (timeSignature = "4/4");
  const x = timeSignature.indexOf("/");
  const beatsPerBar = +timeSignature.slice(0, (x > 0 && x) || void 0);
  if (_isnan(beats) || _isnan(beatsPerBar)) throw new Error("Invalid input.");
  let bar = floor(beats / beatsPerBar) + 1;
  const beatRemainder = beats % beatsPerBar;
  let beat = floor(beatRemainder) + 1;
  const _EPS = 1e-10;
  const frac = min(1 - _EPS, max(0, beatRemainder - floor(beatRemainder)));
  let sixteenth = round(frac * 4);
  if (sixteenth === 4) {
    sixteenth = 0;
    beat += 1;
    if (beat > beatsPerBar) {
      beat = 1;
      bar += 1;
    }
  }
  return `${bar}.${beat}.${sixteenth + 1}`;
};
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
export const compactTimedEventsByValue = (events, buffer, propName, isDiffValue) => {
  const eventsLen = events.length;
  if (eventsLen === 0) return;
  let current = events[0];
  let lastOutputValue;
  for (let idx = 1; idx < eventsLen; ) {
    const next = events[idx++];
    if (current.time !== next.time) {
      if (lastOutputValue === void 0 || isDiffValue(lastOutputValue, current[propName])) {
        buffer.push(current);
        lastOutputValue = current[propName];
      }
    }
    current = next;
  }
  if (lastOutputValue === void 0 || isDiffValue(lastOutputValue, current[propName])) {
    buffer.push(current);
  }
};
/**
 * @template {string} GValueKey
 * @template {{ time: number } & { [prop in GValueKey]: number }} GEvent
 * @param {GEvent[]} envlopeEvents
 * @param {GValueKey} prop
 * @returns {GEvent}
 */
export const decideBaseEvent = (envlopeEvents, prop) => {
  let baseEvent;
  const firstEvent = envlopeEvents[0];
  const secondEvent = envlopeEvents[1];
  if (secondEvent && firstEvent.time === secondEvent.time) {
    if (firstEvent.time === 0) {
      const thirdEvent = envlopeEvents[2];
      if (thirdEvent && secondEvent[prop] === thirdEvent[prop]) {
        baseEvent = secondEvent;
      }
    }
  }
  return baseEvent ? baseEvent : firstEvent;
};
/**
 * @import { TMidiClip } from "../../types/index.mts";
 * @import { TLiveBarBeatTick, TTimeSignature } from "./midi-util.mts";
 */