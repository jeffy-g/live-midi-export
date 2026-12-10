import { logEventReduced } from "../../lib/core/logger.mjs";
import { compactTimedEventsByValue } from "../midi/midi-util.mjs";
/**
 * @import { TempoEvent } from "@jeffy-g/live-midi-types";
 */
/** @type {TEliminateEventsComparator} */
const idDiff = (a, b) => a !== b;
/**
 * Eliminates duplicate tempo events.
 *
 * @param {TempoEvent[]} tempoEvents - The array of tempo events to process. (__`length > 0`__)
 * @returns A new array with consecutive redundant tempo values removed.
 * @date 2025/7/24 1:43:10
 * @version 2.0
 */
export const compactTempoEvents = (tempoEvents) => {
  do {
    if (tempoEvents[0].time === 0) {
      let index = 1;
      while (tempoEvents[index++]?.time === 0);
      if (index > tempoEvents.length) break;
      const lastZeroTimeEventIndex = index - 2;
      if (lastZeroTimeEventIndex > 0 && tempoEvents[index - 1].bpm === tempoEvents[lastZeroTimeEventIndex].bpm) {
        tempoEvents = tempoEvents.slice(lastZeroTimeEventIndex);
      }
    }
  } while (0);
  const buffer = [];
  compactTimedEventsByValue(tempoEvents, buffer, "bpm", idDiff);
  return buffer;
};
/** @type {(alsGlobalTempoEvents: TempoEvent[]) => TempoEvent[]} */
export const handleElimination = (alsGlobalTempoEvents) => {
  const beforeEventLen = alsGlobalTempoEvents.length;
  alsGlobalTempoEvents = compactTempoEvents(alsGlobalTempoEvents);
  if (beforeEventLen - alsGlobalTempoEvents.length) {
    logEventReduced("tempo", beforeEventLen - alsGlobalTempoEvents.length);
  }
  return alsGlobalTempoEvents;
};