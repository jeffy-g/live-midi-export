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
import * as colors from "colors.tsz";
import { abletonColorPalette } from "@jeffy-g/live-midi-types";
export { abletonColorPalette, getColorFromIndex } from "@jeffy-g/live-midi-types";
/**
 * @import { TMidiTrack, TFloatEvent } from "./types.mts";
 */
/**
 * NOTE: Works on browser and Node (must import `"colors.tsz"`)
 */
export function showLiveColors() {
  const liveColors = abletonColorPalette;
  const count = liveColors.length;
  const bunner = `Ableton Live Color Pallete (${count})`;
  let lines = bunner + "\n";
  for (let i = 0; i < count; ) {
    const c = liveColors[i++];
    lines += `${"   ".hex_bg(c)}`;
    if (i % 14 === 0) lines += "\n";
  }
  colors.log(lines);
}
/**
 * Offset for controller target index in Ableton Live.
 */
export const CONTROLLER_TARGET_OFFSET = 2;
/**
 * Default PPQ (Pulses Per Quarter note). Highest resolution for MIDI export.
 */
export const defaultPPQ = 1920;
/**
 * default `envelopeSamplingFrequency`
 * @date 2026/09/18 00:05:20
 */
export const defaultSamplingFrequency = 120;
/**
 * Internal flags for Ableton Live XML parsing.
 * @property {number} defaultTimeStart - Used as zero point in Ableton's time representation.
 */
export const liveInternalFlags = {
  /**
   * NOTE: Maybe means **0**
   */
  defaultTimeStart: -63072000,
};
/* eslint-disable @stylistic/max-len */
/**
 * MIDI CC number to name map.
 * @see {@link https://anotherproducer.com/online-tools-for-musicians/midi-cc-list/ MIDI CC List for Continuous Controllers}
 * @see {@link https://midi.org/spec-detail MIDI Reference Tables}
 * @type {Array<string | undefined>}
 */
export const ccNameMap =
(
  "Bank Select|Modulation Wheel|Breath Controller||Foot Controller|Portamento Time|Data Entry MSB|Channel Volume|Balance||" +
  "Pan|Expression Controller|Effect Control 1|Effect Control 2|||General Purpose Controller 1|General Purpose Controller 2|General Purpose Controller 3|General Purpose Controller 4|" +
  "||||||||||" +
  "||Bank Select (LSB)|Modulation Wheel (LSB)|Breath Controller (LSB)|Undefined (LSB)|Foot Controller (LSB)|Portamento Time (LSB)|Data Entry (LSB)|Channel Volume (LSB)|" +
  "Balance (LSB)|Undefined (LSB)|Pan (LSB)|Expression Controller (LSB)|Effect Control 1 (LSB)|Effect Control 2 (LSB)|Undefined (LSB)|Undefined (LSB)|General Purpose Controller 1 (LSB)|General Purpose Controller 2 (LSB)|" +
  "General Purpose Controller 3 (LSB)|General Purpose Controller 4 (LSB)|" +
  "||||||||" +
  "||||Sustain Pedal|Portamento|Sostenuto|Soft Pedal|Legato Footswitch|Hold 2|" +
  "Sound Controller 1 (Sound Variation)|Sound Controller 2 (Timbre)|Sound Controller 3 (Release Time)|Sound Controller 4 (Attack Time)|Sound Controller 5 (Brightness)|Sound Controller 6|Sound Controller 7|Sound Controller 8|Sound Controller 9|Sound Controller 10|" +
  "General Purpose Controller 5|General Purpose Controller 6|General Purpose Controller 7|General Purpose Controller 8|Portamento Control||||High Resolution Velocity Prefix||" +
  "|Effects 1 Depth (Reverb Send Level)|Effects 2 Depth (Tremolo Depth)|Effects 3 Depth (Chorus Send Level)|Effects 4 Depth (Detune Depth)|Effects 5 Depth (Phaser Depth)|Data Increment|Data Decrement|Non-Registered Parameter Number LSB|Non-Registered Parameter Number MSB|" +
  "Registered Parameter Number LSB|Registered Parameter Number MSB|||||||||" +
  "||||||||||" +
  "All Sound Off|Reset All Controllers|Local Control On/Off|All Notes Off|Omni Mode Off|Omni Mode On|Mono Mode On|Poly Mode On"
)
  .split("|")
  .map((text) => text || void 0);
