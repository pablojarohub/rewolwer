// Player fighter + character definitions + character renderer

import { applyGravity, clampX, applyFriction, lerp } from '../logic/movement.js';
import { clampHealth } from '../logic/health.js';
import { rectsOverlap } from '../logic/collision.js';

/* ─────────────────────────────────────────────
   Character archetypes (caricatures, NOT real people)
   ───────────────────────────────────────────── */

/** @typedef {{id:string,name:string,emoji:string,maxHP:number,speed:number,color:string,accent:string,skin:string,desc:string,tag:string}} CharData */

/** @type {Record<string,CharData>} */
export const Characters = {
    royal_king: {
        id: 'royal_king',
        name: 'King Wielki',
        emoji: '👑',
        maxHP: 120,
        speed: 275,
        color: '#D23C3C',
        accent: '#FFD700',
        skin: '#F4B17A',
        desc: 'Proud royal with a mighty crown',
        tag: 'TANK'
    },
    retro_diva: {
        id: 'retro_diva',
        name: 'Diva Starra',
        emoji: '💋',
        maxHP: 100,
        speed: 310,
        color: '#E2356B',
        accent: '#F7A8D5',
        skin: '#FFD7B5',
        desc: 'Dramatic vintage style icon',
        tag: 'BALANCED'
    },
    political_figure: {
        id: 'political_figure',
        name: 'Boss Serioso',
        emoji: '🧐',
        maxHP: 110,
        speed: 255,
        color: '#305C9A',
        accent: '#8EC0E4',
        skin: '#EBC389',
        desc: 'Square-jawed serious boss',
        tag: 'TANKY'
    },
    mountain_outlaw: {
        id: 'mountain_outlaw',
        name: 'Jan Góral',
        emoji: '🏔️',
        maxHP: 105,
        speed: 335,
        color: '#3F8A5A',
        accent: '#F7DD7B',
        skin: '#F0C8A0',
        desc: 'Smirking mountain rogue',
        tag: 'SCOUT'
    }
};

/* ─────────────────────────────────────────────
   Player Fighter
   ───────────────────────────────────────────── */

export class PlayerFighter {
    /**
     * @param {CharData} charData
     * @param {number} x  start x
     * @param {number} y  start y
     * @param {import('./controls.js').Controls} controls
     * @param {number} canvasW
     */
    constructor(charData, x, y, controls, canvasW) {
        this.char = charData;
        this.x = x;
        this.y = y;
        this.width = 120;
        this.height = 250;
        this.hp = charData.maxHP;
        this.maxHP = charData.maxHP;
        this.vx = 0; this.vy = 0;
        this.jumping = false;
        this.crouching = false;
        this.facingRight = true;

        // Cooldowns
        this.invTimer = 0;
        this.dodgeTimer = 0;
        this.shootCD = 0;
        this.meleeCD = 0;

        // Animation
        this.anim = 'idle';       // idle|shoot|dodge|jump|hit|crouch|melee
        this.animTimer = 0;
        this.hitFlash = 0;
        this.actionText = '';
        this.actionTextTimer = 0;
        this.breathOff = 0;

        this.controls = controls;
        this.canvasW = canvasW;
    }

