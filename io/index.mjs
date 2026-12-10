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
 * @file src/io/index.mts
 */
import { DefaultAlsReader } from "./als-default.mjs";
import { ufs, handleError } from "../lib/core/utils.mjs";
import { exportLog, GRAY_LEVEL, isIOEnable } from "../lib/core/logger.mjs";
export const getDefaultReader = () => DefaultAlsReader;
/**
 * @import { TUFSOptions } from "../lib/core/utils.mts";
 */
/**
 * Write data to a file using the universal-fs (`ufs`) API and log upon success.
 *
 * - Fire-and-forget: this function does **not** await the write,
 *   it schedules the write and immediately returns.
 * - Useful in CLI contexts where we don't want to block the main flow.
 *
 * @param {string} path - Destination file path.
 * @param {BlobPart} data - Content to be written (string, BufferSource, Blob, etc.).
 * @param {string} logMessage - Message to log if the write succeeds.
 * @param {TUFSOptions["encoding"]=} [encoding="utf8"] - File encoding (default: `"utf8"`).
 * @param {{ retries?: number; retryDelayMs?: number }=} options
 *
 * @returns {void} This function always returns immediately, without awaiting the write.
 *
 * @example
 * // Fire-and-forget JSON write
 * ufsWriteFile(
 *   "output.json",
 *   JSON.stringify({ foo: "bar" }, null, 2),
 *   "Wrote output.json"
 * );
 */
export const ufsWriteFile = (path, data, logMessage, encoding = "utf8", options) => {
  const retries = Math.max(0, options?.retries ?? 1);
  const retryDelayMs = Math.max(0, options?.retryDelayMs ?? 100);
  /** @type {(count: number) => void} */
  const attempt = (count) => {
    const logOK = isIOEnable;
    ufs.writeFile(path, data, { encoding }).then(
      () => logOK && exportLog(logMessage.gray(GRAY_LEVEL)),
      (e) => {
        if (count < retries) {
          setTimeout(() => attempt(count + 1), retryDelayMs);
        } else {
          handleError(e, `ufs.writeFile failed: ${path}`.red);
        }
      },
    );
  };
  attempt(0);
};