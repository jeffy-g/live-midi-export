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
 * @file src/io/live-als-reader.mts
 */
import type { TAbletonAls } from "../types/index.mts";
export interface ILiveAlsReader {
  name: string;
  parse(pathOrBlob: TAlsInput): Promise<TAbletonAls>;
}
export type TAlsInput = string | File;
