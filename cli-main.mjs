#!/usr/bin/env node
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
 * @file src/cli-main.mts
 * @command tsx src/cli-main.mts
 */
import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import { exportLog, GRAY_LEVEL } from "./lib/core/logger.mjs";
import { getDefaultReader } from "./io/index.mjs";
import { LiveSetBuilder } from "./afx/live-set-builder.mjs";
import { showLiveColors } from "./lib/ableton/live-constants.mjs";
import { ProgressDashboard } from "./lib/core/progress-dashboard-next.mjs";
import { onError, collectFiles, processEachAls, yargsOptEntries, processALSSummary, buildExportOptions, setupConfiguration, createLocalExporter } from "./cli-functions.mjs";
import { ufs, isTruthy, handleError, getOutputRoot, performanceNow } from "./lib/core/utils.mjs";
import { printExportSummary, waitForExportSettle } from "./lib/export-summary.mjs";
import { reportAspect } from "./debug/inspect.mjs";
import { applyPreference } from "./cli-configuration.mjs";
import { runCliConfigurePrompt } from "./tool/cli/configure-prompts.mjs";
/**
 * @import { ICLIParameters } from "./cli-functions.mts";
 */
/** LME version string */
const version = "v2.1.0";
/** time tag */
const TIME_TAG = "live-midi-export";
/**
 * Use this when you need a log, regardless of the logger.
 */
const _log = console.log;
const HELP_COL_MAX = 172;
/**
 * Parse CLI arguments.
 * @returns {Promise<ICLIParameters>}
 */
async function parseCliArgs(locale = "en") {
  const cli = yargs(hideBin(process.argv))
    .locale(locale)
    .scriptName("lme")
    .version(false)
    .help(false)
    .wrap(
      Math.min(HELP_COL_MAX, (process.stdout.columns || HELP_COL_MAX + 2) - 2),
    )
    .strictOptions();
  for (let idx = 0, yargsOptRegistryLen = yargsOptEntries.length; idx < yargsOptRegistryLen; ) {
    const opt = yargsOptEntries[idx++];
    cli.option(opt.flag, opt.option);
  }
  return /** @type {any} */ (cli.usage("$0 <inputs...> [options]").help().argv);
}
/** progress gray level */
const PROG_GRAY = 15;
/**
 * Main function to run the CLI tool.
 * It processes ALS files, extracts MIDI clips, and exports them based on the provided options.
 *
 * + env __`LME_DEBUG_CLI`__ - log cli parameters
 */
