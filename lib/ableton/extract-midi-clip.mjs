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
 * @file src/lib/ableton/extract-midi-clip.mts
 * @summary Extracts MIDI note and CC data from an Ableton Live MidiClip object.
 */
import { decodeXmlEntities, createUUIDLike } from "../core/utils.mjs";
import { exportLog, isLoggable } from "../core/logger.mjs";
import { toMidiClipName /* eliminateDuplicatesByController */ } from "../midi/midi-util.mjs";
import { createEnvelopeEvents, extractCCEventsFrom } from "./cc-event-marshaller.mjs";
import { calcClipPlayback, adjustNoteEvents, resolveOriginTempoAdjustment } from "./clip-playback-marshaller.mjs";
/**
 * Converts one `MidiClip` object parsed from an ALS document into a {@link TMidiClipSummary} intermediate object.
 *
 * **Live clip playback is resolved while building this intermediate object.** Raw note and envelope event times use the clip source timeline. Before returning, this
 * function calls {@link calcClipPlayback} and applies the resulting playback contract to both notes and envelopes. SMF events are encoded in a later export stage.
 *
 * ### `clipMode="clip"`
 *
 * The active playback range is resolved from `CurrentStart`, `CurrentEnd`, `LoopStart`, `LoopEnd`, `StartRelative`, and `LoopOn`. Loop playback is unfolded into its
 * `head`, repeated `body`, and optional `tail`; events outside those ranges are removed and notes crossing a range end are clipped. Repeated events are copied to their
 * playback times.
 * `OutMarker` and `HiddenLoop*` are not treated as playback boundaries.
 *
 * ### `clipMode="origin"`
 *
 * Playback-range filtering and loop unfolding are bypassed. Enabled source notes and rendered source envelope events retain their source-relative times.
 * `adjustTimeOftempee` is calculated separately for tempo-window extraction and does not shift the returned MIDI events.
 *
 * In both modes, returned note, CC, Pitch Bend, and Channel Pressure times exclude the Arrangement placement. `clipStartInBeats` retains `MidiClip.Time` separately so a
 * later track/project encoder can place the already playback-mapped clip on the Arrangement timeline.
 *
 * @param {LiveTypes.TMidiClip} clip Raw `MidiClip` parsed from the ALS document.
 * @param {LiveTypes.TMidiTrack} midiTrack Parent `MidiTrack`, used to resolve envelope controller targets and track metadata.
 * @param {TMidiBuilderOptions} midiOpt Clip playback, envelope interpolation, and elimination options.
 * @param {TempoEvent[]} maybeAlsGlobalTempoEvents Sorted Arrangement tempo map used while expanding time-dependent envelope interpolation.
 * @returns {[midiClip: TMidiClipSummary, reducedEnvelopeCount?: number]} The playback-mapped intermediate clip object and, when elimination is enabled, the number of
 *   removed envelope events.
 *
 * @example
 * const [midiClip, reducedEnvelopeCount] = extractMidiClip(
 *   clip, midiTrack, midiBuilderOptions, alsGlobalTempoEvents
 * );
 *
 * @todo extractMidiClipArray() で複数 clip 同時処理への対応
 * @date 2025/07/20 00:46:13 - knownCCEvents の注入
 * @date 2026/08/27 12:56:03 - cc event を map のまま `ccMap` として保持
 */
export function extractMidiClip(clip, midiTrack, midiOpt, maybeAlsGlobalTempoEvents) {
  const isOrigin = midiOpt.clipMode === "origin";
  const clipPlayback = calcClipPlayback(clip, isOrigin);
  const adjustTimeOftempee = isOrigin ? resolveOriginTempoAdjustment(clip) : 0;
  const notes = adjustNoteEvents(clip, clipPlayback);
  const [envelopeMap, knownCCEvents, totalEnvelopeCount, reducedEnvelopeCount] = createEnvelopeEvents(clip, midiTrack, clipPlayback, maybeAlsGlobalTempoEvents, !!midiOpt.eliminateEnvelopeEvents, midiOpt.envelopeSamplingFrequency);
  const currentStart = clip.CurrentStart,
    currentEnd = clip.CurrentEnd;
  const clipLength = isOrigin ? computeOriginClipLength(notes, envelopeMap) : +currentEnd.Value - +currentStart.Value;
  const clipName = toMidiClipName(clip);
  let programChange = +clip.ProgramChange.Value;
  if (programChange < 0) programChange = 0;
  isLoggable() && exportLog(`| - >⚡ Done MidiClip: "${clipName}", mode: "${midiOpt.clipMode}", clipLength=${clipLength}`);
  return [
    /* TMidiClipSummary */ {
      /* TClipSummary */
      originId: clip.Id,
      id: "clip-" + createUUIDLike(),
      color: clip.Color.Value,
      disabled: clip.Disabled.Value === "true",
      clipName,
      trackName: midiTrack.Name.EffectiveName.Value,
      annotation: decodeXmlEntities(clip.Annotation.Value),
      /* TMidiClipData */
      clipStartInBeats: +clip.Time,
      adjustTimeOftempee,
      clipLength,
      knownCCEvents,
      notes,
      ccMap: extractCCEventsFrom(envelopeMap, knownCCEvents),
      /* TMidiClipDataExtended */
      totalEnvelopeCount,
      pitchBends: envelopeMap[-2 /* ESpecialControllerTarget.PitchBend */],
      channelPressures: envelopeMap[-1 /* ESpecialControllerTarget.ChannelPressure */],
      programChange,
      /* LiveTypes.TMidiClipData<GRawData> */
      raw: {
        CurrentStart: currentStart,
        CurrentEnd: currentEnd,
        Loop: clip.Loop,
      },
    },
    reducedEnvelopeCount,
  ];
}
/** @type {(notes: NoteEvent[], envelopeEventMap: Record<string, TEnvelopeEvent[]>) => number} */
export const computeOriginClipLength = (notes, envelopeEventMap) => {
  let contentEnd = 0;
  for (let idx = 0, noteCount = notes.length; idx < noteCount; ) {
    const note = notes[idx++];
    const noteEnd = note.time + note.duration;
    if (noteEnd > contentEnd) contentEnd = noteEnd;
  }
  for (const targetNumber in envelopeEventMap) {
    const envelope = envelopeEventMap[targetNumber];
    for (let idx = 0, eventCount = envelope.length; idx < eventCount; ) {
      const eventTime = envelope[idx++].time;
      if (eventTime > contentEnd) contentEnd = eventTime;
    }
  }
  return contentEnd;
};
/**
 * @import {
 *   NoteEvent, ControlChangeEvent, TMidiClipSummary,
 *   TMidiBuilderOptions
 * } from "../../types/index.mts";
 * @import * as LiveTypes from "../../types/live.mjs";
 */