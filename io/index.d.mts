export type * from "./live-als-reader.mts";
export declare const getDefaultReader: () => import("./live-als-reader.mts").ILiveAlsReader;
import type { TUFSOptions } from "../lib/core/utils.mjs";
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
export declare const ufsWriteFile: (
  path: string,
  data: BlobPart,
  logMessage: string,
  encoding?: TUFSOptions["encoding"],
  options?: {
    retries?: number;
    retryDelayMs?: number;
  },
) => void;
