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
 * @file src/lib/ableton/clip-playback-marshaller.mts
 */
import { ensureAsArray } from "../core/utils.mjs";
import { exportLog, isLoggable } from "../core/logger.mjs";
/**
 * @import { LiveTypes, TClipPlayback, TPlaybackRange, NoteEvent } from "./types.mts";
 * @typedef {Pick<LiveTypes.TMidiClip, "CurrentStart" | "CurrentEnd" | "Loop">} TMidiClipTimelineSource
 */
/** caches */
const min = Math.min;
const max = Math.max;
const floor = Math.floor;
/** @type {(note: LiveTypes.TMidiNoteEvent) => boolean} */
const isAgyan = (note) => note.IsEnabled === "false";
/**
 * Calculate all note events at once
 * @param {LiveTypes.TKeyTrack[]} keyTracks
 * @param {number} total
 */
const offsetNoteEventsSize = (keyTracks, total) => {
  var isDead = isAgyan;
  var trackIdx = 0,
    keyTracksLen = keyTracks.length;
  while (trackIdx < keyTracksLen) {
    var keyTrack = keyTracks[trackIdx++];
    var noteEvents = ensureAsArray(keyTrack.Notes.MidiNoteEvent);
    for (var idx = 0, noteEventsLen = noteEvents.length; idx < noteEventsLen; ) {
      if (isDead(noteEvents[idx++])) continue;
      total++;
    }
  }
  return total;
};
/**
 * Count a note event for each `LiveTypes.TKeyTrack`
 * @param {LiveTypes.TMidiNoteEvent[]} noteEvents
 * @param {number} start
 * @param {number} end
 * @param {number} total
 */
const justInAdjustSize = (noteEvents, start, end, total) => {
  var isDead = isAgyan;
  var noteEventsLen = noteEvents.length;
  var idx = 0;
  while (idx < noteEventsLen) {
    var note = noteEvents[idx++];
    if (isDead(note)) continue;
    var time = +note.Time;
    if (time < start) continue;
    if (time >= end) break;
    total++;
  }
  return total;
};
/**
 * @param {LiveTypes.TKeyTrack[]} keyTracks
 * @param {TClipPlayback | TPlaybackRange | number} clipPlayback
 * @returns
 */
export const computeNoteEventSize = (keyTracks, clipPlayback) => {
  var total = 0;
  if (typeof clipPlayback === "number") {
    total = offsetNoteEventsSize(keyTracks, 0);
  } else if ("head" in clipPlayback) {
    for (let trackIdx = 0, keyTracksLen = keyTracks.length; trackIdx < keyTracksLen; ) {
      //! first step - prepare for  `LiveTypes.TKeyTrack`
      const noteEvents = ensureAsArray(keyTracks[trackIdx++].Notes.MidiNoteEvent);
      //! step 1 - apply `head` item
      /** @type {UWrap<TPlaybackRange>} */
      let loopItem = clipPlayback.head;
      let start = loopItem.start,
        end = loopItem.end;
      total = justInAdjustSize(noteEvents, start, end, total);
      //! step 2 - apply `body` item if exists
      const body = clipPlayback.body;
      if (body) {
        ((start = body.start), (end = body.end));
        const windowTotal = justInAdjustSize(noteEvents, start, end, 0);
        total += windowTotal * body.repeat;
      }
      //! step 3 - apply `tail` item if exists
      loopItem = clipPlayback.tail;
      if (!loopItem) continue;
      ((start = loopItem.start), (end = loopItem.end));
      total = justInAdjustSize(noteEvents, start, end, total);
    }
  } else /* TPlaybackRange */ {
    const start = clipPlayback.start;
    const end = clipPlayback.end;
    for (let trackIdx = 0, keyTracksLen = keyTracks.length; trackIdx < keyTracksLen; ) {
      const noteEvents = ensureAsArray(keyTracks[trackIdx++].Notes.MidiNoteEvent);
      total = justInAdjustSize(noteEvents, start, end, total);
    }
  }
  isLoggable() && exportLog(`| - - > ℹ️  computeNoteEventSize: expectedSize=${total}`);
  return total;
};
/**
 * Create a note event for each `LiveTypes.TKeyTrack`
 * @param {LiveTypes.TMidiNoteEvent[]} noteEvents
 * @param {NoteEvent[]} noteBuffer
 * @param {number} pitch
 * @param {number} start
 * @param {number} end
 * @param {number} bufferIndex
 * @param {number=} playbackOffset
 */
