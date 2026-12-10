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
 * @file src/lib/export-summary.mts
 */
import { type StatsBase } from "node:fs";
export type THashScope = "mid" | "all" | "none";
export type TSummaryFormat = "text" | "json";
export type TWaitOptions = {
  intervalMs?: number;
  stableChecks?: number;
  timeoutMs?: number;
};
export type TExportSummaryOptions = {
  dir: string;
  emoji?: boolean;
  format?: TSummaryFormat;
  hashScope?: THashScope;
  numberLocale?: string | string[];
  now?: Date;
};
export type TExportSummary = {
  dir: string;
  bytes: number;
  files: number;
  sha1?: string;
  date: string;
  bytesLocalized: string;
  entries: TWalkSummary[];
};
/**
 * Represents a single file summary encountered during a recursive crawl.
 *
 * All paths are normalized to POSIX-style separators (`/`), ensuring consistency
 * across operating systems. Includes basic metadata such as size and extension,
 * along with the raw {@link fs.Stats} object for further inspection.
 *
 * ---
 * 🩸 PURPOSE:
 * + To describe a file at the very moment it’s discovered in the abyss.
 * + Whether you count bytes, filter extensions, or simply log the void — this struct is your torch.
 *
 * ---
 *
 * @example
 * {
 *   relPosix: "src/lib/core/utils.mts",
 *   abs: "/Users/jeffy/dev/project/src/lib/core/utils.mts",
 *   size: 8234,
 *   ext: ".mts",
 *   stat: fs.statSync("/Users/jeffy/dev/project/src/lib/core/utils.mts")
 * }
 */
type TWalkSummary = {
  /** Path relative to the root, normalized to POSIX (`/`) format. */
  relPosix: string;
  /** Absolute path to the file on the filesystem. */
  abs: string;
  /** File size in bytes (redundant with `stat.size`, but cached here for convenience). */
  size: number;
  /** File extension (always lowercased, includes the leading dot, e.g., `.ts`). */
  ext: string;
  /** Full file stat object (from `fs.stat`) with advanced metadata. */
  stat: StatsBase<number>;
};
export declare function computeExportSummary(opts: TExportSummaryOptions): Promise<TExportSummary>;
export declare function printExportSummary(opts: TExportSummaryOptions): Promise<string>;
export declare function waitForExportSettle(dir: string, opt?: TWaitOptions): Promise<void>;
export {};
