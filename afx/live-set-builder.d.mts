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
 * @file src/afx/live-set-builder.mts
 * @description Build TParsedAbletonLiveSet object from Ableton Live als/xml file.
 */
import type { ILiveAlsReader } from "../io/live-als-reader.mts";
import type { TOptions, TAbletonLiveSet } from "../types/index.mts";
/**
 * @class LiveSetBuilder
 * @description Build TParsedAbletonLiveSet object from Ableton Live als/xml file.
 */
export declare class LiveSetBuilder {
  /** @type {ILiveAlsReader} */
  private reader;
  /**
   * @param {ILiveAlsReader} reader Reader instance for Ableton Live als/xml files.
   */
  constructor(reader: ILiveAlsReader);
  /**
   * Create `TParsedAbletonLiveSet` object from the specified als/xml file.
   *
   * @param {string} alsOrXmlPath Path to Ableton Live als/xml file.
   * @param {TOptions} options Export options.
   * @returns {Promise<TAbletonLiveSet | undefined>} Parsed Ableton Live Set data
   * @throws {Error}
   */
  createLiveSetFrom(alsOrXmlPath: string, options: TOptions): Promise<TAbletonLiveSet | undefined>;
  /**
   * Create `TParsedAbletonLiveSet` object from the specified als/xml file.
   *
   * + then export as **JSON** data
   *
   * @param {string} alsOrXmlPath
   * @param {TOptions} options
   */
  exportAlsProjectJson(alsOrXmlPath: string, options: TOptions): Promise<void>;
  /**
   * Build TParsedAbletonLiveSet object from parsed als data.
   *
   * @param {TAbletonAls}als Parsed Ableton Live als data
   * @param {string} alsBasename Base name of the als file
   * @param {TOptions}opt Export options
   * @returns Built project data
   */
  private buildProject;
}
/**
 * @import { ILiveAlsReader } from "../io/live-als-reader.mts";
 * @import {
 *   TOptions,
 *   TMidiTrackInfo,
 *   TAbletonLiveSet,
 *   TMidiBuilderOptions,
 *   TAbletonAls, TMidiTrack,
 * } from "../types/index.mts";
 */