    update(dt, groundY, enemy) {
        if (this.hp <= 0) return;

        const ctrl = this.controls;

        // Decay timers
        if (this.invTimer > 0)       this.invTimer -= dt;
        if (this.dodgeTimer > 0)     this.dodgeTimer -= dt;
        if (this.shootCD > 0)        this.shootCD -= dt;
        if (this.meleeCD > 0)        this.meleeCD -= dt;
        if (this.hitFlash > 0)       this.hitFlash -= dt;
        if (this.actionTextTimer > 0) this.actionTextTimer -= dt;
        else this.actionText = '';
        if (this.animTimer > 0)      this.animTimer -= dt;
        else this.anim = 'idle';

        // Breathing
        this.breathOff = Math.sin(Date.now() * 0.004) * 3;

        // ── Crouch ──
        this.crouching = ctrl.down() && !this.jumping;
        this.height = this.crouching ? 170 : 250;

        // ── Movement ──
        if (this.dodgeTimer <= 0) {
            let targetVx = 0;
            if (ctrl.left())  { targetVx = -this.char.speed; this.facingRight = false; }
            if (ctrl.right()) { targetVx =  this.char.speed; this.facingRight = true;  }
            if (this.crouching) targetVx *= 0.35;
            this.vx = lerp(this.vx, targetVx, 14 * dt);
        }

        // ── Jump ──
        if (ctrl.up() && !this.jumping && !this.crouching) {
            this.vy = -740;
            this.jumping = true;
            this.anim = 'jump';
            this.animTimer = 0.4;
        }

        // ── Dodge ──
        if (ctrl.consumeDodge() && this.dodgeTimer <= 0 && !this.crouching) {
            this.dodgeTimer = 0.2;
            this.invTimer = 0.2;
            const dir = ctrl.left() ? -1 : (ctrl.right() ? 1 : (this.x < enemy.x ? -1 : 1));
            this.vx = dir * this.char.speed * 4.2;
            this.anim = 'dodge';
            this.animTimer = 0.2;
            this.actionText = 'WHOOSH!';
            this.actionTextTimer = 0.5;
        }

        // ── Shoot ──
        if (ctrl.consumeShoot() && this.shootCD <= 0) {
            this.shootCD = 0.45;
            this.anim = 'shoot';
            this.animTimer = 0.18;
            this.actionText = 'BLAM!';
            this.actionTextTimer = 0.5;
            return {
                x: this.facingRight ? this.x + this.width + 12 : this.x - 24,
                y: this.y + (this.crouching ? this.height * 0.32 : this.height * 0.4),
                vx: this.facingRight ? 1100 : -1100,
                vy: (Math.random() - 0.5) * 100,
                color: '#FFE066',
                owner: 'player'
            };
        }

        // ── Melee ──
        if (ctrl.consumeMelee() && this.meleeCD <= 0) {
            this.meleeCD = 0.6;
            this.anim = 'melee';
            this.animTimer = 0.22;
            this.actionText = 'SLAP!';
            this.actionTextTimer = 0.5;
            // Melee hitbox
            const mx = this.facingRight ? this.x + this.width : this.x - 60;
            const meleeRect = { x: mx - 30, y: this.y + 30, w: 60, h: 80 };
            const enemyRect = enemy.getRect();
            if (rectsOverlap(meleeRect, enemyRect) && enemy.invTimer <= 0 && enemy.hp > 0) {
                enemy.takeDamage(9);
                return { meleeHit: true, mx, my: this.y + 70 };
            }
        }

        // ── Physics ──
        applyGravity(this, dt, groundY);
        this.x += this.vx * dt;  // (gravity also moves y)
        // Re-apply x after gravity's y move
        if (this.dodgeTimer <= 0) applyFriction(this, 22 * dt);
        clampX(this, 0, this.canvasW);

        return null;
    }

    /** Take damage. Returns true if applied. */
    takeDamage(amount) {
        if (this.invTimer > 0 || this.hp <= 0) return false;
        this.hp = clampHealth(this.hp - amount, this.maxHP);
        this.hitFlash = 0.12;
        this.anim = 'hit';
        this.animTimer = 0.18;
        this.actionText = 'OUCH!';
        this.actionTextTimer = 0.5;
        return true;
    }

    getRect() {
        return { x: this.x, y: this.y, w: this.width, h: this.height };
    }
}

/* ─────────────────────────────────────────────
   Character Renderer
   ───────────────────────────────────────────── */

/**
 * Draw a fighter onto the canvas.
 * @param {CanvasRenderingContext2D} ctx
 * @param {PlayerFighter|import('./ai.js').AIEnemy} f
 * @param {boolean} isEnemy
 */
