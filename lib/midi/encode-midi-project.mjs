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
 * @file src/lib/midi/encode-midi-project.mts
 */
import { writeMidi } from "@jeffy-g/live-midi-types/midi10-smf-io";
import { finalizeSMFTrack, TRACK_END_ANCHOR_CC } from "./midi-track-util.mjs";
/**
 * @import { MidiData, TTrackEvents } from "@jeffy-g/live-midi-types/midi10-smf-types";
 * @import { NoteEvent, TMidiTrackInfo, TMidiClipSummary, TParsedAbletonLiveSet, MetaTextEvent } from "../../types/index.mts";
 */
const floor = Math.floor;
/**
 * @param {NoteEvent[]} clipNotes
 * @param {TTrackEvents} toBuffer
 * @param {number} channel
 * @param {number} ppq
 * @param {number} clipStartInBeats
 */
const encodeNoteEvents = (clipNotes, toBuffer, channel, ppq, clipStartInBeats) => {
  for (let idx = 0, clipNotesLen = clipNotes.length; idx < clipNotesLen; ) {
    const note = clipNotes[idx++];
    const noteTime = note.time + clipStartInBeats;
    const ticks = floor(noteTime * ppq);
    const noteNumber = note.pitch;
    const noteEndTicks = floor((noteTime + note.duration) * ppq);
    toBuffer.push(
      {
        deltaTime: 0,
        absoluteTime: ticks,
        channel,
        noteNumber,
        type: 9 /* ESMFEventType.noteOn */,
        velocity: note.velocity | 0,
      },
      {
        deltaTime: 0,
        absoluteTime: noteEndTicks,
        channel,
        noteNumber,
        type: 8 /* ESMFEventType.noteOff */,
        velocity: 0,
      },
    );
  }
};
/**
 * @param {TMidiClipSummary["ccMap"]} ccMap
 * @param {TTrackEvents} toBuffer
 * @param {number} channel
 * @param {number} ppq
 * @param {number} clipStartInBeats
 */
const encodeCCEvents = (ccMap, toBuffer, channel, ppq, clipStartInBeats) => {
  for (const ccNumber in ccMap) {
    const ccEvents = ccMap[ccNumber];
    for (let idx = 0, ccEventsLen = ccEvents.length; idx < ccEventsLen; ) {
      const ccEvent = ccEvents[idx++];
      toBuffer.push({
        deltaTime: 0,
        absoluteTime: floor((ccEvent.time + clipStartInBeats) * ppq),
        channel,
        controllerType: ccEvent.controller,
        type: 11 /* ESMFEventType.controller */,
        value: ccEvent.value | 0,
      });
    }
  }
};
/**
 * @param {TMidiTrackInfoEncode} track
 * @param {number} ppq
 * @param {true=} exportEachClipAsis export eash clip as is
 * @returns {TTrackEvents[]}
 */
