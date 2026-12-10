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
 * @file src/lib/core/utils.mts
 */
import "colors.tsz";
import { selectFromEnv /* , isNode */ } from "@jeffy-g/universal-fs";
export * from "@jeffy-g/universal-fs";
import { decodeEntities } from "../../fxp-next/parser.mjs";
/**
 * default output directory
 */
const MIDI_OUT_DEST = "./midi-out";
let _currentOutputDest = MIDI_OUT_DEST;
/**
 * ### The output directory is not verified here.
 *
 * **Verification is always performed when exporting midi data.**
 *
 * ```
 * // default output directory is:
 * "<CWD>/midi-out"
 * ```
 *
 * @param {string} dest Invalid values, such as an empty string, are ignored.
 */
export const setOutputRoot = (dest) => {
  if (typeof dest !== "string" || !dest) return;
  _currentOutputDest = dest;
};
/**
 * @default "./midi-out"
 */
export const getOutputRoot = () => _currentOutputDest;
/**
 * Returns the output path for a MIDI file.
 * @param {string} fileName File name
 * @returns Output path
 */
export const toMidioutPath = (fileName) => `${getOutputRoot()}/${fileName}`;
/**
 * ```
 * // TIP: convert truthy
 * import { isTruthy } from "./lib/core/utils.mjs";
 *
 * // falsy (returns 0)
 * opt.isOk = +isTruthy();
 * const isEnabled = +isTruthy(true);     // 1
 * const count = +isTruthy(42);           // 1
 * const name = +isTruthy("Live Export"); // 1
 * const obj = +isTruthy({});             // 1
 * const nothing = +isTruthy(null);       // 0
 * ```
 * @param {unknown} subject
 * @returns {subject is TTruthy}
 */
export const isTruthy = (subject) => !(!subject || subject == "0");
export const isa = Array.isArray;
export const stringify = JSON.stringify;
export const excludeStringifyReplacer =
  (...k) =>
  (key, value) =>
    k.includes(key) ? undefined : value;
/**
 * ```
 * return stringify(data, null, 2);
 * ```
 * @param {unknown} data
 * @date 2026/06/22
 */
export const fstringify = (data) => stringify(data, null, 2);
/**
 * Type guard to check if a value is an object.
 * @template {unknown} [T=Record<string, unknown>]
 * @param {unknown} value Value to check.
 * @returns {value is T} True if the value is an object.
 * @date 2025/8/22 10:52:32 from `lmt`
 */
export const isObject = (value) => typeof value === "object" && value !== null;
/**
 * @template {unknown} T
 * @param {unknown} data
 * @param {Array<[property: string, type: TTypeOfToken]>} verifier
 * @returns {data is T}
 */
export const isTypeOf = (data, ...verifier) => {
  if (!isObject(data)) return false;
  for (const [prop, type] of verifier) {
    if (!(prop in data && typeof data[prop] === type)) return false;
  }
  return true;
};
/**
 * Type guard to check if a value is an array of strings.
 * @param {unknown} subject Value to check.
 * @returns {subject is string[]} True if the value is an array of strings.
 * @date 2026/05/06 20:42:55
 */
export const isStringArray = (subject) => isa(subject) && subject.every((v) => typeof v === "string");
/**
 * When `x == null`, an empty array object is returned.
 * @template T
 * @param {T | T[]=} x
 * @returns {T[]}
 */
export const ensureAsArray = (x) => (x == null ? [] : isa(x) ? x : [x]);
/**
 * Removes duplicate values from an array.
 * @template T
 * @param {T[]} array - The array to process.
 * @returns {T[]} A new array with only unique values.
 */
export const uniq = (array) => {
  return [...new Set(array)];
};
/**
 * Creates an array of values from the first array
 * that are not included in the other array.
 * @template T
 * @param {T[]} array - The array to inspect.
 * @param {T[]} values - The values to exclude.
 * @returns {T[]} A new array without the excluded values.
 */
