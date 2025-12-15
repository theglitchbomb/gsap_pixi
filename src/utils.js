// Glitch Bomb - Utility Functions

/**
 * Fisher-Yates shuffle algorithm
 * Shuffles array in place and returns it
 * @param {Array} array - The array to shuffle
 * @returns {Array} The shuffled array
 */
export function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Deep copy an object or array
 * @param {*} obj - The object to copy
 * @returns {*} A deep copy of the object
 */
export function deepCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Clamp a value between min and max
 * @param {number} value - The value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} The clamped value
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
