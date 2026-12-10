/**
 * @import { MidiEventWithAbsTime, TTrackEvents } from "@jeffy-g/live-midi-types/midi10-smf-types"
 */
/**
 * Use __`20-31 "Undefined (MSB)"`__
 *
 * Undefined controller used as a synthetic track-length anchor.
 * Some players ignore End of Track when determining clip length.
 */
export const TRACK_END_ANCHOR_CC = 31;
const compareAbsoluteTime = (a, b) => a.absoluteTime - b.absoluteTime;
/** Keep insertion order for simultaneous events, then derive SMF delta times. */
export const finalizeSMFTrack = (tracEvents) => {
  tracEvents.sort(compareAbsoluteTime);
  let previousTime = 0;
  for (let idx = 0, length = tracEvents.length; idx < length; ) {
    const event = tracEvents[idx++];
    event.deltaTime = event.absoluteTime - previousTime;
    previousTime = event.absoluteTime;
  }
  tracEvents.push({ absoluteTime: previousTime, deltaTime: 0, type: 47 /* ESMFEventType.endOfTrack */ });
};
const TRACKLENGTH_LIMIT = 16;
/**
 * @param {Array<{ channel: number }>} traks
 * @returns {void}
 */
export const checkTrackLength = (traks) => {
  const tracksLen = traks.length;
  let errMsg;
  let hasPercussion;
  for (let idx = 0; idx < tracksLen; ) {
    if (traks[idx++].channel === 9) {
      hasPercussion = true;
      break;
    }
  }
  if (tracksLen === 0) {
    errMsg = "No trackInfos provided to Build Merged Midi.";
  } else if (tracksLen > TRACKLENGTH_LIMIT - +!hasPercussion) {
    errMsg = `Too many tracks to merge: ${tracksLen}, hasPercussion: ${!!hasPercussion}. Limit is ${TRACKLENGTH_LIMIT} with percussion track.`;
  }
  if (errMsg) throw new Error(errMsg);
};