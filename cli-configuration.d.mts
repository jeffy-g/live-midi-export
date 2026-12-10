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
 * @file src/cli-configuration.mts
 * @summary CLI preference file support.
 */
import type { ICLIParameters } from "./cli-functions.mts";
export type TCLIPreference = Partial<Omit<ICLIParameters, "_" | "help" | "version" | "showLiveColors" | "init">>;
export declare const DEFAULT_CLI_PREFERENCE: {
  readonly outDir: "./midi-out";
  readonly include: [];
  readonly exclude: [];
  readonly ppq: 1920;
  readonly clipMode: "clip";
  readonly logLines: 15;
  readonly logDetails: "none";
  readonly parallel: false;
  readonly summary: "text";
  readonly hashScope: "all";
  readonly noEmoji: false;
};
export type TCLIConfigurationInitResult = {
  path: string;
  created: boolean;
};
/**
 * ```
 * `${homedir()}<os.sep>${PREFERENCE_DIRNAME}<os.sep>${PREFERENCE_FILENAME}`
 * ```
 */
export declare const getPreferencePath: () => string;
export declare const readPreference: (path?: string) => Promise<TCLIPreference>;
export declare const initializePreference: (path?: string) => Promise<TCLIConfigurationInitResult>;
export declare const applyPreference: (params: ICLIParameters, preferenceOverride?: TCLIPreference, argv?: string[]) => Promise<ICLIParameters>;
