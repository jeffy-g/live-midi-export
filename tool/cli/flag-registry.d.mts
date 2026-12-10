/*!
// Copyright jeffy-g 2026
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
 * @file src/tool/cli/flag-registry.mts
 */
import type { ICLIParameters, TYArgsOptionsEntry } from "../../cli-functions.mts";
export type TCLIParameterKey = keyof ICLIParameters;
export type TCLIPreferenceKey = Exclude<TCLIParameterKey, "_" | "help" | "version" | "showLiveColors" | "init">;
export type TPromptFlagEntry = {
  flag: string;
  alias?: string;
  key: TCLIPreferenceKey;
  type?: "array" | "boolean" | "number" | "string";
  array: boolean;
  choices?: readonly unknown[];
  description?: string;
  defaultValue?: unknown;
  names: readonly string[];
};
export type TFlagResolveResult =
  | {
      type: "exact";
      entry: TPromptFlagEntry;
    }
  | {
      type: "candidates";
      entries: TPromptFlagEntry[];
    }
  | {
      type: "none";
    };
export declare const toKebabCase: (value: string) => string;
export declare const normalizeFlagInput: (input: string) => string;
export declare const yargsOptCanonicalEntries: {
  entry: TYArgsOptionsEntry;
  key: keyof ICLIParameters;
  names: string[];
}[];
export declare const yargsOptNameToKey: Map<string, keyof ICLIParameters>;
export declare const preferenceKeys: Set<TCLIPreferenceKey>;
export declare const isPreferenceKey: (key: string) => key is TCLIPreferenceKey;
export declare const promptFlagEntries: TPromptFlagEntry[];
export declare const promptFlagEntryByKey: Map<TCLIPreferenceKey, TPromptFlagEntry>;
export declare const resolveLongFlagKey: (flag: string) => TCLIParameterKey | undefined;
export declare const collectExplicitCliKeys: (argv: string[]) => Set<TCLIParameterKey>;
export declare const toCanonicalParameters: (params: ICLIParameters) => ICLIParameters;
export declare const pickExplicitParameters: (params: ICLIParameters, argv?: string[]) => Partial<ICLIParameters>;
export declare const resolveFlagInput: (input: string) => TFlagResolveResult;
export declare const formatFlagLabel: (entry: TPromptFlagEntry) => string;
export declare const createPreferenceRows: (preference: Partial<Record<TCLIPreferenceKey, unknown>>) => Array<Record<string, unknown>>;
