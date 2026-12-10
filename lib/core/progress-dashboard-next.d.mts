/**
 * Returns the shared singleton instance of the ProgressDashboard.
 * This allows different modules to access the same dashboard instance.
 * @returns The singleton ProgressDashboard instance.
 */
export declare const getSharedInstance: () => UWrap<ProgressDashboard>;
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
export declare class ProgressDashboard {
  /**
   * The number of log lines to display below the progress bar.
   * @private
   */
  private _rows;
  /**
   * Tracks whether the dashboard is currently active and rendering.
   * @private
   */
  private _active;
  /**
   * Tracks the visibility state of the cursor.
   * @private
   */
  private _hiddenCursor;
  /**
   * A double-ended queue to store log messages efficiently.
   * @private
   */
  private _logs;
  /**
   * The output stream to write to (defaults to `process.stderr`).
   * @private
   */
  private _output;
  /**
   * Stores the most recently rendered progress line to prevent unnecessary redraws.
   * @private
   */
  private _lastProgressLine;
  /**
   * The header text displayed before the progress bar.
   * @private
   */
  private _header;
  /**
   * The total number of items for progress calculation.
   * @private
   */
  private _total;
  private _useRegion;
  /**
   * 1-based: A `fixed row` that draws a bar.
   */
  private _progressRow;
  /**
   * 1-based: Start of dedicated log scroll area
   */
  private _logTop;
  /**
   * 1-based: Bottom row of the log-dedicated scroll area
   */
  private _logBottom;
  /**
   * Creates a new ProgressDashboard instance.
   * Note: This constructor sets a global singleton instance. Creating multiple instances will overwrite the singleton.
   *
   * @param {number} [total=0] - The total value for the progress bar.
   * @param {number} [rows=5] - The number of log lines to display. Must be at least 1.
   * @param {string} [header="Exporting"] - The header text to display before the progress bar.
   */
  constructor(total?: number, rows?: number, header?: string);
  /**
   * Checks if the dashboard is currently active.
   * @returns {boolean}
   */
  get isActive(): boolean;
  /**
   * @todo jsdoc
   */
  drawTop: boolean;
  /**
   * @todo jsdoc
   */
  topToBottom: boolean;
  private calcCursorPos;
  /** @type {() => void=} */
  private _resizeHandler?;
  /**
   * Starts the dashboard, hides the cursor, and clears the screen for rendering.
   */
  start(): void;
  /**
   * Stops the dashboard, clears the screen, and restores the cursor.
   */
  stop(): void;
  /**
   * Updates the progress bar.
   * @param {number} done - The number of completed items.
   * @param {string} [message] - An optional message to append to the progress line.
   */
  progress(done: number, message?: string): void;
  /**
   * Adds a new log message to the dashboard.
   * If the log buffer is full, the oldest message is removed.
   * @param {string} line - The log message to add.
   */
  pushLog: (line: string) => void;
  private clearLogRegion;
  private renderLogRegion;
  /**
   * Hides the terminal cursor.
   * @private
   */
  private hideCursor;
  /**
   * Shows the terminal cursor.
   * @private
   */
  private showCursor;
  /**
   * Renders the entire dashboard (progress line and log lines) to the output stream.
   * @private
   * @param {string} [progress] - An optional, one-time progress line to display. If not provided, the last saved progress line is used.
   */
  private render;
  /**
   * Re-apply scroll region after `rows` change (active & region mode).
   * Clears our area, repositions, and repaints progress + recent logs.
   */
  private _reapplyRegion;
}
