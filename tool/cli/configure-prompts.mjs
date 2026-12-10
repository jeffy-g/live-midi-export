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
 * @file src/tool/cli/configure-prompts.mts
 */
import * as p from "@clack/prompts";
import { getPreferencePath, readPreference } from "../../cli-configuration.mjs";
import { createPreferenceRows, formatFlagLabel, promptFlagEntries, promptFlagEntryByKey, resolveFlagInput } from "./flag-registry.mjs";
import { promptFlagValue, stringifyFlagValue } from "./flag-value-prompts.mjs";
import { savePreference } from "./preference-writer.mjs";
import { concreteLotus, metroSutra, midnightKoan, neonDharma, normal } from "./note-var.mjs";
const SIMPLE_SETUP_KEYS = ["outDir", "include", "exclude", "eliminateEnvelopeEvents", "eliminateTempoEvents", "applyTempee", "clipMode", "ppq", "summary", "hashScope", "logDetails"];
const isInteractiveTTY = () => Boolean(process.stdin.isTTY && process.stdout.isTTY);
const getEntryValue = (entry, preference) => preference[entry.key] ?? entry.defaultValue;
const setPreferenceValue = (preference, entry, value) => {
  preference[entry.key] = value;
};
const showPreferenceTable = (preference) => {
  const rows = createPreferenceRows(preference);
  if (rows.length) console.table(rows);
  else p.log.info("No CLI preference is set.");
};
const showAbout = (path) => {
  p.note(
    [
      "😊 " + "Pick your defaults. LME remembers them so you can forget them.".colors256_rnd(true).underline,
      "",
      `  Memory vault: ${path.gray(12)}`,
      `  Priority: ${"yargs defaults".gray(14)} < ${"preference.json".yellow} < ${"explicit CLI args".green}`,
      "",
      "Cancel goes back. Closing the prompt pulls the emergency brake.".gray(14),
    ].join("\n"),
    "About LME CLI prompts",
  );
};
const showFlagDetail = (entry, currentValue) => {
  const vars = [normal, neonDharma, metroSutra, concreteLotus, midnightKoan];
  const [body, title] = vars[(Math.random() * vars.length) | 0](entry, currentValue);
  p.note(body, title);
};
const savePendingPreference = async (pending, path) => {
  const s = p.spinner();
  s.start("Saving preference.json");
  const result = await savePreference(pending, path);
  s.stop(`Saved: ${result.path}`);
  return {
    path: result.path,
    saved: true,
    preference: result.preference,
  };
};
const promptAndSetFlag = async (pending, entry) => {
  const value = await promptFlagValue(entry, getEntryValue(entry, pending));
  if (p.isCancel(value)) return false;
  setPreferenceValue(pending, entry, value);
  p.log.success(`Set ${entry.key}: ${stringifyFlagValue(value)}`);
  return true;
};
const runSimpleSetup = async (pending) => {
  let changed = false;
  for (const key of SIMPLE_SETUP_KEYS) {
    const entry = promptFlagEntryByKey.get(key);
    if (!entry) continue;
    const shouldSet = await p.confirm({
      message: `Set ${formatFlagLabel(entry)}?`,
      initialValue: pending[key] !== undefined,
    });
    if (p.isCancel(shouldSet)) return changed;
    if (!shouldSet) continue;
    changed = (await promptAndSetFlag(pending, entry)) || changed;
  }
  return changed;
};
const fixEmojiDesc = (description) => {
  const emojiIndex = description?.indexOf("⚠️") ?? -1;
  if (emojiIndex >= 0) return description.replace(/⚠️/g, "$& ");
  return description;
};
const selectFlag = async (message, entries = promptFlagEntries) => {
  const selected = await p.select({
    message,
    options: entries.map((entry) => ({
      value: entry.key,
      label: formatFlagLabel(entry),
      hint: (fixEmojiDesc(entry.description) ?? "---").cyan.gray_bg(5),
    })),
    maxItems: 12,
  });
  if (p.isCancel(selected)) return undefined;
  return promptFlagEntryByKey.get(selected);
};
const runFlagInfo = async (pending) => {
  const entry = await selectFlag("Which flag would you like to inspect?");
  if (!entry) return false;
  showFlagDetail(entry, getEntryValue(entry, pending));
  const action = await p.select({
    message: "What would you like to do with this flag?",
    options: [
      { value: "set", label: "Set this flag" },
      { value: "return", label: "Return to prev menu" },
    ],
  });
  if (p.isCancel(action) || action === "return") return false;
  return await promptAndSetFlag(pending, entry);
};
const runDirectFlagInput = async (pending) => {
  const input = await p.text({
    message: "Enter short or long flag without leading dash",
    placeholder: "o, outDir, c, eliminateEnvelopeEvents",
    validate: (value) => {
      const result = resolveFlagInput(value ?? "");
      if (result.type === "none") return "Unknown flag. Try a short flag, long alias, or prefix.";
    },
  });
  if (p.isCancel(input)) return false;
  const result = resolveFlagInput(input);
  let entry;
  if (result.type === "exact") {
    entry = result.entry;
  } else if (result.type === "candidates") {
    entry = await selectFlag("Multiple flags match. Select one.", result.entries);
  }
  if (!entry) return false;
  showFlagDetail(entry, getEntryValue(entry, pending));
  const accept = await p.confirm({
    message: `Set ${formatFlagLabel(entry)}?`,
    initialValue: true,
  });
  if (p.isCancel(accept) || !accept) return false;
  return await promptAndSetFlag(pending, entry);
};
const reviewPendingChanges = async (pending, path) => {
  showPreferenceTable(pending);
  const action = await p.select({
    message: "Review pending preference changes",
    options: [
      { value: "save", label: "Save" },
      { value: "discard", label: "Discard" },
      { value: "return", label: "Return" },
    ],
  });
  if (p.isCancel(action)) return "return";
  if (action === "save") {
    await savePendingPreference(pending, path);
    return "saved";
  }
  return action;
};
const runDetailedSetup = async (pending, path) => {
  let changed = false;
  do {
    const action = await p.select({
      message: "Detailed setup",
      options: [
        { value: "flagInfo", label: "What's this flag?" },
        { value: "direct", label: "Set flag as direct" },
        { value: "review", label: "Review pending changes" },
        { value: "return", label: "Return to main menu" },
      ],
    });
    if (p.isCancel(action) || action === "return") return changed;
    switch (action) {
      case "flagInfo":
        changed = (await runFlagInfo(pending)) || changed;
        break;
      case "direct":
        changed = (await runDirectFlagInput(pending)) || changed;
        break;
      case "review": {
        const review = await reviewPendingChanges(pending, path);
        if (review === "saved" || review === "discard") return review;
        break;
      }
    }
  } while (true);
};
export const runCliConfigurePrompt = async (path = getPreferencePath()) => {
  if (!isInteractiveTTY()) {
    return { path, saved: false, reason: "non-tty" };
  }
  const current = await readPreference(path);
  let pending = { ...current };
  let dirty = false;
  p.intro("LME CLI configure");
  do {
    const action = await p.select({
      message: "Please select setup task",
      options: [
        { value: "simple", label: "Simple setup", hint: "Set frequently changed CLI defaults." },
        { value: "detailed", label: "Detailed setup", hint: "Inspect and set any preference flag." },
        { value: "show", label: "Show current config", hint: "Show pending preference values." },
        { value: "about", label: "About LME cli prompts" },
        { value: "quit", label: "Quit" },
      ],
    });
    if (p.isCancel(action)) {
      p.cancel("Operation cancelled.");
      return { path, saved: false, reason: "canceled" };
    }
    switch (action) {
      case "simple": {
        dirty = (await runSimpleSetup(pending)) || dirty;
        if (!dirty) break;
        showPreferenceTable(pending);
        const saveNow = await p.confirm({
          message: "Save simple setup now?",
          initialValue: true,
        });
        if (p.isCancel(saveNow)) break;
        if (saveNow) {
          const result = await savePendingPreference(pending, path);
          p.outro("LME CLI preference updated.");
          return result;
        }
        break;
      }
      case "detailed": {
        const result = await runDetailedSetup(pending, path);
        if (result === "saved") {
          p.outro("LME CLI preference updated.");
          return { path, saved: true, preference: pending };
        }
        if (result === "discard") {
          pending = { ...current };
          dirty = false;
        } else if (result === true) {
          dirty = true;
        }
        break;
      }
      case "show":
        showPreferenceTable(pending);
        break;
      case "about":
        showAbout(path);
        break;
      case "quit": {
        if (!dirty) {
          p.outro("No preference changes.");
          return { path, saved: false, reason: "unchanged" };
        }
        const saveOnQuit = await p.confirm({
          message: "Save pending preference changes before quitting?",
          initialValue: true,
        });
        if (p.isCancel(saveOnQuit)) break;
        if (saveOnQuit) {
          const result = await savePendingPreference(pending, path);
          p.outro("LME CLI preference updated.");
          return result;
        }
        p.outro("Preference changes discarded.");
        return { path, saved: false, reason: "canceled" };
      }
    }
  } while (true);
};