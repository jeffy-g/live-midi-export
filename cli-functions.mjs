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
 * @file src/cli-functions.mts
 * @summary Utility functions extracted from cli-main.mts
 */
import { glob } from "glob";
import { create } from "mini-semaphore";
import * as colors from "colors.tsz";
import { exportLog, updateLogger, GRAY_LEVEL, TOP_LV_PREFIX } from "./lib/core/logger.mjs";
import { uniq, difference, isTruthy, setOutputRoot, getOutputRoot, handleError, isa } from "./lib/core/utils.mjs";
import { defaultPPQ, defaultSamplingFrequency } from "./lib/ableton/live-constants.mjs";
import { ufsWriteFile } from "./io/index.mjs";
import { summarizeProject } from "./afx/afx-utils.mjs";
import { MidiClipExporter } from "./afx/midi-clip-exporter.mjs";
import { writeJsonFileExporter } from "./afx/json-exporter.mjs";
/**
 * @import { ICLIParameters, TYArgsOptionsEntry } from "./cli-functions.mts";
 * @import { ILiveAlsReader } from "./io/index.mts";
 * @import { TAbletonLiveSet, TOptions } from "./types/index.mts";
 */
/** @internal */
const log = console.log;
/** @type {TYArgsOptionsEntry[]} */
export const yargsOptEntries = [
  { flag: "i", option: { type: "string", alias: "include", array: true, description: "Glob patterns to include for processing" } },
  { flag: "e", option: { type: "string", alias: "exclude", array: true, description: "Glob patterns to exclude from processing" } },
  { flag: "o", option: { type: "string", alias: "outDir", description: "Extracted midis out put directory.", default: "./midi-out" } },
  { flag: "D", option: { type: "boolean", alias: "dryRun", description: "Analyze only; no files written" } },
  { flag: "n", option: { type: "number", alias: "ppq", description: "Set pulses per quarter note (ticks per quarter). **Range: 96-1920**", default: 1920 } },
  { flag: "l", option: { type: "boolean", alias: "logEvents", description: "Enable dump events" } },
  { flag: "a", option: { type: "boolean", alias: "applyTempee", description: "Bake real-time timing via tempo automation" } },
  { flag: "m", option: { type: "boolean", alias: "dumpMidiJson", description: "Dump MIDI JSON along with export" } },
  { flag: "c", option: { type: "boolean", alias: "eliminateEnvelopeEvents", description: "Remove redundant/duplicate envelope events (⚠️ see README for details)" } },
  { flag: "t", option: { type: "boolean", alias: "eliminateTempoEvents", description: "Eliminate duplicate Tempo events" } },
  { flag: "x", option: { type: "number", alias: "envelopeSamplingFrequency", description: "Set the sampling frequency in Hz used to render automation envelopes as MIDI events. **Range: 24-120**", default: 120 } },
  {
    flag: "M",
    option: {
      type: "string",
      alias: "clipMode",
      choices: ["clip", "origin"],
      default: "clip",
      description: "MIDI export clip mode. 'clip' = active clip timeline, 'origin' = source times and content length.",
    },
  },
  { flag: "z", option: { type: "boolean", alias: "pack", description: "Export midi files as zipped data" } },
  { flag: "j", option: { type: "boolean", alias: "alsObj", description: "Output Live ALS Project data as json" } },
  { flag: "g", option: { type: "boolean", alias: "mergeTracks", description: "Merge all MIDI tracks and export as a single MIDI file" } },
  { flag: "h", option: { type: "boolean", alias: "help", description: "Show help" } },
  { flag: "v", option: { type: "boolean", alias: "version", description: "Show version number" } },
  { flag: "q", option: { type: "boolean", alias: "quiet", description: "suppress log output" } },
  { flag: "p", option: { type: "boolean", alias: "parallel", description: "Use parallel processing" } },
  { flag: "T", option: { type: "boolean", alias: "withTimestamp", description: "Enable timestamp in log line." } },
  { flag: "d", option: { type: "boolean", alias: "disableColors", description: "Disable color font (for pipe etc)" } },
  { flag: "C", option: { type: "boolean", alias: "showLiveColors", description: "Print Ableton Live palette colors" } },
  { flag: "B", option: { type: "boolean", alias: "useDashBoard", description: "Use progress dashboard" } },
  { flag: "L", option: { type: "number", alias: "logLines", description: "Number of log lines to display. This controls the log lines in the progress dashboard. (`useDashBoard`)", default: 15 } },
  { flag: "init", option: { type: "boolean", description: "Configure ~/.lme/preference.json interactively" } },
  {
    flag: "noEmoji",
    option: {
      type: "boolean",
      description: "Disable emoji in summary output",
    },
  },
  {
    flag: "S",
    option: {
      type: "string",
      alias: "summary",
      choices: ["text", "json"],
      default: "text",
      description: "Print export summary at the end. Accepts 'text' or 'json'.",
    },
  },
  {
    flag: "H",
    option: {
      type: "string",
      alias: "hashScope",
      choices: ["mid", "all", "none"],
      default: "all",
      description: "Hash scope for summary: 'mid' (.mid only), 'all' (all files), or 'none' (no hash)",
    },
  },
  {
    flag: "G",
    option: {
      type: "string",
      alias: "logDetails",
      description: "Controls the logging level for the ALS file parsing process.",
      choices: ["parse", "all", "none"],
      default: "none",
    },
  },
];
/**
 * @type {string=}
 */
