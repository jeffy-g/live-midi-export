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
import type { validate } from "./validator.mjs";
import XMLParser from "./xmlparser/XMLParser.mjs";
import NodeMapParser from "./xmlparser/NodeMapParser.mjs";
import NodeMapSwitch from "./xmlparser/NodeMapSwitch.mjs";
export { lexTagAtMap } from "./xmlparser/TagScanner.mjs";
export { decodeEntities } from "./entities/EntityDecoder.mjs";
export type * from "./xmlparser/OptionsBuilder.mts";
export type * from "./xmlparser/ParserContract.mts";
export type * from "./xmlparser/TagScannerTypes.mts";
export type * from "./validator.mjs";

declare const XMLValidator: {
  validate: typeof validate;
};
declare const version = "0.19.11-dev";
export { XMLParser, NodeMapParser, NodeMapSwitch, XMLValidator, version };