export const difference = (array, values) => {
  const valueSet = new Set(values);
  return array.filter((element) => !valueSet.has(element));
};
let _c = 0;
/**
 * ```
 * "00000", "00001", "00002", ...
 * ```
 * @internal
 */
const _seqnum = (size = 5) => ("" + _c++).padStart(size, "0");
/**
 * Creates a fast, non-cryptographic hexadecimal key.
 *
 * This helper is intended for local/internal identifiers where speed and
 * compact implementation are preferred over cryptographic unpredictability.
 *
 * @param {number=} [size=5] Number of hexadecimal characters to generate.
 *   default is __`5`__ (1,048,576 combinations)
 * @returns {string} A hexadecimal string with the requested length.
 * @internal
 *
 * @example
 * createHexKey(8);
 * // "04BEBB23"
 *
 * @internal
 * @date 2026/06/24 09:04:03
 * @poroto resources/misc/prototype/custom-uuid.mjs
 * @remarks
 * This function uses `Math.random()` and is not suitable for security-sensitive
 * values such as tokens, session IDs, password reset URLs, or public unguessable IDs.
 */
export const createHexKey = selectFromEnv("LME_DBG_PARSE", (select) => {
  return isTruthy(select)
    ? _seqnum
    : (size = 5) => {
        /**
         * Characters used for hexadecimal ID generation.
         */
        const chars = "0123456789ABCDEF";
        let id = "";
        for (let i = 0; i++ < size; ) {
          id += chars[(Math.random() * 16) | 0];
        }
        return id;
      };
});
let _cc = 0;
/**
 * @internal
 */
const emptyUID = () => `${("" + _cc++).padStart(8, "x")}-xxxx-xxxx-xxxx-xxxxxxxxxxxx`;
/**
 * Creates a fast UUID-like hexadecimal ID.
 *
 * The generated string follows the common UUID text shape:
 *
 * ```txt
 * xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
 * ```
 *
 * Example:
 *
 * ```txt
 * 04BEBB23-E5D0-EA15-550F-BE8C9816D910
 * ```
 *
 * @returns A UUID-like hexadecimal ID.
 *
 * @example
 * createUUIDLike();
 * // "04BEBB23-E5D0-EA15-550F-BE8C9816D910"
 *
 * @remarks
 * This is not an RFC UUID and does not set UUID version/variant bits.
 *
 * This function is intended for fast local/internal identifiers only.
 * It uses `Math.random()` and is not cryptographically secure.
 *
 * For standards-compliant UUID v4 generation, use `crypto.randomUUID()`.
 *
 * @internal
 * @date 2026/06/24
 * @poroto resources/misc/prototype/custom-uuid.mjs
 */
export const createUUIDLike = selectFromEnv("LME_DBG_PARSE", (select) => {
  return isTruthy(select) ? emptyUID : () => createHexKey(8) + "-" + createHexKey(4) + "-" + createHexKey(4) + "-" + createHexKey(4) + "-" + createHexKey(12);
});
/**
 * Sanitizes a file or clip name by replacing invalid characters with underscores.
 *
 * ```ts
 * const safeName: string = sanitizeName("foo/bar:baz*qux?.mid");
 * // => "foo_bar_baz_qux_.mid"
 * ```
 *
 * @param {string} name Name to sanitize
 * @returns Sanitized name
 */