let batchEnd;
/**
 * Setup configuration based on command line parameters.
 * @param {ICLIParameters} params The command line parameters.
 * @returns {void}
 */
export const setupConfiguration = (params) => {
  /* check output directory */ {
    const currentOutputDir = params.outDir;
    if (typeof currentOutputDir === "string" && currentOutputDir.length > 0) {
      setOutputRoot(currentOutputDir);
    } else if (isa(currentOutputDir) && currentOutputDir.length) {
      setOutputRoot(currentOutputDir.at(-1));
    }
  }
  if (params.disableColors) {
    colors.enable(false);
  }
  if (params.quiet) {
    updateLogger(true);
    return;
  }
  if (!params.dryRun) {
    /** @type {Parameters<typeof updateLogger>[1]} */
    const updateParam1 = {
      useDashboard: params.useDashBoard,
      withTimestamp: params.withTimestamp,
      logDetails: params.logDetails,
    };
    updateLogger(params.quiet, updateParam1);
  } else {
    updateLogger(true, { useDashboard: false });
  }
  batchEnd = params.logDetails === "none" ? "" : "\n";
};
/**
 * @param {string} path
 */
const toUnixPath = (path) => path.replace(/\\/g, "/");
/**
 * NOTE: update `paths` values
 * @param {string[]} paths
 */
const normalizeSlash = (paths) => {
  for (let idx = 0, pathsLen = paths.length; idx < pathsLen; ) {
    const path = paths[idx];
    paths[idx++] = toUnixPath(path);
  }
  return paths;
};
/**
 * Collect files based on command line parameters.
 * @param {ICLIParameters} params The command line parameters.
 * @returns {Promise<string[]>} A promise that resolves to an array of file paths.
 */
export const collectFiles = async (params) => {
  let files = normalizeSlash([...params._]);
  if (params.include) {
    const includedFiles = await glob(params.include);
    includedFiles.forEach((path) => files.push(toUnixPath(path)));
  }
  if (params.exclude && params.exclude.length) {
    const excludedFiles = await glob(params.exclude);
    files = difference(files, normalizeSlash(excludedFiles));
  }
  return uniq(files);
};
/**
 * @param {number=} value
 * @param {number} min
 * @param {number} max
 * @date 2026/09/18 00:08:16
 */
const clampNumberOption = (value, min, max) => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value < min ? min : value > max ? max : value;
  }
  return max;
};
/**
 * Build export options from parameters.
 *
 * + Here, we clamp the values ​​of the cli parameters to some extent.(`ppq`, `envelopeSamplingFrequency`)
 *
 * @param {ICLIParameters} parameters The command line parameters.
 * @returns {TOptions}
 */
export const buildExportOptions = (parameters) => {
  const ppq = clampNumberOption(parameters.ppq, 96, defaultPPQ);
  const envelopeSamplingFrequency = clampNumberOption(parameters.envelopeSamplingFrequency, 24, defaultSamplingFrequency);
  return {
    midiBuilderOptions: {
      applyTempeeBurn: +isTruthy(parameters.applyTempee),
      eliminateEnvelopeEvents: +isTruthy(parameters.eliminateEnvelopeEvents),
      eliminateTempoEvents: +isTruthy(parameters.eliminateTempoEvents),
      envelopeSamplingFrequency: envelopeSamplingFrequency,
      mergeTracks: +isTruthy(parameters.mergeTracks),
      clipMode: parameters.clipMode,
      ppq,
    },
    debugOptions: {
      dumpEvents: +isTruthy(parameters.logEvents),
      dumpMidiJson: +isTruthy(parameters.dumpMidiJson),
    },
  };
};
/**
 * Error handler for ALS/XML file processing.
 * @param {Error | unknown} e Error object or unknown.
 * @param {string} alsOrXmlPath Path to ALS or XML file.
 */
