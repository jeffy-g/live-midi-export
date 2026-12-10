import type { TTrackEvents } from "@jeffy-g/live-midi-types/midi10-smf-types";
/**
 * @import { MidiEventWithAbsTime, TTrackEvents } from "@jeffy-g/live-midi-types/midi10-smf-types"
 */
/**
 * Use __`20-31 "Undefined (MSB)"`__
 *
 * Undefined controller used as a synthetic track-length anchor.
 * Some players ignore End of Track when determining clip length.
 */
export declare const TRACK_END_ANCHOR_CC = 31;
/** Keep insertion order for simultaneous events, then derive SMF delta times. */
export declare const finalizeSMFTrack: (tracEvents: TTrackEvents) => void;
/**
 * @param {Array<{ channel: number }>} traks
 * @returns {void}
 */
export declare const checkTrackLength: (
  traks: Array<{
    channel: number;
  }>,
) => void;
