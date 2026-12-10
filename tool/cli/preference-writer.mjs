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
 * @file src/tool/cli/preference-writer.mts
 */
import { ufs } from "../../lib/core/utils.mjs";
import { getPreferencePath, readPreference } from "../../cli-configuration.mjs";
export const pruneUndefinedPreference = (preference) => {
  const pruned = {};
  for (const key of Object.keys(preference)) {
    const value = preference[key];
    if (value !== undefined) pruned[key] = value;
  }
  return pruned;
};
export const savePreference = async (preference, path = getPreferencePath(), mergeExisting = true) => {
  const base = mergeExisting ? await readPreference(path) : {};
  const nextPreference = pruneUndefinedPreference({
    ...base,
    ...preference,
  });
  await ufs.writeJSON(path, nextPreference);
  return {
    path,
    preference: nextPreference,
  };
};