export const onError = (e, alsOrXmlPath) => {
  handleError(e, `\nError processing file: ${alsOrXmlPath}`.red);
};
/**
 * Create a local MIDI clip exporter.
 * @param {ILiveAlsReader} alsReader ALS reader instance.
 * @param {ICLIParameters} params CLI parameters.
 * @returns {MidiClipExporter}
 */
export const createLocalExporter = (alsReader, params) => {
  const exporter = new MidiClipExporter(alsReader);
  if (!params.dryRun) {
    exporter.addExporter(writeJsonFileExporter);
    if (params.pack) {
      exporter.mode = "pack";
    }
  }
  return exporter;
};
/**
 * Log ALS file path.
 * @param {string} path ALS file path.
 */
const logALSPath = (path) => {
  exportLog(TOP_LV_PREFIX + "📄 Loading Project File: ".cyan + path.gray(GRAY_LEVEL), 1);
};
const sm = create(6);
/**
 * Process each ALS file for export.
 * @param {MidiClipExporter} exporter Exporter instance.
 * @param {string} alsOrXmlPath ALS or XML file path.
 * @param {TOptions} options Export options.
 * @param {boolean} dryRun Dry-run flag.
 * @internal MUST USE CLI Process
 */
export const processEachAls = async (exporter, alsOrXmlPath, options, dryRun) => {
  try {
    const succeeded = await sm.flow(() => {
      logALSPath(alsOrXmlPath);
      return exporter.exportMidiClips(alsOrXmlPath, options);
    }, false);
    if (!succeeded) return false;
    if (dryRun) {
      log(`🔍 Analyzed: ${alsOrXmlPath}`.yellow);
      return true;
    }
    if (exporter.mode === "pack") {
      try {
        const zipData = await exporter.getZipBuffer();
        writeZipFile(exporter.alsBasename, zipData);
        return true;
      } catch (e) {
        console.error("Error creating zip file:", e);
        return false;
      }
    }
    exportLog(TOP_LV_PREFIX + "✅  Done MIDI extraction process:".cyan + ` ${alsOrXmlPath.gray(GRAY_LEVEL)}${batchEnd}`, 1);
  } catch (e) {
    onError(e, alsOrXmlPath);
    return false;
  }
  return true;
};
/**
 * Writes a zip file containing MIDI and JSON entries.
 * This function is called after all MIDI clips have been processed and exported.
 * It uses the fflate library to create a zip file from the entries managed by the zipEntryManager.
 * The zip file is named based on the ALS basename and saved in the output directory with an "-als.zip" suffix.
 *
 * @param {string} alsBasename alsBasename The base name of the ALS project used to name the zip file.
 * @param {Uint8Array} zipData The zipped data containing all MIDI and JSON entries.
 * @throws {Error} If there is an error during the zipping process.
 * @returns {void}
 */
const writeZipFile = (alsBasename, zipData) => {
  const zipFilePath = `${getOutputRoot()}/${alsBasename}-als.zip`;
  ufsWriteFile(zipFilePath, zipData, `✅ Zip file created: ${zipFilePath}`, "binary");
};
/**
 * Process ALS summary (dry-run or alsObj mode).
 * @param {TAbletonLiveSet} alsSet ALS set object.
 * @param {string} alsPath ALS file path.
 */
export const processALSSummary = (alsSet, alsPath) => {
  const summary = summarizeProject(alsSet);
  /** @type {(n: number, pad?: number) => string} */
  const fmt = (n, pad = 2) => n.toLocaleString().padEnd(pad);
  log(
    `${"L".colors("#b12585")}${"M".colors("#6d6de8")}${"E".colors("#33cc5c")}${"(dry-run)@SUMMARY".gray(GRAY_LEVEL)}: tracks=${fmt(summary.tracks).blue} clips=${fmt(summary.clips).blue}` +
      ` notes=${fmt(summary.notes, 6).cyan} ccs=${fmt(summary.ccs, 6).cyan} est=${fmt(summary.estBytes, 8).colors("#e86dc1") + "B".colors("#707070")} file=${alsPath.yellow} `,
  );
};