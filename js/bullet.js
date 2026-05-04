// Bullet class + BulletManager

export class Bullet {
    /**
     * @param {number} x
     * @param {number} y
     * @param {number} vx  pixels per second
     * @param {number} vy
     * @param {string} color  CSS fill
     * @param {'player'|'enemy'} owner
     */
    constructor(x, y, vx, vy, color, owner) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.owner = owner;
        this.radius = 7;
        /** @type {{x:number,y:number,life:number}[]} */
        this.trail = [];
    }

    /** Move bullet; returns false when off-screen. */
    update(dt, canvasW, canvasH) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Trail particle
        this.trail.push({ x: this.x, y: this.y, life: 0.09 });
        if (this.trail.length > 8) this.trail.shift();

        return !(this.x < -60 || this.x > canvasW + 60
              || this.y < -60 || this.y > canvasH + 60);
    }

    render(ctx) {
        // Trail
        for (let i = 0; i < this.trail.length; i++) {
            const t = this.trail[i];
            const alpha = (i / this.trail.length) * 0.35;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(t.x, t.y, this.radius * 0.55, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Glow halo
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 16;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Bright core
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
    }

    /** Return collision rect. */
    rect() {
        return {
            x: this.x - this.radius,
            y: this.y - this.radius,
            w: this.radius * 2,
            h: this.radius * 2
        };
    }
}

export class BulletManager {
    constructor() {
        /** @type {Bullet[]} */
        this.bullets = [];
    }

    add(b) { this.bullets.push(b); }

    update(dt, canvasW, canvasH) {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            if (!this.bullets[i].update(dt, canvasW, canvasH)) {
                this.bullets.splice(i, 1);
            }
        }
    }

    render(ctx) {
        this.bullets.forEach(b => b.render(ctx));
    }

    remove(i) { this.bullets.splice(i, 1); }

    clear() { this.bullets.length = 0; }
}