export const sanitizeName = (name) => name.replace(/[\\/:*?"<>|]/g, "_");
/**
 * Sanitizes a file name by removing or replacing invalid characters.
 * @param {string} input - The file name to sanitize.
 * @returns The sanitized file name.
 */
export const sanitizeFileName = (input) => {
  return input
    .replace(/[/\\\?\#\%\:]/g, "_")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
};
export const decodeXmlEntities = decodeEntities;
/**
 * Handles errors by logging the error message and stack trace.
 * @param {unknown} e - The error to handle.
 * @param {string} message - The message to log before the error.
 * @nothrows
 */
export const handleError = (e, message) => {
  console.error(message);
  if (e instanceof Error) {
    console.error(e.stack || e.message);
  } else {
    console.error("Unknown error:", e);
  }
};
/**
 * Get a high-resolution timestamp in milliseconds.
 *
 * - Uses the Web Performance API (`performance.now()`) when available.
 * - Falls back to Node.js `perf_hooks.performance.now()` if running outside a browser.
 * - Provides monotonic, high-resolution timing that is more accurate than `Date.now()`.
 *
 * Intended for measuring elapsed time (e.g., export or compression duration).
 *
 * @returns The current high-resolution timestamp in milliseconds.
 *
 * @example
 * const start = performanceNow();
 * doSomeWork();
 * const duration = performanceNow() - start;
 * console.log(`Work took ${duration.toFixed(2)} ms`);
 */
export const performanceNow = globalThis.performance.now.bind(globalThis.performance);
export const headerTimestamp = selectFromEnv("LME_DBG_PARSE", (select) => {
  return isTruthy(select) ? () => "2026-01-01 00:00 GMT+0" : () => new Date().toISOString().replace("T", " ").slice(0, 16) + " GMT+0";
});
/**
 * Returns a locale-aware timestamp string (default: ja-JP).
 * - dateOnly=false: "YYYY/MM/DD HH:MM:SS"
 * - dateOnly=true : "YYYY/MM/DD"
 *
 * NOTE: If `at` is omitted, uses current time.
 */
export const dateStamp = (at = Date.now(), { dateOnly, locale } = { dateOnly: false, locale: "ja-JP" }) => {
  /** @type {Intl.DateTimeFormatOptions} */
  const opt = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour12: false,
  };
  if (!dateOnly) {
    opt.hour = "2-digit";
    opt.minute = "2-digit";
    opt.second = "2-digit";
  }
  const d = typeof at === "number" ? new Date(at) : at;
  return d.toLocaleString(locale, opt);
};
const P2 = Array.from({ length: 60 }, (_, n) => (n < 10 ? `0${n}` : `${n}`));
const P3 = Array.from({ length: 1000 }, (_, n) => (n < 10 ? `00${n}` : n < 100 ? `0${n}` : `${n}`));
/**
 * Generate timestamp string like "07:39:22.511".
 * @returns Timestamp string in "HH:mm:ss.SSS" format.
 *
 * ```ts
 * const ts: string = getTimestamp();
 * // ts => "07:39:22.511"
 * ```
 *
 * @version 3.0
 * @summary {@link https://jsbench.me/mtmcl60uhn/2 Bench of "getTimestamp"} にて
 * old code に比べ、**22.36%** の改善を確認済み (2025/7/2 8:41:36)
 * v2 に比べ、**10.x%** の改善を確認済み (2025/9/5 1:38:37)
 *
 * さらに性能や汎用性を追求したい場合には、以下も検討できます：
 * 1. **Custom Date Util Usage**
 *   より頻繁に日時フォーマットが必要であれば、`Intl.DateTimeFormat` を簡易キャッシュして利用する方法も少し高速化に貢献する可能性があります。
 * 2. **Node.js（サーバーサイド）での日時生成**
 *   Node.js ベースのアプリでは、低レベルのネイティブモジュールによる日時生成ライブラリ（例：`date-fns` や `dayjs`）の使用を模索しても良いでしょう。
 * 3. **マイクロタイムスタンプ表示の省略**
 *   タイムスタンプ精度がミリ秒以下に必要ない場合は、更に処理を簡略化できます。
 */
export const getTimestamp = () => {
  const now = new Date();
  return P2[now.getHours()] + ":" + P2[now.getMinutes()] + ":" + P2[now.getSeconds()] + "." + P3[now.getMilliseconds()];
};