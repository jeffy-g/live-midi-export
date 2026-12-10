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
 * @file src/tool/cli/flag-value-prompts.mts
 */
import * as p from "@clack/prompts";
const formatChoice = (value) => String(value);
export const stringifyFlagValue = (value) => {
  if (value === undefined) return "";
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
};
export const getFlagPlaceholder = (entry, currentValue) => {
  const value = currentValue ?? entry.defaultValue;
  if (value !== undefined) return stringifyFlagValue(value);
  if (entry.choices?.length) return entry.choices.map(formatChoice).join(" | ");
  return entry.array ? "comma separated values" : String(entry.type ?? "value");
};
export const parseFlagValue = (entry, rawValue) => {
  const strValue = rawValue.trim();
  let value;
  if (entry.array) {
    if (!strValue) value = undefined;
    else
      value = strValue
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    return { value };
  }
  if (entry.choices?.length) {
    value = entry.choices.find((choice) => formatChoice(choice) === strValue);
    if (value === undefined) {
      return {
        message: `Select one of: ${entry.choices.map(formatChoice).join(", ")}`,
      };
    }
    return { value };
  }
  switch (entry.type) {
    case "boolean": {
      if (/^(?:1|true|yes|on)$/i.test(strValue)) {
        value = true;
        break;
      } else if (/^(?:0|false|no|off)$/i.test(strValue)) {
        value = false;
        break;
      }
      return { message: "Enter true or false." };
    }
    case "number": {
      const num = +strValue;
      if (!Number.isFinite(num)) return { message: "Enter a finite number." };
      if (entry.key === "ppq" && (num < 96 || num > 1920)) {
        return { message: "Enter a ppq value from 96 to 1920." };
      }
      value = num;
      break;
    }
    default:
      value = strValue;
      break;
  }
  return { value };
};
export const promptFlagValue = async (entry, currentValue) => {
  if (entry.type === "boolean") {
    return await p.confirm({
      message: `Set ${entry.key}?`,
      initialValue: currentValue === undefined ? Boolean(entry.defaultValue) : Boolean(currentValue),
    });
  }
  if (entry.choices?.length) {
    return await p.select({
      message: `Select ${entry.key}`,
      options: entry.choices.map((choice) => ({
        value: choice,
        label: formatChoice(choice),
      })),
      initialValue: currentValue ?? entry.defaultValue,
    });
  }
  return await p
    .text({
      message: `Enter ${entry.key}`,
      placeholder: getFlagPlaceholder(entry, currentValue),
      defaultValue: stringifyFlagValue(currentValue),
      validate: (value) => {
        const result = parseFlagValue(entry, value ?? "");
        if ("message" in result) return result.message;
      },
    })
    .then((value) => {
      if (p.isCancel(value)) return value;
      const result = parseFlagValue(entry, value);
      return !("message" in result) ? result.value : undefined;
    });
};