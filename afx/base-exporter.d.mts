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
 * @file src/afx/base-exporter.mts
 * @description Interface definitions for MidiClip Exporters
 */
import type { TMidiBuilderOptions } from "../types/index.mts";
/**
 * Minimum allowed PPQ (Pulses Per Quarter note) value for MIDI processing.
 * @constant {number}
 */
export declare const PPQ_MIN = 96;
/**
 * Maximum allowed PPQ (Pulses Per Quarter note) value for MIDI processing.
 * @constant {number}
 */
export declare const PPQ_MAX = 1920;
export type TMidiBuilderOptionWeb = Omit<TMidiBuilderOptions, "liveAppCodeName" | "mergeTracks" | "applyTempeeBurn">;
/**
 * MIDI builder options excluding the automatically managed `liveAppCodeName` field.
 * Used for configuring MIDI export parameters in the worker.
 *
 * ```ts
 * const midiOptions: TMidiBuilderOptionWebPartial = {
 *   ppq: 1920,
 *   eliminateEnvelopeEvents: true, // true or undefined
 *   eliminateTempoEvents: true // true or undefined
 * };
 * ```
 */
export type TMidiBuilderOptionWebPartial = Partial<TMidiBuilderOptionWeb>;
/**
 * Merge provided MIDI builder options with defaults.
 * Validates the `ppq` value to ensure it falls within acceptable range.
 *
 * ```ts
 * const customOptions: TMidiBuilderOptionWebPartial = { ppq: 480 };
 * const mergedOptions = mergeMidiBuilderOptionsWeb(customOptions);
 * if (mergedOptions) {
 *   console.log(`Merged PPQ: ${mergedOptions.ppq}`);
 * } else {
 *   console.error("Invalid PPQ value provided.");
 * }
 * ```
 * @param {TMidiBuilderOptionWebPartial=} midiOpt
 * @returns
 */
export declare const mergeMidiBuilderOptionsWeb: (midiOpt?: TMidiBuilderOptionWebPartial) => TMidiBuilderOptionWeb | null;
/**
 * @import { TMidiBuilderOptions } from "../types/index.mts";
 * @import { TMidiBuilderOptionWebPartial } from "./base-exporter.mts";
 */
