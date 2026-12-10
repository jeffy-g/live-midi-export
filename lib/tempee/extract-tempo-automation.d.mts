import type { TempoEvent, TAbletonAls, TAutomationEnvelope } from "../../types/index.mts";
/**
 * @param {TAbletonAls} als
 * @param {(msg: string) => void=} [logger]
 * @returns {[initialBpm: number, automationEnvlope: TAutomationEnvelope]}
 */
export declare const resolveGlobalTempoEnvelope: (als: TAbletonAls, logger?: (msg: string) => void) => [initialBpm: number, automationEnvlope: TAutomationEnvelope];
/**
 * Extracts tempo automation events from Ableton LiveSet XML.
 *
 * + __`SPEC:`__ __Events with duplicate/same value are unprocessed__.
 *   + It was determined that retaining events with different time and the same value,
 *     such as the tempo event placed at the beginning of the clip in the arrangement view, makes clip extraction easier.
 *
 * @param {TAbletonAls} als
 * @param {number=} [stepsPerSegment=20]
 * @returns {TempoEvent[]} Array of tempo events.
 * @version 2.0 (2026/08/23)
 * ```
 * const tempoEvents = extractGlobalTempoEvents(alsJson as TAbletonAls);
 * ```
 */
export declare const extractGlobalTempoEvents: (als: TAbletonAls, stepsPerSegment?: number) => TempoEvent[];