/**
 * + __`0`__: PitchBend
 *   + MIDI 1.0: `14bit (0 to 16383, median value 8192)`
 *   + Live: `-8192 to 8191`
 *   ```
 *   // REMARKS: Convert Live to MIDI 1.0
 *   +(FloatEvent.Value) + 8192
 *   ```
 *
 * + __`1`__: ChannelPressure
 *   + MIDI 1.0: `7-bit (0..127)`
 *   + Live: `0 to 127` floating number string
 *
 * @sample `PitchBend` event (line 394) - [**`bezier-curve`**](./bezier-curve.xml)
 */
const _otherEventNames = [
  "PitchBend",
  "ChannelPressure",
];
/**
 * ```
 * return (cc >= 0) ? ccNameMap[cc] : _otherEventNames[cc + 2];
 * ```
 * @param {number} cc
 * @perf visit {@link https://jsbench.me/nmmtzwgxun/1 nullish operator bench #2}
 * @remarks visit {@link https://tsplay.dev/WvOBQw tsplay}
 */
export const getControllerName = (cc) => {
  return (cc >= 0 ? ccNameMap[cc] : _otherEventNames[cc + 2]) ?? "Undefined";
};
/** @type { (pointeeIdStart: number) => (pointeeId: `${number}`) => TResolvedControllerTarget | number | undefined} */
const emitLookupControllerTarget = (pointeeIdStart) => {
  return (pointeeId) => {
    const controllerTargetNumber = +pointeeId - pointeeIdStart;
    if (controllerTargetNumber < -2 /* ESpecialControllerTarget.PitchBend */ || controllerTargetNumber > 127) return;
    return controllerTargetNumber;
  };
};
/**
 * @param {TMidiTrack} midiTrack
 * @date 2026/08/11 13:29:46
 * @nextstep planning to - [`Implement PithBend/ChannelPressure event plan`](./implement-pitchbend_channelpressure-plan.md)
 */
export const installControllerTargetMarshaller = (midiTrack) => {
  const _pointeeId = midiTrack.DeviceChain.MainSequencer.MidiControllers["ControllerTargets.2"].Id;
  if (typeof _pointeeId !== "string") throw new ReferenceError("Emergency situation: This ALS appears to be broken.");
  midiTrack.LookupControllerTarget = emitLookupControllerTarget(+_pointeeId);
};
/**
 * Type guard for `TBezierCurveParameters`.
 * @param {TFloatEvent} floatEvent Bezier curve candidate
 * @returns {bc is Required<TFloatEvent>} `true` if `TBezierCurveParameters`
 */
export const isBezierCurve = (floatEvent) => "CurveControl1X" in floatEvent;
/**
 * @import { TPitchClasses, TPitchClassWithOctave, TResolvedControllerTarget } from "./live-constants.mts";
 */
/**
 * MIDI note number to note name map (e.g. 60 -> "C4").
 * @type {TPitchClassWithOctave[]}
 */
export const noteNumberToNameMap = [];
/**
 * Note name to MIDI note number map (e.g. "C4" -> 60).
 * @type {Record<TPitchClassWithOctave, number>}
 */
export const nameToNoteNumberMap = /** @type {Record<TPitchClassWithOctave, number>} */ ({});
((pitchClasses) => {
  const floor = Math.floor;
  for (let i = 0; i <= 127; i++) {
    const octave = floor(i / 12) - 1;
    const name = /** @type {TPitchClassWithOctave} */ (`${pitchClasses[i % 12]}${octave}`);
    noteNumberToNameMap[i] = name;
    nameToNoteNumberMap[name] = i;
  }
})(
  "C,C#,D,D#,E,F,F#,G,G#,A,A#,B".split(","),
);