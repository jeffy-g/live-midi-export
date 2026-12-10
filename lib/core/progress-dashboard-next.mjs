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
 * @file src/lib/core/progress-dashboard-next.mts
 * @requires node.js env
 */
import { Deque } from "./deque.mjs";
/**
 * Defines the visual width of the progress bar in characters.
 */
const BAR_WIDTH = 28;
let _pdCleanupInstalled = false;
/**
 * Installs a minimal cleanup hook that restores the terminal cursor when the
 * process is about to exit.
 *
 * Registers `process.once` listeners for: `'exit'`, `'SIGINT'`, `'SIGTERM'`, `'uncaughtException'`, and `'unhandledRejection'`.
 * On the first such event, it writes the ANSI escape sequence `\x1b[?25h` (show cursor) to `out`.
 *
 * Idempotent: calling this function multiple times will not add duplicate
 * listeners. Safe to call in non-TTY environments (the write is harmless).
 * Not intended for browser environments.
 *
 * @param {NodeJS.WriteStream} out - Destination stream to write to, typically `process.stderr`.
 *
 * @example
 * // Hide the cursor, then ensure it is restored even on abrupt termination.
 * process.stderr.write("\x1b[?25l"); // hide cursor
 * pdInstallCleanup(process.stderr);   // restore cursor on exit/signals/errors
 *
 * @since 1.17.23
 */
function pdInstallCleanup(out) {
  if (_pdCleanupInstalled) return;
  _pdCleanupInstalled = true;
  const restore = () => {
    try {
      out.write(CSR_RESET + SHOW_CURSOR);
    } catch {}
  };
  for (const ev of ["exit", "SIGINT", "SIGTERM", "uncaughtException", "unhandledRejection"]) {
    process.once(ev, restore);
  }
}
/**
 * Holds the singleton instance of the ProgressDashboard.
 * @type {ProgressDashboard=}
 */
let _instance;
/**
 * Returns the shared singleton instance of the ProgressDashboard.
 * This allows different modules to access the same dashboard instance.
 * @returns The singleton ProgressDashboard instance.
 */
export const getSharedInstance = () => _instance;
const round = Math.round;
/**
 * Manages a CLI progress bar and a scrolling log display.
 *
 * @class ProgressDashboard
 * @classdesc A class-based, singleton-driven progress dashboard for command-line interfaces.
 * It provides a persistent display area for a progress bar and a scrolling log of recent messages,
 * using a Deque for efficient log management.
 *
 * Features:
 * - **Singleton Access**: A single shared instance can be accessed via `getSharedInstance()`, allowing different parts of an application to log to the same dashboard.
 * - **Progress Bar**: Visually indicates the progress of a long-running task.
 * - **Log Display**: Shows a configurable number of recent log messages in a FIFO (First-In, First-Out) manner.
 * - **Efficient Logging**: Uses a Deque data structure to efficiently manage the log buffer, avoiding performance issues associated with array shifting.
 * - **Dynamic Updates**: The header, total progress value, and number of log rows can be updated at any time.
 */
