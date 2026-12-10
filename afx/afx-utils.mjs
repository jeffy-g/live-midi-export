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
 * @file src/afx/afx-utils.mts
 */
import { logEventReduced, logMidiSummary, logMidiTrackSummary } from "../lib/core/logger.mjs";
import { sanitizeName, createUUIDLike, decodeXmlEntities } from "../lib/core/utils.mjs";
import { installControllerTargetMarshaller } from "../lib/ableton/live-constants.mjs";
import { getMidiClipsFromMidiTrack, getMidiOutChannel } from "../lib/ableton/als-path.mjs";
import * as midiClipExtractor from "../lib/ableton/shims.mjs";
/**
 * @import {
 *   TOptions,
 *   TAbletonLiveSet,
 *   TMidiBuilderOptions,
 *   TempoEvent, TMidiTrackInfo,
 *   TMidiClipSummary, TMidiTrack, TMidiClip,
 * } from "../types/index.mts";
 * @import { TProcessMidiClipsCallback, TProcessMidiClipsCallbackEx, TALSSummary } from "./afx-utils.mts";
 */
/**
 * @date 2026/07/02 20:23:01
 */
export const NAME_SUFFIX = "_";
/**
 * ```
 * sanitizeName(someName) + NAME_SUFFIX + ordinal
 * ```
 * @param {string} someName
 * @param {string | number} ordinal
 */
export const normalizeName = (someName, ordinal) => {
  return sanitizeName(someName) + NAME_SUFFIX + ordinal;
};
/**
 * ```
 * "track-" + createUUIDLike()
 * ```
 */
export const createTrackUID = () => "track-" + createUUIDLike();
/**
 * Force "clip" mode if `midiBuilderOptions.mergeTracks` is true.
 * @param {TOptions} options
 * @since v1.17.31
 */
export const forceClipMode = (options) => {
  const mbo = options.midiBuilderOptions;
  if (mbo.mergeTracks) {
    mbo.clipMode = "clip";
  }
};
/**
 * + The `clipMode` option determines whether note and CC event timing and clip length
 * use the active clip timeline (`"clip"`) or unmodified source times with
 * content-derived length (`"origin"`).
 *
 * @param {TMidiClip[]} midiClips
 * @param {TMidiTrack} midiTrack
 * @param {TempoEvent[]} alsGlobalTempoEvents
 * @param {TMidiBuilderOptions} midiOpt
 * @param {TProcessMidiClipsCallback=} onMidiCLipExtracted
 * @returns {TMidiTrackInfo["clips"]}
 */
export const processMidiClips = (midiClips, midiTrack, alsGlobalTempoEvents, midiOpt, onMidiCLipExtracted) => {
  /** @type {TMidiTrackInfo["clips"]} */
  const midiClipJsonMap = {};
  for (let i = 0, L = midiClips.length; i < L; ) {
    const clip = midiClips[i++];
    const [midiClip, reducedEnvelopeCount] = midiClipExtractor.extractMidiClip(clip, midiTrack, midiOpt, alsGlobalTempoEvents);
    if (reducedEnvelopeCount) {
      logEventReduced("Envelope", reducedEnvelopeCount, "- - ");
    }
    logMidiSummary(midiClip, i);
    onMidiCLipExtracted && onMidiCLipExtracted(midiClip);
    midiClipJsonMap[midiClip.id] = midiClip;
  }
  return midiClipJsonMap;
};
/**
 * Export all midi clips contained in a single midi track.
 *
 * @param {TMidiTrack} midiTrack The midi track object to export clips from.
 *   This should be a parsed Ableton Live midi track structure.
 * @param {TOptions} midiBuildOpt Export options object. Controls export behavior for this track.
 * @param {TempoEvent[]} alsGlobalTempoEvents
 * @param {number} channel
 * @param {TProcessMidiClipsCallbackEx=} cb
 * @returns {TMidiTrackInfo | void}
 */
export const processMidiTrack = (midiTrack, midiBuildOpt, alsGlobalTempoEvents, cb) => {
  //! step 1 - check exists midi clips
  const midiTrackName = midiTrack.Name.EffectiveName.Value;
  const midiClips = getMidiClipsFromMidiTrack(midiTrack, midiTrackName);
  if (!midiClips) return;
  //! step 2 - log midi track info and create track cc map
  logMidiTrackSummary(midiTrackName, midiClips.length);
  installControllerTargetMarshaller(midiTrack);
  const channel = getMidiOutChannel(midiTrack);
  //! step 3 - sanitize track name, apply to export context
  const sanitizedTrackName = normalizeName(midiTrackName, midiTrack.Id);
  cb?.updateSubDir(sanitizedTrackName);
  cb?.setIsPercussion(channel === 9);
  //! step 4 - extract midi clips, make midi track json object
  const midiClipJsonMap = processMidiClips(midiClips, midiTrack, alsGlobalTempoEvents, midiBuildOpt, cb);
  const trackLane = {
    originId: midiTrack.Id,
    id: createTrackUID(),
    name: midiTrackName,
    color: midiTrack.Color.Value,
    annotation: decodeXmlEntities(midiTrack.Name.Annotation.Value),
    channel,
    clips: midiClipJsonMap,
    meta: [],
  };
  //! final step - return `TMidiTrackInfo`
  return trackLane;
};
/** @type {(notes: number, ccs: number, tracks: number) => number} */
const estimateMidiBytes = (notes, ccs, tracks) => {
  if (!tracks) return 0;
  //! Header + track chunk overhead, appropriate.
  const header = 14 + tracks * 22;
  //! Note on/off: 3B each + delta (1B tentatively) + end meta event, etc.
  const perNote = 7; //! Average the total on/off values.
  const perCC = 4; //! cc (status, data1, data2, delta)
  return header + notes * perNote + ccs * perCC;
};
/**
 * @param {TAbletonLiveSet} liveSet
 * @returns {TALSSummary}
 */
export const summarizeProject = (liveSet) => {
  let notes = 0,
    ccs = 0,
    clipCount = 0;
  const midiTracks = liveSet.tracks;
  const trackCount = midiTracks.length;
  for (let trackIdx = 0; trackIdx < trackCount; ) {
    const clips = midiTracks[trackIdx++].clips;
    for (const uuid in clips) {
      const clip = clips[uuid];
      notes += clip.notes.length;
      ccs += clip.totalEnvelopeCount;
      clipCount++;
    }
  }
  return {
    tracks: trackCount,
    clips: clipCount,
    notes,
    ccs,
    estBytes: estimateMidiBytes(notes, ccs, trackCount),
  };
};