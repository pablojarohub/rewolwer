// Health logic

/**
 * Clamp health between 0 and max.
 * @param {number} value
 * @param {number} max
 * @returns {number}
 */
export function clampHealth(value, max) {
    return Math.max(0, Math.min(value, max));
}

/**
 * Return health as percentage (0–100).
 * @param {number} value
 * @param {number} max
 * @returns {number}
 */
export function healthPercent(value, max) {
    return max > 0 ? (value / max) * 100 : 0;
}