const encodeAlsTrackEvents = (track, ppq, exportEachClipAsis) => {
  const channel = track.channel;
  const clips = track.clips;
  /** @type {TTrackEvents} */
  const trackEvents = [{ deltaTime: 0, absoluteTime: 0, text: track.name, type: 3 /* ESMFEventType.trackName */ }];
  let lastClipLengthBeat = 0;
  for (const uuid in clips) {
    const clip = clips[uuid];
    const offset = exportEachClipAsis ? 0 : clip.clipStartInBeats;
    if (lastClipLengthBeat < offset + clip.clipLength) lastClipLengthBeat = offset + clip.clipLength;
    if (channel !== 9) {
      trackEvents.push({
        deltaTime: 0,
        absoluteTime: floor(offset * ppq),
        channel,
        programNumber: clip.programChange,
        type: 12 /* ESMFEventType.programChange */,
      });
    }
  }
  for (const uuid in clips) {
    const clip = clips[uuid];
    encodeNoteEvents(clip.notes, trackEvents, channel, ppq, exportEachClipAsis ? 0 : clip.clipStartInBeats);
  }
  for (const uuid in clips) {
    const clip = clips[uuid];
    encodeCCEvents(clip.ccMap, trackEvents, channel, ppq, exportEachClipAsis ? 0 : clip.clipStartInBeats);
  }
  //! terminate track by cc evnet 31 (TRACK_END_ANCHOR_CC)
  //! Some players ignore End of Track when determining clip length.
  trackEvents.push({
    deltaTime: 0,
    absoluteTime: floor(lastClipLengthBeat * ppq),
    channel,
    controllerType: TRACK_END_ANCHOR_CC,
    type: 11 /* ESMFEventType.controller */,
    value: 0,
  });
  //! In most cases, there will be no subsequent midi events.
  //! check Pitch Bend Events each clip
  for (const uuid in clips) {
    const clip = clips[uuid];
    const pitchBends = clip.pitchBends;
    if (!pitchBends) continue;
    const offset = exportEachClipAsis ? 0 : clip.clipStartInBeats;
    for (let eventIndex = 0, eventCount = pitchBends.length; eventIndex < eventCount; ) {
      const event = pitchBends[eventIndex++];
      trackEvents.push({
        deltaTime: 0,
        absoluteTime: floor((event.time + offset) * ppq),
        channel,
        type: 14 /* ESMFEventType.pitchBend */,
        value: floor(event.value),
      });
    }
  }
  //! check Channel Pressure Events each clip
  for (const uuid in clips) {
    const clip = clips[uuid];
    const pressures = clip.channelPressures;
    if (!pressures) continue;
    const offset = exportEachClipAsis ? 0 : clip.clipStartInBeats;
    for (let eventIndex = 0, eventCount = pressures.length; eventIndex < eventCount; ) {
      const event = pressures[eventIndex++];
      trackEvents.push({
        deltaTime: 0,
        absoluteTime: floor((event.time + offset) * ppq),
        channel,
        type: 13 /* ESMFEventType.channelAftertouch */,
        amount: event.value | 0,
      });
    }
  }
  if (track.meta) encodeTextEvents(track.meta, ppq, trackEvents);
  return trackEvents;
};
/** @type {(meta: MetaTextEvent[], ppq: number, toBuffer: TTrackEvents) => TTrackEvents} */
const encodeTextEvents = (meta, ppq, toBuffer) => {
  for (let idx = 0, metasLen = meta.length; idx < metasLen; ) {
    const textEvent = meta[idx++];
    toBuffer.push({
      deltaTime: 0,
      absoluteTime: floor(textEvent.time * ppq),
      text: textEvent.text,
      type: textEvent.type,
    });
  }
  return toBuffer;
};
/**
 * Convert the MIDI object to an array.
 * @param {TAbletonLiveSetMidi} alsObject
 * @param {true=} exportEachClipAsis export eash clip as is
 * @returns {Uint8Array}
 * @date 2026/09/27 02:49
 * @import { TMidiTrackInfoEncode, TAbletonLiveSetMidi } from "./encode-midi-project.mts"
 */
export const encode = (alsObject, exportEachClipAsis) => {
  const data = toPrecompileMidi(alsObject, exportEachClipAsis);
  return writeMidi(data);
};
/**
 * @param {TAbletonLiveSetMidi} alsObject
 * @param {true=} exportEachClipAsis export eash clip as is
 * @returns {MidiData}
 * @date 2026/09/27 02:49
 */
export const toPrecompileMidi = (alsObject, exportEachClipAsis) => {
  const sourceTracks = alsObject.tracks;
  const ticksPerBeat = alsObject.ticksPerQuarter;
  /** @type {TTrackEvents} */
  const conductor = [
    {
      absoluteTime: 0,
      deltaTime: 0,
      text: alsObject.alsName,
      type: 3 /* ESMFEventType.trackName */,
    },
  ];
  encodeTextEvents(alsObject.meta, ticksPerBeat, conductor);
  const tempos = alsObject.tempoAutomation;
  for (let idx = 0, length = tempos.length; idx < length; ) {
    const tempo = tempos[idx++];
    conductor.push({
      deltaTime: 0,
      absoluteTime: floor(tempo.time * ticksPerBeat),
      microsecondsPerBeat: floor(60000000 / tempo.bpm),
      type: 81 /* ESMFEventType.setTempo */,
    });
  }
  /** @type {TTrackEvents[]} */
  const tracks = Array(sourceTracks.length + 1);
  finalizeSMFTrack(conductor);
  tracks[0] = conductor;
  for (let idx = 0, length = sourceTracks.length; idx < length; ) {
    const trackEvents = encodeAlsTrackEvents(sourceTracks[idx], ticksPerBeat, exportEachClipAsis);
    tracks[++idx] = trackEvents;
    finalizeSMFTrack(trackEvents);
  }
  return { header: { format: 1, numTracks: tracks.length, ticksPerBeat }, tracks };
};