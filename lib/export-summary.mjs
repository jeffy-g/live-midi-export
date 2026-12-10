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
import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { dateStamp, fstringify } from "./core/utils.mjs";
/**
 * Recursively crawls a directory tree and invokes the callback for each file found.
 *
 * This function normalizes all relative paths to POSIX-style using "/" as separator.
 * It performs a depth-first traversal and reports file details via the provided callback.
 *
 * ---
 * 🕷️ CODE-NAME: digDeep
 *   - This function dives into the directory tree like a madman with a flashlight.
 *   - It does NOT return a list — **you handle the side-effects**.
 *   - Directories are traversed. Files are reported. You get the picture. Now go deep.
 *
 * ---
 *
 * @param dir - The current directory to scan (will recurse into subdirectories).
 * @param root - The original root directory used to compute relative paths.
 * @param cb - A callback function invoked for each file encountered.
 *
 * @example
 * const allFiles: TWalkSummary[] = [];
 * await crawlTree("project", "project", file => allFiles.push(file));
 *
 * @see {@link TWalkSummary}
 * @todo followSymlinks?: boolean
 */
async function crawlTree(dir, root, cb) {
  const list = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of list) {
    const abs = path.join(dir, entry.name);
    const rel = path.relative(root, abs);
    const relPosix = rel.replace(/\\/g, "/");
    if (entry.isDirectory()) {
      await crawlTree(abs, root, cb);
    } else if (entry.isFile()) {
      try {
        const stat = await fs.stat(abs);
        const ext = path.extname(entry.name).toLowerCase();
        await cb({ relPosix, abs, size: stat.size, ext, stat });
      } catch {
        continue;
      }
    }
  }
}
async function computeDirSha1(entries, hashScope) {
  if (hashScope === "none") return undefined;
  const candidates = hashScope === "mid" ? entries.filter((e) => e.ext === ".mid") : entries.slice();
  if (candidates.length === 0) return undefined;
  candidates.sort((a, b) => (a.relPosix < b.relPosix ? -1 : a.relPosix > b.relPosix ? 1 : 0));
  const outer = createHash("sha1");
  for (const e of candidates) {
    const inner = createHash("sha1");
    let fh;
    try {
      fh = await fs.open(e.abs, "r");
      const stream = fh.createReadStream();
      await new Promise((resolve, reject) => {
        stream.on("data", (chunk) => inner.update(chunk));
        stream.on("end", resolve);
        stream.on("error", reject);
      });
    } catch {
      try {
        await fh?.close();
      } catch {}
      continue;
    } finally {
      try {
        await fh?.close();
      } catch {}
    }
    const innerHex = inner.digest("hex");
    outer.update(innerHex + "  " + e.relPosix + "\n");
  }
  return outer.digest("hex");
}
export async function computeExportSummary(opts) {
  const dir = opts.dir;
  const numberLocale = opts.numberLocale ?? "en-US";
  const hashScope = opts.hashScope ?? "mid";
  const now = opts.now ?? new Date();
  const entries = [];
  const root = path.resolve(dir);
  await crawlTree(root, root, (sum) => {
    entries.push(sum);
  });
  const bytes = entries.reduce((acc, e) => acc + e.size, 0);
  const files = entries.length;
  const sha1 = await computeDirSha1(entries, hashScope);
  const bytesLocalized = new Intl.NumberFormat(numberLocale).format(bytes);
  return { dir, bytes, files, sha1, date: dateStamp(now), bytesLocalized, entries };
}
const emitWsReducer = (ext) => (acc, entry) => acc + +(entry.ext === ext);
export async function printExportSummary(opts) {
  const emoji = opts.emoji ?? true;
  const format = opts.format ?? "text";
  const s = await computeExportSummary(opts);
  if (format === "json") {
    const { bytesLocalized, ...rest } = s;
    rest.entries = rest.entries.map((entry) => {
      const { stat, ...props } = entry;
      return props;
    });
    return fstringify(rest);
  }
  const icon = emoji ? "📁 " : "";
  const sha = s.sha1 ? `, sha1=${s.sha1}` : "";
  const mid = s.entries.reduce(emitWsReducer(".mid"), 0);
  const json = s.entries.reduce(emitWsReducer(".json"), 0);
  return `${icon}Output: "${s.dir}" - size=${s.bytesLocalized} bytes, files=${s.files} (mid: ${mid}, json: ${json})${sha}, date="${s.date}"`;
}
async function snapshotDir(dir) {
  const root = path.resolve(dir);
  let bytes = 0;
  let files = 0;
  let maxMtimeMs = 0;
  try {
    await crawlTree(root, root, (summary) => {
      const stat = summary.stat;
      bytes += summary.size;
      files++;
      if (stat.mtimeMs > maxMtimeMs) maxMtimeMs = stat.mtimeMs;
    });
  } catch {
  }
  return { bytes, files, maxMtimeMs };
}
export async function waitForExportSettle(dir, opt) {
  const intervalMs = opt?.intervalMs ?? 120;
  const stableChecks = opt?.stableChecks ?? 2;
  const timeoutMs = opt?.timeoutMs ?? 4000;
  let last = await snapshotDir(dir);
  let stable = 0;
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    await new Promise((r) => setTimeout(r, intervalMs));
    const cur = await snapshotDir(dir);
    const same = cur.bytes === last.bytes && cur.files === last.files && cur.maxMtimeMs === last.maxMtimeMs;
    if (same) {
      stable += 1;
      if (stable >= stableChecks) return;
    } else {
      stable = 0;
      last = cur;
    }
  }
}