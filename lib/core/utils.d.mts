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
export * from "@jeffy-g/universal-fs";
export type * from "@jeffy-g/universal-fs";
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
export declare const setOutputRoot: (dest: string) => void;
/**
 * @default "./midi-out"
 */
export declare const getOutputRoot: () => string;
/**
 * Returns the output path for a MIDI file.
 * @param {string} fileName File name
 * @returns Output path
 */
export declare const toMidioutPath: (fileName: string) => string;
export type TTypeOfToken = "string" | "number" | "boolean" | "bigint" | "symbol" | "undefined" | "function" | "object";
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
export declare const isTruthy: (subject?: unknown) => subject is TTruthy;
export declare const isa: (arg: any) => arg is any[];
export declare const stringify: {
  (value: any, replacer?: (this: any, key: string, value: any) => any, space?: string | number): string;
  (value: any, replacer?: (number | string)[] | null, space?: string | number): string;
};
export declare const excludeStringifyReplacer: (...k: string[]) => (key: string, value: unknown) => unknown;
/**
 * ```
 * return stringify(data, null, 2);
 * ```
 * @param {unknown} data
 * @date 2026/06/22
 */
export declare const fstringify: (data: unknown) => string;
/**
 * Type guard to check if a value is an object.
 * @template {unknown} [T=Record<string, unknown>]
 * @param {unknown} value Value to check.
 * @returns {value is T} True if the value is an object.
 * @date 2025/8/22 10:52:32 from `lmt`
 */
export declare const isObject: <T extends unknown = Record<string, unknown>>(value: unknown) => value is T;
/**
 * @template {unknown} T
 * @param {unknown} data
 * @param {Array<[property: string, type: TTypeOfToken]>} verifier
 * @returns {data is T}
 */
export declare const isTypeOf: <T extends unknown>(data: unknown, ...verifier: Array<[property: string, type: TTypeOfToken]>) => data is T;
/**
 * Type guard to check if a value is an array of strings.
 * @param {unknown} subject Value to check.
 * @returns {subject is string[]} True if the value is an array of strings.
 * @date 2026/05/06 20:42:55
 */
export declare const isStringArray: (subject: unknown) => subject is string[];
/**
 * When `x == null`, an empty array object is returned.
 * @template T
 * @param {T | T[]=} x
 * @returns {T[]}
 */
export declare const ensureAsArray: <T extends unknown>(x?: T | T[]) => T[];
/**
 * Removes duplicate values from an array.
 * @template T
 * @param {T[]} array - The array to process.
 * @returns {T[]} A new array with only unique values.
 */
export declare const uniq: <T extends unknown>(array: T[]) => T[];
/**
 * Creates an array of values from the first array
 * that are not included in the other array.
 * @template T
 * @param {T[]} array - The array to inspect.
 * @param {T[]} values - The values to exclude.
 * @returns {T[]} A new array without the excluded values.
 */
export declare const difference: <T extends unknown>(array: T[], values: T[]) => T[];
/**
 * ```
 * "00000", "00001", "00002", ...
 * ```
 * @internal
 */
declare const _seqnum: (size?: number) => string;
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
export declare const createHexKey: typeof _seqnum;
/**
 * @internal
 */
declare const emptyUID: () => string;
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
export declare const createUUIDLike: typeof emptyUID;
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
export declare const sanitizeName: (name: string) => string;
/**
 * Sanitizes a file name by removing or replacing invalid characters.
 * @param {string} input - The file name to sanitize.
 * @returns The sanitized file name.
 */
export declare const sanitizeFileName: (input: string) => string;
export declare const decodeXmlEntities: (strValue: string, entityMap?: import("../../fxp-next/entities/EntityDecoder.mjs").TEntityMap) => string;
/**
 * Handles errors by logging the error message and stack trace.
 * @param {unknown} e - The error to handle.
 * @param {string} message - The message to log before the error.
 * @nothrows
 */
export declare const handleError: (e: unknown, message: string) => void;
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
export declare const performanceNow: () => DOMHighResTimeStamp;
export declare const headerTimestamp: () => string;
/**
 * Locale-aware timestamp string.
 *
 * - 既定は 24時間表記の ja-JP。
 * - `dateOnly=true` で日付のみ。
 * - `at` は Date or epoch millis（未指定なら現在）。
 */
export type TDateStampOptions = {
  dateOnly?: boolean;
  locale?: string;
};
/**
 * Returns a locale-aware timestamp string (default: ja-JP).
 * - dateOnly=false: "YYYY/MM/DD HH:MM:SS"
 * - dateOnly=true : "YYYY/MM/DD"
 *
 * NOTE: If `at` is omitted, uses current time.
 */
export declare const dateStamp: (at?: Date | number, { dateOnly, locale }?: TDateStampOptions) => string;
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
export declare const getTimestamp: () => string;
