// Collision detection helpers

/**
 * Axis-aligned bounding box overlap test.
 * @param {{x:number,y:number,w:number,h:number}} a
 * @param {{x:number,y:number,w:number,h:number}} b
 * @returns {boolean}
 */
export function rectsOverlap(a, b) {
    return a.x < b.x + b.w
        && a.x + a.w > b.x
        && a.y < b.y + b.h
        && a.y + a.h > b.y;
}

/**
 * Point-in-rectangle test.
 * @param {number} px
 * @param {number} py
 * @param {{x:number,y:number,w:number,h:number}} rect
 * @returns {boolean}
 */
export function pointInRect(px, py, rect) {
    return px >= rect.x && px <= rect.x + rect.w
        && py >= rect.y && py <= rect.y + rect.h;
}
