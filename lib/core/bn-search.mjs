/*!
 * Original Source: @tonejs/midi
 * Original License: MIT License (https://github.com/Tonejs/Midi/blob/master/LICENSE.md)
 *
 * This file is part of the live-midi-export project.
 * Copyright (c) 2025 jeffy-g
 * Released under the MIT license.
 *
 * The original license text can be found in THIRD-PARTY-LICENSES.
 */
/**
 * @file src/lib/core/bn-search.mts
 */
const floor = Math.floor;
/**
 * Return the index of the element at or before the given property
 *
 * + find Last IndexAt Or Before
 *
 * Return the index of the last element whose property is
 * less than or equal to the target value. (2026/07/30 00:56:12)
 *
 * + upperBoundIndex - 1
 *
 * @internal
 */
export const floorIndex = (array, value, prop) => {
  let high = array.length - 1;
  if (high < 0 || array[high][prop] <= value) return high;
  let low = 0;
  let result = -1;
  while (low <= high) {
    const mid = floor((low + high) / 2);
    if (array[mid][prop] > value) {
      high = mid - 1;
    } else {
      result = mid;
      low = mid + 1;
    }
  }
  return result;
};
/**
 * + lowerBoundIndex
 * @internal
 */
export const ceilIndex = (array, value, prop) => {
  let low = 0;
  let high = array.length - 1;
  let result = -1;
  while (low <= high) {
    const mid = floor((low + high) / 2);
    if (array[mid][prop] >= value) {
      result = mid;
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }
  return result;
};
/**
 * Does a binary search to insert the note
 * in the correct spot in the array
 * @internal
 */
export const insert = (items, item, prop) => {
  if (items.length) {
    const index = floorIndex(items, item[prop], prop);
    items.splice(index + 1, 0, item);
  } else {
    items.push(item);
  }
};