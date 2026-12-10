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
import { homedir, platform } from "node:os";
import { ufs, isObject, isUFSError } from "./lib/core/utils.mjs";
import { defaultPPQ } from "./lib/ableton/live-constants.mjs";
import { isPreferenceKey, pickExplicitParameters, toCanonicalParameters } from "./tool/cli/flag-registry.mjs";
const PREFERENCE_DIRNAME = ".lme";
const PREFERENCE_FILENAME = "preference.json";
export const DEFAULT_CLI_PREFERENCE = {
  outDir: "./midi-out",
  include: [],
  exclude: [],
  ppq: defaultPPQ,
  clipMode: "clip",
  logLines: 15,
  logDetails: "none",
  parallel: false,
  summary: "text",
  hashScope: "all",
  noEmoji: false,
};
/**
 * ```
 * `${homedir()}<os.sep>${PREFERENCE_DIRNAME}<os.sep>${PREFERENCE_FILENAME}`
 * ```
 */
export const getPreferencePath = () => {
  const separator = platform() === "win32" ? "\\" : "/";
  return `${homedir()}${separator}${PREFERENCE_DIRNAME}${separator}${PREFERENCE_FILENAME}`;
};
const normalizePreference = (subject) => {
  if (!isObject(subject)) return {};
  const normalized = {};
  for (const key of Object.keys(subject)) {
    if (!isPreferenceKey(key)) continue;
    const value = subject[key];
    if (value !== undefined) normalized[key] = value;
  }
  return normalized;
};
export const readPreference = async (path = getPreferencePath()) => {
  try {
    return normalizePreference(await ufs.readJSON(path));
  } catch (e) {
    if (isUFSError(e)) {
      return {};
    }
    throw e;
  }
};
export const initializePreference = async (path = getPreferencePath()) => {
  const result = {
    path,
    created: false,
  };
  try {
    if (await ufs.exists(path)) return result;
  } catch (e) {
    throw e;
  }
  return await ufs.writeJSON(path, DEFAULT_CLI_PREFERENCE).then(() => {
    result.created = true;
    return result;
  });
};
export const applyPreference = async (params, preferenceOverride, argv) => {
  const runtimeParams = toCanonicalParameters(params);
  const preference = preferenceOverride ?? (await readPreference());
  const explicitParams = pickExplicitParameters(runtimeParams, argv);
  return {
    ...runtimeParams,
    ...preference,
    ...explicitParams,
    _: runtimeParams._,
  };
};