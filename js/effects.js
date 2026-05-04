// Particle / visual effects system

export const Effects = {
    /** @type {{x:number,y:number,vx:number,vy:number,life:number,maxLife:number,color:string,size:number,gravity:number}[]} */
    particles: [],

    /** @type {{text:string,x:number,y:number,vx:number,vy:number,life:number,maxLife:number,color:string}[]} */
    bubbles: [],

    _shakeAmt: 0,
    _shakeTimer: 0,

    // ── Spawners ──

    /** Muzzle flash + smoke at gun barrel. */
    muzzle(x, y, dir) {
        // Flash particles
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x, y,
                vx: (50 + Math.random() * 200) * dir,
                vy: (Math.random() - 0.5) * 180,
                life: 0.12, maxLife: 0.12,
                color: i < 2 ? '#ffffff' : '#ffbb33',
                size: 3 + Math.random() * 8,
                gravity: 200
            });
        }
        // Bright burst
        this.particles.push({
            x, y, vx: dir * 40, vy: 0,
            life: 0.06, maxLife: 0.06,
            color: '#ffffcc',
            size: 14 + Math.random() * 12,
            gravity: 0
        });
        this.shake(4);
    },

    /** Smoke puff. */
    smoke(x, y) {
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 30,
                y: y + (Math.random() - 0.5) * 16,
                vx: (Math.random() - 0.5) * 60,
                vy: -40 - Math.random() * 60,
                life: 0.55 + Math.random() * 0.3,
                maxLife: 0.75,
                color: 'rgba(150,150,150,0.55)',
                size: 6 + Math.random() * 12,
                gravity: -10
            });
        }
    },

    /** Impact sparks on hit. */
    impact(x, y, color = '#ff6b6b') {
        for (let i = 0; i < 10; i++) {
            const angle = (Math.PI * 2 / 10) * i + (Math.random() - 0.5) * 0.6;
            const speed = 100 + Math.random() * 200;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0.22 + Math.random() * 0.1,
                maxLife: 0.28,
                color,
                size: 2 + Math.random() * 5,
                gravity: 350
            });
        }
        this.shake(7);
    },

    /** Floating text popup ("BOOM!", "OUCH!"). */
    popText(text, x, y, color = '#ffee66') {
        this.bubbles.push({
            text, x, y,
            vx: (Math.random() - 0.5) * 50,
            vy: -150,
            life: 0.85, maxLife: 0.85,
            color
        });
    },

    /** Request screen shake. */
    shake(amount) {
        this._shakeAmt = Math.max(this._shakeAmt, amount);
        this._shakeTimer = 0.14;
    },

    /** Current shake offset strength (0 = none). */
    getShake() {
        if (this._shakeTimer <= 0) return 0;
        return this._shakeAmt * (this._shakeTimer / 0.14);
    },

    // ── Lifecycle ──

    update(dt) {
        // Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt;
            if (p.life <= 0) { this.particles.splice(i, 1); continue; }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += (p.gravity || 300) * dt;
        }

        // Bubbles
        for (let i = this.bubbles.length - 1; i >= 0; i--) {
            const b = this.bubbles[i];
            b.life -= dt;
            if (b.life <= 0) { this.bubbles.splice(i, 1); continue; }
            b.x += b.vx * dt;
            b.y += b.vy * dt;
        }

        // Shake decay
        if (this._shakeTimer > 0) this._shakeTimer -= dt;
        else this._shakeAmt = 0;
    },

    render(ctx) {
        // Particles
        this.particles.forEach(p => {
            const alpha = Math.max(0, p.life / p.maxLife);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;

        // Text bubbles
        this.bubbles.forEach(b => {
            const alpha = Math.max(0, b.life / b.maxLife);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = b.color;
            ctx.font = 'bold 26px "Arial Black", Arial';
            ctx.strokeStyle = '#111';
            ctx.lineWidth = 5;
            ctx.textAlign = 'center';
            ctx.strokeText(b.text, b.x, b.y);
            ctx.fillText(b.text, b.x, b.y);
        });
        ctx.globalAlpha = 1;
    },

    clear() {
        this.particles.length = 0;
        this.bubbles.length = 0;
        this._shakeAmt = 0;
        this._shakeTimer = 0;
    }
};
