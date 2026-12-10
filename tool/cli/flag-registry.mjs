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
import { yargsOptEntries } from "../../cli-functions.mjs";
export const toKebabCase = (value) => value.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
export const normalizeFlagInput = (input) => input.trim().replace(/^-+/, "");
const getCanonicalKey = (entry) => {
  const alias = entry.option.alias;
  return typeof alias === "string" ? alias : entry.flag;
};
const getEntryNames = (entry, key) => {
  const names = new Set([entry.flag, key]);
  const alias = entry.option.alias;
  if (typeof alias === "string") {
    names.add(alias);
  } else if (Array.isArray(alias)) {
    for (const name of alias) names.add(String(name));
  }
  for (const name of [...names]) names.add(toKebabCase(name));
  return [...names];
};
const normalizeOptionType = (entry) => {
  if (entry.option.array === true) return "array";
  switch (entry.option.type) {
    case "boolean":
    case "number":
    case "string":
      return entry.option.type;
    default:
      return undefined;
  }
};
export const yargsOptCanonicalEntries = yargsOptEntries.map((entry) => {
  const key = getCanonicalKey(entry);
  const names = getEntryNames(entry, key);
  return { entry, key, names };
});
export const yargsOptNameToKey = new Map();
for (const entry of yargsOptCanonicalEntries) {
  for (const name of entry.names) yargsOptNameToKey.set(name, entry.key);
}
const NON_PREFERENCE_KEYS = new Set(["_", "help", "version", "showLiveColors", "init"]);
export const preferenceKeys = new Set(yargsOptCanonicalEntries.map((entry) => entry.key).filter((key) => !NON_PREFERENCE_KEYS.has(key)));
export const isPreferenceKey = (key) => preferenceKeys.has(key);
export const promptFlagEntries = yargsOptCanonicalEntries
  .filter((entry) => isPreferenceKey(entry.key))
  .map(({ entry, key, names }) => {
    const option = entry.option;
    const array = option.array === true;
    return {
      flag: entry.flag,
      alias: typeof option.alias === "string" ? option.alias : undefined,
      key: key,
      type: normalizeOptionType(entry),
      array,
      choices: option.choices,
      description: option.description,
      defaultValue: option.default,
      names,
    };
  });
export const promptFlagEntryByKey = new Map(promptFlagEntries.map((entry) => [entry.key, entry]));
export const resolveLongFlagKey = (flag) => yargsOptNameToKey.get(flag) ?? (flag.startsWith("no-") ? yargsOptNameToKey.get(flag.slice(3)) : undefined);
const pickFlag = (arg, offset = 2) => arg.slice(offset).split("=", 1)[0];
export const collectExplicitCliKeys = (argv) => {
  const keys = new Set();
  for (const rawArg of argv) {
    if (rawArg === "--") break;
    if (!rawArg.startsWith("-") || rawArg === "-") continue;
    if (rawArg.startsWith("--")) {
      const flagName = pickFlag(rawArg);
      const key = resolveLongFlagKey(flagName);
      if (key) keys.add(key);
      continue;
    }
    const shortFlags = pickFlag(rawArg, 1);
    const fullKey = yargsOptNameToKey.get(shortFlags);
    if (fullKey) {
      keys.add(fullKey);
      continue;
    }
    for (const flag of shortFlags) {
      const key = yargsOptNameToKey.get(flag);
      if (key) keys.add(key);
    }
  }
  return keys;
};
export const toCanonicalParameters = (params) => {
  const normalized = { _: params._ ?? [] };
  for (const entry of yargsOptCanonicalEntries) {
    for (const name of entry.names) {
      const value = params[name];
      if (value !== undefined) {
        normalized[entry.key] = value;
        break;
      }
    }
  }
  return normalized;
};
export const pickExplicitParameters = (params, argv) => {
  if (!argv) return params;
  const keys = collectExplicitCliKeys(argv);
  const explicit = {};
  for (const key of keys) {
    const value = params[key];
    if (value !== undefined) explicit[key] = value;
  }
  return explicit;
};
export const resolveFlagInput = (input) => {
  const normalized = normalizeFlagInput(input);
  if (!normalized) return { type: "none" };
  const exact = promptFlagEntries.find((entry) => entry.names.some((name) => name.toLowerCase() === normalized.toLowerCase()));
  if (exact) return { type: "exact", entry: exact };
  const lower = normalized.toLowerCase();
  const entries = promptFlagEntries.filter((entry) => entry.names.some((name) => name.toLowerCase().startsWith(lower)));
  if (entries.length) return { type: "candidates", entries };
  return { type: "none" };
};
export const formatFlagLabel = (entry) => {
  const long = entry.alias ? `--${entry.alias}` : `--${entry.flag}`;
  return entry.flag.length === 1 ? `-${entry.flag}, ${long}` : long;
};
export const createPreferenceRows = (preference) =>
  promptFlagEntries
    .filter((entry) => preference[entry.key] !== undefined)
    .map((entry) => ({
      flag: formatFlagLabel(entry),
      key: entry.key,
      value: Array.isArray(preference[entry.key]) ? preference[entry.key].join(", ") : preference[entry.key],
      type: entry.type,
    }));