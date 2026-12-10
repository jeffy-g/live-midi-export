import type { NoteEvent, ControlChangeEvent, TempoEvent } from "@jeffy-g/live-midi-types";
import type { TMidiClipSummary } from "../../types/index.mts";
export declare const GRAY_LEVEL = 12;
export declare const TOP_LV_PREFIX = "| ";
/**
 * A flag indicating whether I/O logging is enabled or disabled.
 */
export declare let isIOEnable: number;
/**
 * Updates the internal logger and toggles the Progress Dashboard usage.
 *
 * Dashboard logging is disabled by default and enabled only when
 * `opts.useDashboard` is explicitly set to `true`.
 *
 * @param {true=} [quiet] When `true`, silences logging (internal logger becomes inactive).
 *   `exportLog()`, `debugInfo()`, `debugWarn()` などは出力しません。
 *
 * @param {object} [opts] Optional logger options.
 * @param {boolean=} [opts.useDashboard] Force enable/disable the Progress Dashboard sink.
 *   Omit to keep the current dashboard setting.
 * @param {boolean=} [opts.withTimestamp] whether enable timestamp
 * @param {"all" | "none" | "parse"=} [opts.logDetails]
 *
 * @remarks
 * - In **browser** environments the dashboard is never enabled, even if `useDashboard: true`.
 * - The default dashboard setting is `false`; CLI users must opt in with `--useDashBoard`.
 * - This function may lazy-import the dashboard only when it will actually be used.
 *
 * @example
 * // Vitest: keep logs but disable the dashboard
 * updateLogger(false, { useDashboard: false });
 *
 * @example
 * // Local terminal: explicitly enable the dashboard
 * updateLogger(false, { useDashboard: true });
 *
 * @example
 * // Fully quiet (useful in noisy integration tests)
 * updateLogger(true);
 *
 * @since 1.17.22
 */
export declare function updateLogger(
  quiet?: true,
  opts?: {
    useDashboard?: boolean;
    withTimestamp?: boolean;
    logDetails?: "all" | "none" | "parse";
  },
): void;
/**
 * Whether logging is enabled or disabled.
 */
export declare const isLoggable: () => boolean;
export interface IDebugLoggerOptions {
  prompt: string;
  /**
   * enable/disable logger
   */
  enabled?: boolean;
  /**
   * e.g - "color: red"
   *  + if spcified then prepend "%c" to ahead of prompt string
   */
  promptStyle?: string;
  extraArgs?: unknown[];
}
/**
 * create custom logger from console object
 * @param {IDebugLoggerOptions} params
 * ```ts
 * const logger = createDebugLogger({
 *   prompt: "%c[AssetsExtras] %s",
 *   promptStyle: "background: silver; color: blue"
 * });
 * ```
 * @version 1.1 add color support
 * @version 1.2 support extra args
 * @version 1.3 fix log location problem
 * @version 2.0 migrate parameters as object
 */
export declare const createDebugLogger: ({ prompt, enabled, promptStyle, extraArgs }: IDebugLoggerOptions) => typeof console.log;
/**
 * Available via **`CLI`** and **`Web`**.
 *
 * Print log message for midi clip export process.
 *
 * **`CAVEAT:`** This logger is **`NOT INTENDED FOR STANDALONE USE`**.
 *
 * + TIP: if need blank line use `exportLog()`
 *
 * @param {string=} logMessage Log message to output.
 * @param {number=} _force Even if the `logDetails` option is set to "none", there is a flag to force logging.
 */
export declare function exportLog(logMessage?: string, _force?: number): void;
/**
 * NOTE: Output only if the environment variable `DEBUG_WARN` is truthy
 *
 * @param {string} message
 * @param {unknown[]} args
 */
export declare function debugWarn(message: string, ...args: unknown[]): void;
/**
 * NOTE: Output only if the environment variable `DEBUG_INFO` is truthy
 * @param {string} tag
 * @param {unknown[]} args
 */
export declare function debugInfo(tag: string, ...args: unknown[]): void;
/** @type {(midi: TMidiClipSummary, ordinal: number) => void} */
export declare const logMidiSummary: (midi: TMidiClipSummary, ordinal: number) => void;
/** @type {(midiTrackName: unknown, midiClipsLen: unknown) => void} */
export declare const logMidiTrackSummary: (midiTrackName: unknown, midiClipsLen: unknown) => void;
/** @type {(eventName: string, size: number, nest?: string) => void} */
export declare const logEventReduced: (eventName: string, size: number, nest?: string) => void;
export declare function dumpEvents(events: NoteEvent[] | ControlChangeEvent[] | TempoEvent[]): void;