const justInAdjust = (noteEvents, noteBuffer, pitch, start, end, bufferIndex, playbackOffset = 0) => {
  var isDead = isAgyan;
  var noteEventsLen = noteEvents.length;
  var idx = 0;
  while (idx < noteEventsLen) {
    var note = noteEvents[idx++];
    if (isDead(note)) continue;
    var time = +note.Time;
    if (time < start) continue;
    if (time >= end) break;
    var velocity = +note.Velocity;
    var duration = +note.Duration;
    if (time + duration >= end) {
      duration -= time + duration - end;
    }
    noteBuffer[bufferIndex++] = {
      time: playbackOffset + time - start,
      duration,
      pitch,
      velocity,
    };
  }
  return bufferIndex;
};
/**
 * Create all note events at once
 * @param {LiveTypes.TKeyTrack[]} keyTracks
 * @param {NoteEvent[]} notes
 * @param {number} notesIndex
 * @param {number} adjustTime
 */
const offsetNoteEvents = (keyTracks, notes, notesIndex, adjustTime) => {
  var isDead = isAgyan;
  var trackIdx = 0,
    keyTracksLen = keyTracks.length;
  for (; trackIdx < keyTracksLen; ) {
    var keyTrack = keyTracks[trackIdx++];
    var pitch = +keyTrack.MidiKey.Value;
    var noteEvents = ensureAsArray(keyTrack.Notes.MidiNoteEvent);
    for (var idx = 0, noteEventsLen = noteEvents.length; idx < noteEventsLen; ) {
      var note = noteEvents[idx++];
      if (isDead(note)) continue;
      notes[notesIndex++] = {
        time: +note.Time - adjustTime,
        duration: +note.Duration,
        pitch,
        velocity: +note.Velocity,
      };
    }
  }
  return notesIndex;
};
/**
 * @param {LiveTypes.TMidiClip} clip
 * @param {TClipPlayback | TPlaybackRange | number} clipPlayback
 */
