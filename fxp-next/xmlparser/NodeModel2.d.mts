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
import type { TScanTagAttrs, TScanTagResult, TParseAnyResult } from "./TagScanner.mts";
declare const METADATA_SYMBOL: unique symbol;
export declare const getMetaDataSymbol: () => typeof METADATA_SYMBOL;
export type TXmlNodeDataBase = {
  [tagName: string]: Record<string, any> | TXmlNodeData[] | TParseAnyResult | undefined;
};
export type TMetaSymbolMap = {
  [METADATA_SYMBOL]?: {
    startIndex: number;
  };
};
export type TXmlNodeData = TParseAnyResult | (TXmlNodeDataBase & TMetaSymbolMap);
export type TXmlChildNode = Record<string, TXmlNodeData | TXmlNodeData[]> & TMetaSymbolMap;
export type TOrderedJs = TXmlNodeData[];
export type TUnorderedObj = TXmlChildNode;
export type TOptionalBoolean = boolean | undefined;
export type TParseReturn<TPreserve extends TOptionalBoolean = undefined> = TPreserve extends true ? TOrderedJs : TUnorderedObj;
export type TNodeTypeByPreserve<TPreserve extends TOptionalBoolean = undefined> = TPreserve extends true ? TXmlNode : TXmlNodeMap;
export type TXMLNodeBase<Child extends unknown> = {
  tagName: string;
  child: Child;
  /**
   * @see {@link TScanTagAttrs}
   */
  [":@"]?: TScanTagAttrs<any>;
  hasChild: 0 | 1;
};
/**
 * type for **Unordered node**.
 */
export type TXmlNodeMap = TXMLNodeBase<TXmlChildNode>;
/**
 * type for **Ordered node**.
 */
export type TXmlNode = TXMLNodeBase<TXmlNodeData[]>;
export { };
