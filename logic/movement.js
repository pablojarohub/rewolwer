// Movement helpers

/**
 * Apply gravity and ground collision to an entity.
 * Mutates entity.vy, entity.y, entity.jumping.
 * @param {{vy:number,y:number,height:number,jumping:boolean}} e
 * @param {number} dt - delta seconds
 * @param {number} groundY - ground surface y
 */
export function applyGravity(e, dt, groundY) {
    e.vy += 1800 * dt;
    e.y += e.vy * dt;

    if (e.y + e.height >= groundY) {
        e.y = groundY - e.height;
        e.vy = 0;
        e.jumping = false;
    }
}

/**
 * Clamp entity X within canvas bounds.
 * @param {{x:number,width:number}} e
 * @param {number} minX
 * @param {number} maxX - canvas width
 */
export function clampX(e, minX, maxX) {
    e.x = Math.min(Math.max(e.x, minX), maxX - e.width);
}

/**
 * Decelerate horizontal velocity toward zero.
 * @param {{vx:number}} e
 * @param {number} friction - amount to remove per tick
 */
export function applyFriction(e, friction) {
    if (e.vx > 0) {
        e.vx = Math.max(0, e.vx - friction);
    } else if (e.vx < 0) {
        e.vx = Math.min(0, e.vx + friction);
    }
}

/**
 * Linear interpolation.
 */
export function lerp(a, b, t) {
    return a + (b - a) * t;
}