export const adjustNoteEvents = (clip, clipPlayback) => {
  const keyTracks = ensureAsArray(clip.Notes.KeyTracks.KeyTrack);
  const expectedSize = computeNoteEventSize(keyTracks, clipPlayback);
  if (!expectedSize) return [];
  /** @type {NoteEvent[]} */
  const noteBuffer = Array(expectedSize).fill(undefined);
  let noteBufferIndex = 0;
  if (typeof clipPlayback === "number") {
    noteBufferIndex = offsetNoteEvents(keyTracks, noteBuffer, 0, clipPlayback);
  } else if ("head" in clipPlayback) {
    for (let trackIdx = 0, keyTracksLen = keyTracks.length; trackIdx < keyTracksLen; ) {
      //! first step - prepare for  `LiveTypes.TKeyTrack`
      const keyTrack = keyTracks[trackIdx++];
      const pitch = +keyTrack.MidiKey.Value;
      const sourceNoteEvents = ensureAsArray(keyTrack.Notes.MidiNoteEvent);
      //! step 1 - apply `head` item
      /** @type {UWrap<TPlaybackRange>} */
      let loopItem = clipPlayback.head;
      let start = loopItem.start,
        end = loopItem.end;
      noteBufferIndex = justInAdjust(sourceNoteEvents, noteBuffer, pitch, start, end, noteBufferIndex);
      //! step 2 - apply `body` item if exists
      let playbackOffset = end - start;
      const body = clipPlayback.body;
      if (body) {
        let repeat = body.repeat;
        ((start = body.start), (end = body.end));
        const bodyLength = end - start;
        while (repeat--) {
          noteBufferIndex = justInAdjust(sourceNoteEvents, noteBuffer, pitch, start, end, noteBufferIndex, playbackOffset);
          playbackOffset += bodyLength;
        }
      }
      //! step 3 - apply `tail` item if exists
      loopItem = clipPlayback.tail;
      if (!loopItem) continue;
      ((start = loopItem.start), (end = loopItem.end));
      noteBufferIndex = justInAdjust(sourceNoteEvents, noteBuffer, pitch, start, end, noteBufferIndex, playbackOffset);
    }
  } else /* TPlaybackRange */ {
    const start = clipPlayback.start;
    const end = clipPlayback.end;
    for (let trackIdx = 0, keyTracksLen = keyTracks.length; trackIdx < keyTracksLen; ) {
      const keyTrack = keyTracks[trackIdx++];
      const pitch = +keyTrack.MidiKey.Value;
      const noteEvents = ensureAsArray(keyTrack.Notes.MidiNoteEvent);
      noteBufferIndex = justInAdjust(noteEvents, noteBuffer, pitch, start, end, noteBufferIndex);
    }
  }
  if (expectedSize !== noteBufferIndex) {
    noteBuffer.length = noteBufferIndex;
    console.warn("adjustNoteEvents: did not match the pre-calculated size!".yellow);
  }
  isLoggable() && exportLog(`| - - > ℹ️  createNoteEvents: expectedSize=${expectedSize}, actualNotesSize=${noteBufferIndex}`);
  noteBuffer.sort((a, b) => a.time - b.time);
  return noteBuffer;
};
/**
 * @param {TMidiClipTimelineSource} clip
 * @param {boolean} isOrigin
 * @returns {TClipPlayback | TPlaybackRange | number}
 */
export const calcClipPlayback = (clip, isOrigin) => {
  if (isOrigin) return 0;
  const loop = clip.Loop;
  const clipLength = +clip.CurrentEnd.Value - +clip.CurrentStart.Value;
  const loopStart = +loop.LoopStart.Value;
  const loopEnd = +loop.LoopEnd.Value;
  const headStart = loopStart + +loop.StartRelative.Value;
  if (loop.LoopOn.Value === "false") {
    return { start: headStart, end: loopEnd };
  }
  const headEnd = min(loopEnd, headStart + clipLength);
  /** @type {TClipPlayback} */
  const clipPlayback = {
    head: {
      start: headStart,
      end: headEnd,
    },
  };
  let remaining = clipLength - (headEnd - headStart);
  if (remaining <= 0) return clipPlayback;
  const loopLength = loopEnd - loopStart;
  const repeat = floor(remaining / loopLength);
  if (repeat > 0) {
    clipPlayback.body = {
      start: loopStart,
      end: loopEnd,
      repeat,
    };
    remaining -= loopLength * repeat;
  }
  if (remaining > 0) {
    clipPlayback.tail = {
      start: loopStart,
      end: loopStart + remaining,
    };
  }
  return clipPlayback;
};
/**
 * Resolves the legacy tempo-window adjustment used by `clipMode="origin"`.
 *
 * Origin event times and content length do not depend on clip markers. The
 * Phantom Loop Shift calculation remains here only for tempo extraction.
 *
 * @param {TMidiClipTimelineSource} clip
 * @returns {number}
 */
export const resolveOriginTempoAdjustment = (clip) => {
  const loop = clip.Loop;
  const clipStart = +loop.LoopStart.Value;
  const clipLength = +loop.LoopEnd.Value - clipStart;
  let clipStartOffset = clipStart + +loop.StartRelative.Value;
  if (clipStartOffset >= clipLength) {
    clipStartOffset -= clipLength;
  }
  const lzShift = max(0, -clipStart);
  return clipStartOffset + lzShift;
};