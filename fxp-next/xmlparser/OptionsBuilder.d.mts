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
export type TScanTagAttrs<V = unknown> =
  | Record<string, V>
  // when `attributesGroupName` is provided, attrs will be wrapped as { [group]: TScanAttrs }
  | { [group: string]: Record<string, V> };
export type TIgnoreAttributePredicate = (attrName: string, jPath?: string, isLeafNode?: boolean, isAttr?: boolean) => boolean;
export type TStrnumOptions = {
  hex: boolean;
  leadingZeros: boolean;
  eNotation?: boolean;
  /**
   * CAUTION: If you pass a RegExp with the `g` or `y` flag, `RegExp#test()` updates `lastIndex`.
   * Reusing the same instance across calls can make `skipLike` results stateful.
   * Prefer a non-global RegExp, or pass a fresh instance for each call.
   */
  skipLike?: RegExp;
  /**
   * Can set this value to **`false`** if you are passing a string that has already been trimmed.
   * @default true
   */
  shouldTrim?: boolean;
};
export type TTagValueProcessor = (tagName: string, val: any, jPath: string, hasAttributes?: boolean, isLeafNode?: boolean) => any;
export type TAttributeValueProcessor = (attrName: string, val: any, jPath?: string) => any;
export type TArrayPredicate = (tagName: string, jPath: string, isLeafNode?: boolean, isAttr?: boolean) => boolean;
export type TUpdateTag = (tagName: string, jPath: string, attrs?: TScanTagAttrs) => string | boolean;
/**
 * Controls how **text nodes** are handled during parsing.
 *
 * - `"keep"`  : Emit text nodes **as-is** (no normalization).
 * - `"skip"`  : **Do not emit** text nodes at all (mixed content collapses to elements only).
 * - `"digest"`: **Coalesce adjacent** text nodes and apply **light normalization**:
 *   - entity decode (e.g. `&amp;` → `&`)
 *   - line ending normalization (CRLF/CR → `\n`) *unless ignoreEOL is enabled*
 *   - optional trim/collapse per other options (e.g. `trimValues`)
 *
 * @default "skip"  // ALS ワークロード向け既定
 * @todo 2025/9/19 7:14:59 時点で、`"digest"` は未実装
 * @remarks
 * - `"digest"` は巨大テキストでもスライス回数を抑える設計（性能配慮）。
 * - `"keep"` は原文保持が必要な場合にのみ推奨（メモリ/GCコスト増に注意）。
 * - CDATA 内テキストも本ポリシーに従います。
 * @see {@link X2jOptions.ignoreEOL}
 * @see {@link X2jOptions.trimValues}
 */
export type TTextPolicy = "keep" | "skip" | "digest";
/**
 * @date 2026/05/11 14:08:50
 * @internal
 */
