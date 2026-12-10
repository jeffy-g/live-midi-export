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
 * @file src/cli-functions.mts
 * @summary Utility functions extracted from cli-main.mts
 */
import { MidiClipExporter } from "./afx/midi-clip-exporter.mjs";
import type { Options as IYArgsOptions } from "yargs";
import type { ILiveAlsReader } from "./io/index.mts";
import type { TAbletonLiveSet, TOptions } from "./types/index.mts";
export interface ICLIParameters {
  _: string[];
  outDir?: string | string[];
  include?: string[];
  exclude?: string[];
  ppq?: number;
  logEvents?: boolean;
  applyTempee?: boolean;
  dumpMidiJson?: boolean;
  mergeTracks?: boolean;
  eliminateEnvelopeEvents?: boolean;
  eliminateTempoEvents?: boolean;
  /**
   * @default 120
   * @date 2026/09/17 23:44:29
   */
  envelopeSamplingFrequency?: number;
  clipMode: "clip" | "origin";
  pack?: boolean;
  alsObj?: boolean;
  dryRun?: true;
  init?: boolean;
  help?: boolean;
  version?: boolean;
  parallel?: boolean;
  disableColors?: boolean;
  logLines?: number;
  useDashBoard?: boolean;
  withTimestamp?: boolean;
  showLiveColors?: boolean;
  quiet?: true;
  summary?: "text" | "json";
  noEmoji?: boolean;
  hashScope?: "mid" | "all" | "none";
  logDetails?: "parse" | "all" | "none";
}
export type TYArgsOptionsEntry = {
  flag: string;
  option: IYArgsOptions;
};
/** @type {TYArgsOptionsEntry[]} */
export declare const yargsOptEntries: TYArgsOptionsEntry[];
/**
 * Setup configuration based on command line parameters.
 * @param {ICLIParameters} params The command line parameters.
 * @returns {void}
 */
export declare const setupConfiguration: (params: ICLIParameters) => void;
/**
 * Collect files based on command line parameters.
 * @param {ICLIParameters} params The command line parameters.
 * @returns {Promise<string[]>} A promise that resolves to an array of file paths.
 */
export declare const collectFiles: (params: ICLIParameters) => Promise<string[]>;
/**
 * Build export options from parameters.
 *
 * + Here, we clamp the values ​​of the cli parameters to some extent.(`ppq`, `envelopeSamplingFrequency`)
 *
 * @param {ICLIParameters} parameters The command line parameters.
 * @returns {TOptions}
 */
export declare const buildExportOptions: (parameters: ICLIParameters) => TOptions;
/**
 * Error handler for ALS/XML file processing.
 * @param {Error | unknown} e Error object or unknown.
 * @param {string} alsOrXmlPath Path to ALS or XML file.
 */
export declare const onError: (e: Error | unknown, alsOrXmlPath: string) => void;
/**
 * Create a local MIDI clip exporter.
 * @param {ILiveAlsReader} alsReader ALS reader instance.
 * @param {ICLIParameters} params CLI parameters.
 * @returns {MidiClipExporter}
 */
export declare const createLocalExporter: (alsReader: ILiveAlsReader, params: ICLIParameters) => MidiClipExporter;
/**
 * Process each ALS file for export.
 * @param {MidiClipExporter} exporter Exporter instance.
 * @param {string} alsOrXmlPath ALS or XML file path.
 * @param {TOptions} options Export options.
 * @param {boolean} dryRun Dry-run flag.
 * @internal MUST USE CLI Process
 */
export declare const processEachAls: (exporter: MidiClipExporter, alsOrXmlPath: string, options: TOptions, dryRun?: true) => Promise<boolean>;
/**
 * Process ALS summary (dry-run or alsObj mode).
 * @param {TAbletonLiveSet} alsSet ALS set object.
 * @param {string} alsPath ALS file path.
 */
export declare const processALSSummary: (alsSet: TAbletonLiveSet, alsPath: string) => void;
