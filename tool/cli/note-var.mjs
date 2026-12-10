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
 * @file src/tool/cli/note-var.mts
 */
import { formatFlagLabel } from "./flag-registry.mjs";
import { stringifyFlagValue } from "./flag-value-prompts.mjs";
const fixEmojiDesc = (description) => description.replace(/⚠️\s*/g, "");
const getDetailValues = (entry, currentValue) => {
  const description = entry.description;
  return {
    flag: formatFlagLabel(entry),
    key: entry.key,
    type: entry.type ?? "value",
    choices: entry.choices?.map(String).join(", ") || "(none)",
    defaultValue: stringifyFlagValue(entry.defaultValue) || "(none)",
    current: stringifyFlagValue(currentValue) || "(unset)",
    description: description ? fixEmojiDesc(description) : "(none)",
  };
};
export const normal = (entry, currentValue) => {
  const _adjust = 11;
  const value = getDetailValues(entry, currentValue);
  return [
    `\
  ${"flag".padEnd(_adjust)}: ${value.flag}
  ${"key".padEnd(_adjust)}: ${value.key}
  ${"type".padEnd(_adjust)}: ${value.type}
  ${"choices".padEnd(_adjust)}: ${value.choices}
  ${"default".padEnd(_adjust)}: ${value.defaultValue}
  ${"current".padEnd(_adjust)}: ${value.current}
  description: ${value.description}`,
    "Flag detail",
  ];
};
export const neonDharma = (entry, currentValue) => {
  const none = "(none)".gray(8);
  const value = getDetailValues(entry, currentValue);
  const field = (label, value) => label.padEnd(15).gray(12) + value;
  return [
    `\
  ${value.flag.color_at_256(45).underline}

  // ${field("KEY", value.key.color_at_256(81))}
  // ${field("TYPE", value.type.color_at_256(147))}
  // ${field("CHOICES", value.choices === "(none)" ? none : value.choices.color_at_256(213))}

  // ${field("DEFAULT", value.defaultValue === "(none)" ? none : value.defaultValue.color_at_256(220))}
  // ${field("CURRENT", value.current === "(unset)" ? value.current.gray(8) : value.current.color_at_256(84))}

  // ${field("MEANING", value.description === "(none)" ? none : value.description.gray(20))}

  ${"observe. choose. release.".gray(10)}`,
    "☸  NEON DHARMA // FLAG INSIGHT".color_at_256(220),
  ];
};
export const metroSutra = (entry, currentValue) => {
  const value = getDetailValues(entry, currentValue);
  const row = (label, value) => `${label.padEnd(12, "·").gray(9)}  ${value}`;
  return [
    `\
  ${"NEXT SIGNAL".gray(12)}  ${value.flag.color_at_256(51).underline}

  ${row("LINE", value.key.color_at_256(117))}
  ${row("SERVICE", value.type.color_at_256(45))}
  ${row("ROUTES", value.choices.color_at_256(value.choices === "(none)" ? 240 : 123))}

  ${row("ORIGIN", value.defaultValue.color_at_256(value.defaultValue === "(none)" ? 240 : 221))}
  ${row("NOW", value.current.color_at_256(value.current === "(unset)" ? 240 : 48))}

  ${row("NOTICE", value.description.gray(value.description === "(none)" ? 8 : 19))}

  ${"doors close. intention continues.".gray(10)}`,
    "🚇  METRO SUTRA // PLATFORM ZERO".color_at_256(51),
  ];
};
export const concreteLotus = (entry, currentValue) => {
  const value = getDetailValues(entry, currentValue);
  const row = (mark, label, value) => `${mark.gray(7)} ${label.padEnd(12).gray(14)}${value}`;
  return [
    `\
  ${"◆".color_at_256(220)}  ${value.flag.gray(22).underline}

  ${row("■", "NAME", value.key.gray(20))}
  ${row("■", "FORM", value.type.colors256_rnd())}
  ${row("□", "POSSIBLE", value.choices.color_at_256(value.choices === "(none)" ? 240 : 215))}

  ${row("◇", "BEFORE", value.defaultValue.color_at_256(value.defaultValue === "(none)" ? 240 : 220))}
  ${row("◆", "PRESENT", value.current.color_at_256(value.current === "(unset)" ? 240 : 84))}

  ${row("·", "INSCRIPTION", value.description.gray(value.description === "(none)" ? 8 : 18))}

  ${"form is value. value is form.".gray(11)}`,
    "◆  CONCRETE LOTUS // INNER STATE".color_at_256(220),
  ];
};
export const midnightKoan = (entry, currentValue) => {
  const value = getDetailValues(entry, currentValue);
  const question = (label, answer) => `${`? ${label}`.padEnd(18).color_at_256(141)}${answer}`;
  return [
    `\
  ${value.flag.color_at_256(159).underline}

  ${question("its true name", value.key.color_at_256(117))}
  ${question("its nature", value.type.color_at_256(183))}
  ${question("its many paths", value.choices.color_at_256(value.choices === "(none)" ? 240 : 219))}

  ${question("what came before", value.defaultValue.color_at_256(value.defaultValue === "(none)" ? 240 : 223))}
  ${question("what remains now", value.current.color_at_256(value.current === "(unset)" ? 240 : 87))}

  ${"answer".gray(10)}  ${value.description.gray(value.description === "(none)" ? 8 : 20)}

  ${"no flag is set. no flag is unset.".gray(9)}`,
    "◉  MIDNIGHT KOAN // SIGNAL & SILENCE".color_at_256(141),
  ];
};