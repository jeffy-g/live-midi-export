import type { TOptions, TAbletonLiveSet, TMidiBuilderOptions, TempoEvent, TMidiTrackInfo, TMidiClipSummary, TMidiTrack, TMidiClip } from "../types/index.mts";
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
export declare const NAME_SUFFIX = "_";
/**
 * ```
 * sanitizeName(someName) + NAME_SUFFIX + ordinal
 * ```
 * @param {string} someName
 * @param {string | number} ordinal
 */
export declare const normalizeName: (someName: string, ordinal: string | number) => string;
/**
 * ```
 * "track-" + createUUIDLike()
 * ```
 */
export declare const createTrackUID: () => string;
/**
 * Force "clip" mode if `midiBuilderOptions.mergeTracks` is true.
 * @param {TOptions} options
 * @since v1.17.31
 */
export declare const forceClipMode: (options: TOptions) => void;
export type TProcessMidiClipsCallback = (result: TMidiClipSummary, isPercussion?: true) => void;
export type TProcessMidiClipsCallbackEx = TProcessMidiClipsCallback & {
  updateSubDir(sanitizedTrackName: string): void;
  setIsPercussion(isPercussion: boolean): void;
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
export declare const processMidiClips: (midiClips: TMidiClip[], midiTrack: TMidiTrack, alsGlobalTempoEvents: TempoEvent[], midiOpt: TMidiBuilderOptions, onMidiCLipExtracted?: TProcessMidiClipsCallback) => TMidiTrackInfo["clips"];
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
export declare const processMidiTrack: (midiTrack: TMidiTrack, midiBuildOpt: TMidiBuilderOptions, alsGlobalTempoEvents: TempoEvent[], cb?: TProcessMidiClipsCallbackEx) => TMidiTrackInfo | void;
export type TALSSummary = {
  tracks: number;
  clips: number;
  notes: number;
  ccs: number;
  /**
   * midi data total byte (exclude meta event etc)
   */
  estBytes: number;
};
/**
 * @param {TAbletonLiveSet} liveSet
 * @returns {TALSSummary}
 */
export declare const summarizeProject: (liveSet: TAbletonLiveSet) => TALSSummary;
