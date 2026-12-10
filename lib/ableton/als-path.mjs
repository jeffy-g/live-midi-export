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
import { exportLog, isLoggable, GRAY_LEVEL } from "../core/logger.mjs";
import { isa } from "../core/utils.mjs";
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
export const getMasterTrack = (als) => {
  const liveSet = als.Ableton.LiveSet;
  return liveSet.MasterTrack || liveSet.MainTrack;
};
/**
 * + utility function
 * @param {TAbletonAls} als
 */
export const getGlobalTempoNode = (als) => getMasterTrack(als).DeviceChain.Mixer.Tempo;
/**
 * + utility function
 * @param {TAbletonAls} als
 * @returns {TAutomationEnvelope[]}
 */
export const getGlobalTempoAutomationRoots = (als) => {
  return /** @type {TAutomationEnvelope[]} */ (validateAndNormalize(getMasterTrack(als).AutomationEnvelopes.Envelopes.AutomationEnvelope));
};
/**
 * Validates and normalizes the input to always return an array.
 *
 * If the input is falsy, logs a warning and returns `undefined`.
 *
 * @template {unknown} T
 * @param {T | T[] | undefined} subject Input value to normalize
 * @param {string=} msg Warning message to log if subject is falsy
 * @param {1=} isGray use `gray(GRAY_LEVEL)` or `magenta`
 * @returns {T[] | undefined} Normalized array
 */
const validateAndNormalize = (subject, msg, isGray) => {
  if (!subject) {
    if (msg) {
      msg = isGray ? msg.gray(GRAY_LEVEL) : msg.magenta;
      isLoggable() && exportLog("| > ⚠️  " + msg);
    }
    return;
  }
  return isa(subject) ? subject : [subject];
};
/**
 * Additionally, it verifies that Ableton.LiveSet.Tracks.MidiTrack has valid data.
 *
 * This function returns an array of MidiTrack objects.
 * If there are no valid MidiTrack objects, it will log a warning.
 * It is useful for ensuring that the MIDI tracks are correctly parsed from the Ableton Live Set.
 *
 * @param {TAbletonAls} als Ableton Live Set object
 */
export const getMidiTracks = (als) => {
  return validateAndNormalize(als.Ableton.LiveSet.Tracks.MidiTrack, "ALS XML does not have any MidiTrack...".magenta);
};
/**
 * @param {TMidiTrack} track
 * @param {string=} midiTrackName
 */
export const getMidiClipsFromMidiTrack = (track, midiTrackName = "---") => {
  return validateAndNormalize(track.DeviceChain.MainSequencer.ClipTimeable.ArrangerAutomation.Events.MidiClip, `MidiTrack: "${midiTrackName}" has no MidiClip...`, 1);
};
/**
 * ```
 * "/MidiTrack/DeviceChain/MidiOutputRouting/LowerDisplayString/@Value"
 * ```
 * @param {TMidiTrack} midiTrack The source MIDI track.
 * @returns {number} The MIDI output channel as a zero-based index, or `0` if no channel number is found.
 */
export const getMidiOutChannel = (midiTrack) => {
  const targetToken = midiTrack.DeviceChain.MidiOutputRouting.LowerDisplayString.Value;
  const match = /.*?(\d+)\b/.exec(targetToken);
  return (match ? +match[1] : 1) - 1;
};