export type TInternalOptions = {
  skipTextNodeCompaction?: true;
};
export type TInternalParserOptions = X2jOptions & TInternalOptions;
/* eslint-disable @typescript-eslint/naming-convention */
export type X2jOptions = {
  /**
   * @default "keep"
   */
  textPolicy?: TTextPolicy;
  /**
   * Whether to skip line ending normalization.
   * @default undefined
   */
  ignoreEOL?: boolean;
  /**
   * Validates whether `tagName` and `attributeName` are strings conforming to the **xml specification**. (Default is no validation)
   *
   * + Note: Enabling validation may slightly decrease performance.
   *
   * TODO: 2025/10/19 22:24:16 - jsdoc
   * @default undefined
   */
  strict?: boolean;
  /**
   * Preserve the order of tags in resulting JS object
   * @default undefined
   */
  preserveOrder?: boolean;
  /**
   * Give a prefix to the attribute name in the resulting JS object
   * @default "@_"
   */
  attributeNamePrefix: string;
  /**
   * A name to group all attributes of a tag under, or `undefined` to disable
   * @default undefined
   */
  attributesGroupName?: string;
  /**
   * The name of the next node in the resulting JS
   * @default "#text"
   */
  textNodeName: string;
  /**
   * Whether to ignore attributes when parsing
   *
   * When `true` - ignores all the attributes
   *
   * When `false` - parses all the attributes
   *
   * When `Array<string | RegExp>` - filters out attributes that match provided patterns
   *
   * When `Function` - calls the function for each attribute and filters out those for which the function returned `true`
   *
   * @default true
   */
  ignoreAttributes: boolean | string[] | RegExp[] | TIgnoreAttributePredicate;
  /**
   * Whether to remove namespace string from tag and attribute names
   * @default undefined
   */
  removeNSPrefix?: boolean;
  /**
   * Whether to allow attributes without value
   * @default undefined
   */
  allowBooleanAttributes?: boolean;
  /**
   * Whether to parse tag value with `strnum` package
   * @default true
   */
  parseTagValue: boolean;
  /**
   * Parse attribute's value to float / integer / boolean.
   *
   * Whether to parse attribute value with `strnum` package
   * @default undefined
   * @see {@link X2jOptions.attributeValueProcessor}
   */
  parseAttributeValue?: boolean;
  /**
   * Whether to remove surrounding whitespace from tag or attribute value
   * @default true
   */
  trimValues: boolean;
  /**
   * Parsed CDATA as separate property
   *
   * Give a property name to set CDATA values to instead of merging to tag's text value
   * @default undefined
   */
  cdataPropName?: string;
  /**
   * Options to pass to `strnum` for parsing numbers
   * @default
   * {
   *   hex: true,
   *   leadingZeros: true,
   *   eNotation: true,
   *   shouldTrim: true
   * }
   */
  numberParseOptions: TStrnumOptions;
  /**
   * Control how tag value should be parsed. Called only if tag value is not empty
   *
   * @returns {undefined|null} `undefined` or `null` to set original value.
   * @returns {unknown}
   *
   * 1. Different value or value with different data type to set new value.
   * 2. Same value to set parsed value if `parseTagValue: true`.
   *
   * @default undefined;
   */
  tagValueProcessor?: TTagValueProcessor;
  /**
   * Control how attribute value should be parsed
   *
   * + Returns the **processed** value or **`null`**.
   *
   * @default undefined;
   * @see {@link X2jOptions.parseAttributeValue}
   */
  attributeValueProcessor?: TAttributeValueProcessor;
  /**
   * Nodes to stop parsing at
   * @default undefined
   */
  stopNodes?: string[];
  /**
   * Whether to always create a text node
   *
   * + Always create a separate property for text value of a tag.
   *   + This is origin fxp behavior
   * @default undefined
   */
  alwaysCreateTextNode?: boolean;
  /**
   * If set, parse comments and set as this property
   * @default undefined
   */
  commentPropName?: string;
  /**
   * List of tags without closing tags
   * @default undefined
   */
  unpairedTags?: string[];
  /**
   * Whether to process default and DOCTYPE entities
   *
   * + Applies to **Tag value** and **Attribute value**.
   *
   * @default true
   */
  processEntities: boolean;
  /**
   * Whether to process HTML entities
   * @default undefined
   */
  htmlEntities?: true;
  /**
   * Whether to ignore the declaration tag from output
   * @default undefined
   */
  ignoreDeclaration?: boolean;
  /**
   * Whether to ignore Pi tags
   * @default undefined
   */
  ignorePiTags?: boolean;
  /**
   * Transform tag names
   * @default undefined
   */
  transformTagName?: (tagName: string) => string;
  /**
   * Transform attribute names
   * @default undefined
   */
  transformAttributeName?: (attrName: string) => string;
  /**
   * Change the tag name when a different name is returned. Skip the tag from parsed result when false is returned.
   * Modify `attrs` object to control attributes for the given tag.
   *
   * @returns false to skip the tag
   * @default undefined
   */
  updateTag?: TUpdateTag;
  /**
   * If true, adds a Symbol to all object nodes, accessible by {@link XMLParser.getMetaDataSymbol} with
   * metadata about each the node in the XML file.
   * @default undefined
   */
  captureMetaData?: true;
  /**
   * Determine whether a tag should be parsed as an array
   * @default undefined
   * @deprecated I determined that this feature is not particularly necessary for XML parsing.
   */
  isArray?: TArrayPredicate;
};
export declare const defaultOptions: X2jOptions;
/**
 * @import { X2jOptions, TInternalOptions } from "./OptionsBuilder.mts";
 */
/**
 * @param {Partial<X2jOptions>} options
 * @returns {X2jOptions}
 */
export declare const buildOptions: (options?: Partial<X2jOptions>) => X2jOptions;
