/*!
// Copyright jeffy-g 2026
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
 * @file ts/xmlparser/NodeMapSwitch.mts
 * @summary Experimental switch/charCode parser variant for XML → node-map transforms.
 *
 * @description
 * `NodeMapSwitch` is the staging parser for the next node-map scanner. It keeps the same
 * external parse semantics as `NodeMapParser`, while concentrating parser-loop experiments
 * that are easier to evaluate in isolation:
 *
 * - a branch-oriented main loop that classifies markup with `switch`;
 * - character-code checks (`String#charCodeAt`) on hot text/markup paths;
 * - shared node construction, text policy, stop-node, and finalization behavior inherited from `NodeMapParser`.
 *
 * The implementation is intentionally close to `NodeMapParser` so parse-behavior changes can be
 * promoted back to the generic parser without changing the public `XMLParser` contract.
 *
 * **Hot-path traits**
 * - Keeps character dispatch numeric where it has measured value.
 * - Reuses parser state objects to preserve hidden-class stability across runs.
 * - Leaves proto-safe tag/attribute handling and node append policy aligned with `NodeMapParser`.
 *
 * @remarks
 * - Treat this file as the performance workbench for the parser loop, not as a separate XML dialect.
 * - The parser should stay behavior-compatible with `NodeMapParser` unless a documented benchmark branch says otherwise.
 * - Keep benchmark notes tied to the selected scanner phase so parser-loop changes can be compared cleanly.
 *
 * @example
 * import NodeMapSwitch from "./NodeMapSwitch.mjs";
 * const parser = new NodeMapSwitch({ preserveOrder: false });
 * const obj = parser.parseXml("<a x=\"1\"><b>t</b></a>");
 * // obj = { a: { x: "1", b: { ":#text": "t" } } }
 *
 * @see NodeMapParser for the generic implementation that owns the shared parser semantics.
 * @since refactor/v10-beta.3-preview.7
 * @since 0.16.10-dev (next step)
 */
import NodeMapParser from "./NodeMapParser.mjs";
import type {
  TParseReturn,
  TOptionsWithPreserve, // 2026/05/29 05:31:48
  TOptionalBoolean,
} from "./ParserContract.mts";

/**
 * Build JS node-map via a switch-driven scanner.
 * - Attributes are adopted as payload (no per-key merge on hot path).
 * - "__proto__" in tag/attrs is pinned (proto-safe).
 *
 * @template {TOptionalBoolean} [TPreserve=undefined]
 * @extends NodeMapParser<TPreserve>
 */
export default class NodeMapSwitch<TPreserve extends TOptionalBoolean = undefined> extends NodeMapParser<TPreserve> {
  /**
   * @param {TOptionsWithPreserve<TPreserve>=} options
   */
  constructor(options?: TOptionsWithPreserve<TPreserve>);
  /**
   * @param {string} xmlData
   * @returns {TParseReturn<TPreserve>}
   */
  parseXml(xmlData: string): TParseReturn<TPreserve>;
}