export function drawFighter(ctx, f, isEnemy) {
    ctx.save();
    const cx = f.x + f.width / 2;
    const cy = f.y + f.height / 2;
    ctx.translate(cx, cy);
    if (isEnemy) ctx.scale(-1, 1);

    // Invincibility glow
    if (f.invTimer > 0) {
        ctx.shadowColor = 'rgba(255,255,255,0.85)';
        ctx.shadowBlur = 20 + Math.sin(Date.now() * 0.02) * 8;
    }
    // Hit flash
    if (f.hitFlash > 0) {
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 28;
    }

    // Breathing + crouch squash
    const bo = f.breathOff || 0;
    const sc = f.crouching ? 0.7 : 1.0;
    ctx.scale(1, sc);

    // Animation offsets
    let rx = 0, ry = 0, dx = 0, hx = 0, ma = 0;
    const t = f.animTimer || 0, maxT = 0.2;

    if (f.anim === 'shoot') { rx = -8 * (t / maxT); ry = 4 * (t / maxT); }
    if (f.anim === 'dodge') { dx = -16 * Math.sin((t / 0.2) * Math.PI); }
    if (f.anim === 'hit')   { hx = 7 * Math.sin((t / 0.18) * Math.PI * 2); }
    if (f.anim === 'melee') { ma = 36 * Math.sin((t / 0.22) * Math.PI); }

    ctx.translate(rx + dx + hx, ry + bo);

    const c = f.char || f.character;  // support both PlayerFighter & AIEnemy
    switch (c.id) {
        case 'royal_king':       drawKing(ctx, c); break;
        case 'retro_diva':       drawDiva(ctx, c); break;
        case 'political_figure': drawBoss(ctx, c); break;
        case 'mountain_outlaw':  drawOutlaw(ctx, c); break;
        // legacy ids
        case 'king_mieszko':         drawKing(ctx, c); break;
        case 'kalina_jedrusik':     drawDiva(ctx, c); break;
        case 'wladyslaw_gomulka':   drawBoss(ctx, c); break;
        case 'janosik':             drawOutlaw(ctx, c); break;
        default: drawKing(ctx, c);
    }

    // Melee arm extension
    if (ma > 0) {
        ctx.fillStyle = c.skin; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(46 + ma, -20, 18, 8, 0.3, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.arc(56 + ma, -18, 10, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
    }

    ctx.restore();

    // Action text
    if (f.actionText && f.actionTextTimer > 0) {
        ctx.save();
        const alpha = Math.min(1, f.actionTextTimer / 0.3);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 28px "Arial Black", Arial';
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 5;
        ctx.textAlign = 'center';
        const tx = f.x + f.width / 2;
        const ty = f.y - 28 - (1 - alpha) * 22;
        ctx.strokeText(f.actionText, tx, ty);
        ctx.fillText(f.actionText, tx, ty);
        ctx.globalAlpha = 1;
        ctx.restore();
    }
}

/* ── Individual character draw functions ── */

function drawKing(ctx, c) {
    // Cape body
    ctx.fillStyle = c.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-50, 80); ctx.quadraticCurveTo(0, 145, 50, 80);
    ctx.lineTo(50, -20); ctx.lineTo(40, -90);
    ctx.lineTo(-40, -90); ctx.lineTo(-50, -20);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Cape inner
    ctx.fillStyle = '#8B0000';
    ctx.beginPath();
    ctx.moveTo(-45, 70); ctx.quadraticCurveTo(0, 135, 45, 70);
    ctx.lineTo(45, 30); ctx.lineTo(-45, 30);
    ctx.closePath(); ctx.fill();

    // Crown
    ctx.fillStyle = c.accent; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-35, -100); ctx.lineTo(-25, -140);
    ctx.lineTo(-10, -118); ctx.lineTo(0, -152);
    ctx.lineTo(10, -118); ctx.lineTo(25, -140);
    ctx.lineTo(35, -100);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Jewels
    ctx.fillStyle = '#E74C3C'; ctx.beginPath(); ctx.arc(0, -130, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3498DB'; ctx.beginPath(); ctx.arc(-17, -123, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(17, -123, 4, 0, Math.PI * 2); ctx.fill();

    // Head
    ctx.fillStyle = c.skin; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -55, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Proud squinting eyes
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(-12, -60, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -60, 5.5, 0, Math.PI * 2); ctx.fill();
    // Big eyebrows
    ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-22, -69); ctx.quadraticCurveTo(-12, -78, -3, -69); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -69); ctx.quadraticCurveTo(12, -78, 22, -69); ctx.stroke();

    // Goofy grin with teeth
    ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -42, 15, 0.1, Math.PI - 0.1); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-7, -42, 14, 7);

    // Bushy beard
    ctx.fillStyle = '#8B7355';
    ctx.beginPath();
    ctx.moveTo(-22, -30); ctx.quadraticCurveTo(0, 12, 22, -30);
    ctx.quadraticCurveTo(12, -18, 0, -24);
    ctx.quadraticCurveTo(-12, -18, -22, -30);
    ctx.fill();

    // Arms + gun
    ctx.fillStyle = c.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(-48, 12, 14, 36, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(48, 12, 14, 36, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#444'; ctx.fillRect(50, -4, 30, 10);
    ctx.fillStyle = '#666'; ctx.fillRect(78, -2, 8, 6);
}

function drawDiva(ctx, c) {
    // Elegant dress
    ctx.fillStyle = c.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-42, 80); ctx.quadraticCurveTo(0, 160, 42, 80);
    ctx.lineTo(42, -25); ctx.quadraticCurveTo(0, -135, -42, -25);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Dress dots
    ctx.fillStyle = c.accent;
    for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.arc(-22 + i * 9, 22 + i * 7, 4, 0, Math.PI * 2); ctx.fill();
    }

    // Head
    ctx.fillStyle = c.skin; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -52, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Bouffant hair
    ctx.fillStyle = '#6A3926'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -82, 37, Math.PI * 0.15, Math.PI * 0.85, false);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-28, -62, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(28, -62, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Dramatic eyes
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(-10, -54, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10, -54, 5, 0, Math.PI * 2); ctx.fill();
    // Eyelashes
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-15, -58); ctx.lineTo(-10, -63); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, -58); ctx.lineTo(-8, -63); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -58); ctx.lineTo(8, -63); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(15, -58); ctx.lineTo(10, -63); ctx.stroke();

    // Bold lips
    ctx.fillStyle = '#D52F3F'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -37, 10, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Earrings
    ctx.fillStyle = c.accent; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-30, -42, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(30, -42, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Arms + gun
    ctx.fillStyle = c.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(-40, 8, 12, 33, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(40, 8, 12, 33, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#444'; ctx.fillRect(42, -8, 28, 9);
    ctx.fillStyle = c.color; ctx.fillRect(68, -9, 6, 11);
}

function drawBoss(ctx, c) {
    // Square suit
    ctx.fillStyle = c.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-48, 80); ctx.lineTo(48, 80);
    ctx.lineTo(54, -10); ctx.lineTo(46, -108);
    ctx.lineTo(-46, -108); ctx.lineTo(-54, -10);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Lapels
    ctx.fillStyle = '#1a3a5c';
    ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(-32, 70); ctx.lineTo(0, 50); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -10); ctx.lineTo(32, 70); ctx.lineTo(0, 50); ctx.closePath(); ctx.fill();

    // Red tie
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(-6, -15); ctx.lineTo(6, -15);
    ctx.lineTo(9, 42); ctx.lineTo(0, 52); ctx.lineTo(-9, 42);
    ctx.closePath(); ctx.fill();

    // Square head
    ctx.fillStyle = c.skin; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -52, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Receding hair
    ctx.fillStyle = '#40342D'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -74, 35, Math.PI * 0.25, Math.PI * 0.75, true);
    ctx.fill(); ctx.stroke();

    // Heavy eyebrows (caricature)
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.moveTo(-24, -60); ctx.lineTo(-3, -63); ctx.lineTo(-2, -56); ctx.lineTo(-24, -55); ctx.fill();
    ctx.beginPath(); ctx.moveTo(3, -63); ctx.lineTo(24, -60); ctx.lineTo(24, -55); ctx.lineTo(2, -56); ctx.fill();

    // Small serious eyes
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(-12, -54, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -54, 3.5, 0, Math.PI * 2); ctx.fill();

    // Straight mouth
    ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-12, -36); ctx.lineTo(12, -36); ctx.stroke();

    // Glasses
    ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-12, -54, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(12, -54, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, -54); ctx.lineTo(1, -54); ctx.stroke();

    // Arms + gun
    ctx.fillStyle = c.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(-44, 8, 13, 34, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(44, 8, 13, 34, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#444'; ctx.fillRect(46, -6, 31, 10);
    ctx.fillStyle = '#555'; ctx.fillRect(75, -4, 7, 6);
}

function drawOutlaw(ctx, c) {
    // Mountain outfit
    ctx.fillStyle = c.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-44, 80); ctx.lineTo(44, 80);
    ctx.lineTo(54, -5); ctx.lineTo(48, -98);
    ctx.lineTo(-48, -98); ctx.lineTo(-54, -5);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Belt
    ctx.fillStyle = '#5D3A1A'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    ctx.fillRect(-46, 20, 92, 12); ctx.strokeRect(-46, 20, 92, 12);
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(0, 26, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Embroidery
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(-16, -28, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -28, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -18, 5, 0, Math.PI * 2); ctx.fill();

    // Head
    ctx.fillStyle = c.skin; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -55, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Mountain hat
    ctx.fillStyle = '#4A235A'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-37, -82); ctx.lineTo(37, -82);
    ctx.lineTo(44, -90); ctx.lineTo(38, -104);
    ctx.lineTo(-38, -104); ctx.lineTo(-44, -90);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.accent;
    ctx.fillRect(-38, -87, 76, 6);

    // Feather
    ctx.strokeStyle = c.accent; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(12, -104);
    ctx.quadraticCurveTo(22, -128, 16, -148);
    ctx.stroke();
    ctx.strokeStyle = '#E74C3C'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(13, -110);
    ctx.quadraticCurveTo(24, -124, 17, -138);
    ctx.stroke();

    // Smirking eyes
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(-11, -58, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11, -58, 5, 0, Math.PI * 2); ctx.fill();
    // Occasional wink
    if (Math.sin(Date.now() * 0.003) > 0.5) {
        ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(7, -58); ctx.lineTo(15, -58); ctx.stroke();
    }

    // Smirking grin
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(3, -41, 13, -0.2, Math.PI + 0.1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.skin;
    ctx.fillRect(-12, -42, 24, 7);

    // Arms + gun
    ctx.fillStyle = c.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(-42, 8, 12, 33, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(42, 8, 12, 33, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#444'; ctx.fillRect(44, -7, 28, 9);
    ctx.fillStyle = '#8B4513'; ctx.fillRect(70, -6, 6, 7);
}