export class ProgressDashboard {
  /**
   * The number of log lines to display below the progress bar.
   * @private
   */
  _rows = 5;
  /**
   * Tracks whether the dashboard is currently active and rendering.
   * @private
   */
  _active = false;
  /**
   * Tracks the visibility state of the cursor.
   * @private
   */
  _hiddenCursor = false;
  /**
   * A double-ended queue to store log messages efficiently.
   * @private
   */
  _logs = new Deque();
  /**
   * The output stream to write to (defaults to `process.stderr`).
   * @private
   */
  _output = process.stderr;
  /**
   * Stores the most recently rendered progress line to prevent unnecessary redraws.
   * @private
   */
  _lastProgressLine = "";
  /**
   * The header text displayed before the progress bar.
   * @private
   */
  _header;
  /**
   * The total number of items for progress calculation.
   * @private
   */
  _total;
  _useRegion = false;
  /**
   * 1-based: A `fixed row` that draws a bar.
   */
  _progressRow = 0;
  /**
   * 1-based: Start of dedicated log scroll area
   */
  _logTop = 0;
  /**
   * 1-based: Bottom row of the log-dedicated scroll area
   */
  _logBottom = 0;
  /**
   * Creates a new ProgressDashboard instance.
   * Note: This constructor sets a global singleton instance. Creating multiple instances will overwrite the singleton.
   *
   * @param {number} [total=0] - The total value for the progress bar.
   * @param {number} [rows=5] - The number of log lines to display. Must be at least 1.
   * @param {string} [header="Exporting"] - The header text to display before the progress bar.
   */
  constructor(total = 0, rows = 5, header = "Exporting") {
    this._header = header;
    this._total = total;
    this._rows = Math.max(1, rows);
    _instance = this;
  }
  /**
   * Checks if the dashboard is currently active.
   * @returns {boolean}
   */
  get isActive() {
    return this._active;
  }
  /**
   * @todo jsdoc
   */
  drawTop = false;
  /**
   * @todo jsdoc
   */
  topToBottom = false;
  calcCursorPos() {
    this._progressRow = 1;
    const termRows = Math.max(1, +this._output.rows || 24);
    const logRows = 1 + this._rows;
    if (termRows <= 1) {
      this._logTop = 1;
      this._logBottom = 1;
    } else {
      if (this.drawTop) {
        this._logTop = 2;
        this._logBottom = Math.min(termRows, logRows);
      } else {
        const usable = Math.max(2, Math.min(termRows, logRows));
        this._progressRow = termRows - (usable - 1);
        this._logTop = this._progressRow + 1;
        this._logBottom = termRows;
      }
    }
  }
  /** @type {() => void=} */
  _resizeHandler;
  /**
   * Starts the dashboard, hides the cursor, and clears the screen for rendering.
   */
  start() {
    if (this._active) return;
    this._active = true;
    const logger = this._output;
    const isTTY = !!logger.isTTY;
    this._useRegion = isTTY;
    logger.write(CLEAR_SCREEN + HOME);
    if (isTTY) {
      this.calcCursorPos();
      logger.write(CSR(this._logTop, this._logBottom));
      this.hideCursor();
      pdInstallCleanup(logger);
      logger.write(CUP(this._progressRow, 1) + EL);
      this.clearLogRegion();
      logger.write(CUP(this._progressRow, 1));
    } else {
      this.hideCursor();
      pdInstallCleanup(logger);
    }
    this.progress(0, "Starting...");
    if (this._useRegion) {
      const handler = () => this._reapplyRegion();
      logger.on?.("resize", handler);
      this._resizeHandler = () => logger.off?.("resize", handler);
    }
  }
  /**
   * Stops the dashboard, clears the screen, and restores the cursor.
   */
  stop() {
    if (!this._active) return;
    this._active = false;
    this._resizeHandler?.();
    this._resizeHandler = undefined;
    const logger = this._output;
    if (this._useRegion) {
      logger.write(CSR_RESET);
    }
    logger.write(CLEAR_SCREEN + HOME);
    this.showCursor();
  }
  /**
   * Updates the progress bar.
   * @param {number} done - The number of completed items.
   * @param {string} [message] - An optional message to append to the progress line.
   */
  progress(done, message) {
    const total = this._total;
    const pct = total > 0 ? Math.min(done / total, 1) : 0;
    const fill = round(BAR_WIDTH * pct);
    const bar = "█".repeat(fill) + "─".repeat(BAR_WIDTH - fill);
    this._lastProgressLine = `${this._header} [${bar}] ${(pct * 100).toFixed(1)}% (${done}/${total}) ${message || ""}\n`;
    if (!this._active) return;
    if (this._useRegion) {
      this._output.write(CUP(this._progressRow, 1) + EL + this._lastProgressLine);
    } else {
      this.render();
    }
  }
  /**
   * Adds a new log message to the dashboard.
   * If the log buffer is full, the oldest message is removed.
   * @param {string} line - The log message to add.
   */
  pushLog = (line) => {
    const dq = this._logs;
    dq.push(line);
    while (dq.length > this._rows) dq.shift();
    if (!this._active) return;
    if (this._useRegion) {
      if (this.topToBottom) {
        this.renderLogRegion();
        return;
      }
      this._output.write(CUP(this._logBottom, 1) + EL + line + "\n" + CUP(this._progressRow, 1));
    } else {
      this.render();
    }
  };
  clearLogRegion() {
    const logger = this._output;
    const range = this._logBottom - this._logTop + 1;
    if (this.topToBottom) {
      for (let i = 0; i < range; i++) {
        logger.write(CUP(this._logTop + i, 1) + EL);
      }
      return;
    }
    logger.write(CUP(this._logTop, 1));
    for (let i = 0; i < range; i++) {
      logger.write(EL + "\n");
    }
  }
  renderLogRegion() {
    const dq = this._logs;
    const logger = this._output;
    if (this.topToBottom) {
      this.clearLogRegion();
      for (let i = 0, L = Math.min(this._rows, dq.length); i < L; i++) {
        logger.write(CUP(this._logTop + i, 1) + EL + (dq.at(i) ?? ""));
      }
      logger.write(CUP(this._progressRow, 1));
      return;
    }
    const start = Math.max(0, dq.length - this._rows);
    logger.write(CUP(this._logTop, 1));
    for (let i = start; i < dq.length; i++) {
      logger.write(EL + (dq.at(i) ?? "") + "\n");
    }
  }
  /**
   * Hides the terminal cursor.
   * @private
   */
  hideCursor() {
    if (!this._hiddenCursor) {
      this._output.write(HIDE_CURSOR);
      this._hiddenCursor = true;
    }
  }
  /**
   * Shows the terminal cursor.
   * @private
   */
  showCursor() {
    if (this._hiddenCursor) {
      this._output.write(SHOW_CURSOR);
      this._hiddenCursor = false;
    }
  }
  /**
   * Renders the entire dashboard (progress line and log lines) to the output stream.
   * @private
   * @param {string} [progress] - An optional, one-time progress line to display. If not provided, the last saved progress line is used.
   */
  render(progress) {
    const logger = this._output;
    const progressLine = progress || this._lastProgressLine;
    logger.write(progressLine + "\n");
    const dq = this._logs;
    for (let i = 0, L = this._rows; i < L; i++) {
      logger.write((dq.at(i) ?? "") + "\n");
    }
  }
  /**
   * Re-apply scroll region after `rows` change (active & region mode).
   * Clears our area, repositions, and repaints progress + recent logs.
   */
  _reapplyRegion() {
    const logger = this._output;
    logger.write(CSR_RESET);
    this.calcCursorPos();
    logger.write(CSR(this._logTop, this._logBottom));
    logger.write(CUP(this._progressRow, 1) + EL);
    this.clearLogRegion();
    logger.write(CUP(this._progressRow, 1) + EL + (this._lastProgressLine || ""));
    this.renderLogRegion();
    logger.write(CUP(this._progressRow, 1));
  }
}
const ESC = "\x1b[";
const HIDE_CURSOR = `${ESC}?25l`;
const SHOW_CURSOR = `${ESC}?25h`;
const CLEAR_SCREEN = `${ESC}2J`;
const HOME = `${ESC}H`;
//! cursor positioning
/**
 * ```
 * `${ESC}${row};${col}H`
 * ```
 *
 * @type {(row: number, col?: number) => string}
 */
const CUP = (row, col = 1) => `${ESC}${row};${col}H`;
/**
 * ```
 * "\u001B[" + "2K";
 * ```
 */
const EL = ESC + "2K";
/**
 * ```
 * `${"\x1b["}${top};${bottom}r`
 * ```
 *
 * @type {(top: number, bottom: number) => string}
 */
const CSR = (top, bottom) => `${ESC}${top};${bottom}r`;
const CSR_RESET = ESC + "r";