async function main() {
  const parsedParams = await parseCliArgs();
  if (isTruthy(process.env.LME_DEBUG_CLI)) _log("parseCliArgs:", parsedParams);
  if (parsedParams.init) {
    const result = await runCliConfigurePrompt();
    if (result.reason === "non-tty") {
      console.error("❌ --init requires an interactive TTY.");
      process.exitCode = 1;
      return;
    }
    return;
  }
  const params = await applyPreference(parsedParams, undefined, hideBin(process.argv));
  if (isTruthy(process.env.LME_DEBUG_CLI)) _log("applyPreference:", params);
  if (!params) {
    process.exit(1);
  }
  if (params.version) {
    _log(`Live MIDI Export CLI ${version}`);
    return;
  }
  if (params.showLiveColors) {
    showLiveColors();
    return;
  }
  setupConfiguration(params);
  const inputFiles = await collectFiles(params);
  if (inputFiles.length === 0) {
    console.error("❌ No target files specified. Please provide file paths or use --include.".red);
    process.exit(1);
  }
  const options = buildExportOptions(params);
  const alsReader = getDefaultReader();
  const isDry = params.dryRun;
  const isQuiet = params.quiet;
  const isParallel = params.parallel;
  let successCount = 0;
  let failureCount = 0;
  let done = 0;
  let pdash;
  if (!isDry) {
    const startMsg = startBunner(isParallel ? "Multi" : "Single");
    if (params.useDashBoard) {
      pdash = new ProgressDashboard(inputFiles.length, params.logLines);
      pdash.drawTop = true;
      pdash.start();
      pdash.progress(done);
    } else {
    }
    exportLog(startMsg, 1);
  }
  const start = performanceNow();
  if (!params.parallel) {
    if (isDry || params.alsObj) {
      if (isDry) {
        _log("🔍 Dry-run mode enabled".yellow, "(No files write)".gray(GRAY_LEVEL));
      } else {
        exportLog("🔄 Exporting ALS project data as JSON...".yellow, 1);
      }
      const exporter = new LiveSetBuilder(alsReader);
      const method = isDry ? "createLiveSetFrom" : "exportAlsProjectJson";
      for (let idx = 0, L = inputFiles.length; idx < L; ) {
        const alsOrXmlPath = inputFiles[idx++];
        pdash && pdash.progress(done++, `Processing: ${alsOrXmlPath}`.gray(PROG_GRAY));
        try {
          const set = await exporter[method](alsOrXmlPath, options);
          if (!isQuiet && set) processALSSummary(set, alsOrXmlPath);
          successCount++;
        } catch (e) {
          failureCount++;
          onError(e, alsOrXmlPath);
        }
      }
    } else {
      exportLog("🔄 Exporting MIDI clips...".yellow, 1);
      const exporter = createLocalExporter(alsReader, params);
      for (let idx = 0, L = inputFiles.length; idx < L; ) {
        const alsOrXmlPath = inputFiles[idx++];
        pdash && pdash.progress(done++, `Processing: ${alsOrXmlPath}`.gray(PROG_GRAY));
        if (await processEachAls(exporter, alsOrXmlPath, options)) {
          successCount++;
        } else {
          failureCount++;
        }
      }
    }
  } else {
    const promises = [];
    for (let idx = 0, L = inputFiles.length; idx < L; ) {
      const alsOrXmlPath = inputFiles[idx++];
      pdash && pdash.progress(done++, `Processing: ${alsOrXmlPath}`.gray(PROG_GRAY));
      promises.push(processEachAls(createLocalExporter(alsReader, params), alsOrXmlPath, options, isDry));
    }
    const results = await Promise.all(promises);
    for (const result of results) {
      if (result) successCount++;
      else failureCount++;
    }
  }
  pdash && pdash.stop();
  const span = performanceNow() - start;
  {
    let lastLogMsg;
    if (failureCount) {
      const label = isDry ? "Analysis" : "Export midi";
      lastLogMsg = `${label}: process done with failures, success(${successCount}), failed(${failureCount}), files(${inputFiles.length}):`;
      process.exitCode = 1;
    } else if (isDry) {
      lastLogMsg = `Analysis complete: no files were written. files(${inputFiles.length}):`;
    } else {
      lastLogMsg = `Export midi: all process done!, files(${inputFiles.length}):`;
    }
    _log(lastLogMsg, inputFiles);
    _log(`ℹ️ performanceNow:${TIME_TAG} - ${span.toFixed(4).yellow}ms\n`);
  }
  if (params.summary && !isDry && !params.alsObj && successCount > 0) {
    const outputRoot = getOutputRoot();
    const format = params.summary;
    await waitForExportSettle(outputRoot, {
      stableChecks: 3,
    });
    const summary = await printExportSummary({
      dir: outputRoot,
      emoji: !params.noEmoji,
      format,
      hashScope: params.hashScope,
    });
    if (params.summary === "text") _log(summary);
    else {
      ufs.writeText("lme-parse-summary.json", summary);
    }
  }
  if (isTruthy(process.env.ENABLE_LME_INSPECT)) reportAspect();
}
/** @type {(mode: string) => string} */
const startBunner = (mode) => `✨ ${mode}-threaded mode enabled`.yellow;
main().catch((reason) => handleError(reason, "Error at main()"));