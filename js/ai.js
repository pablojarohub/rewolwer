// AI opponent – lightweight, reactive behaviour

import { applyGravity, clampX, applyFriction, lerp } from '../logic/movement.js';
import { Bullet } from './bullet.js';

export class AIEnemy {
    /**
     * @param {import('./player.js').CharData} character
     * @param {number} x
     * @param {number} y
     * @param {number} canvasW
     * @param {'easy'|'medium'|'hard'} difficulty
     */
    constructor(character, x, y, canvasW, difficulty = 'medium') {
        this.char = character;
        this.x = x;
        this.y = y;
        this.width = 120;
        this.height = 250;
        this.hp = character.maxHP;
        this.maxHP = character.maxHP;
        this.vx = 0; this.vy = 0;
        this.jumping = false;
        this.crouching = false;

        // Cooldowns
        this.invTimer = 0;       // invincibility (dodge)
        this.dodgeTimer = 0;
        this.shootCD = 0;
        this.actionTimer = 0;

        // Animation
        this.anim = 'idle';       // idle|shoot|dodge|jump|hit
        this.animTimer = 0;
        this.hitFlash = 0;
        this.breathOff = 0;

        this.canvasW = canvasW;
        this.difficulty = difficulty;
        this.currentAction = 'idle';
    }

    update(dt, playerState, groundY) {
        if (this.hp <= 0) return;

        // Decay timers
        if (this.invTimer > 0)   this.invTimer -= dt;
        if (this.dodgeTimer > 0) this.dodgeTimer -= dt;
        if (this.shootCD > 0)    this.shootCD -= dt;
        if (this.hitFlash > 0)   this.hitFlash -= dt;
        if (this.animTimer > 0)  this.animTimer -= dt;
        else this.anim = 'idle';

        this.breathOff = Math.sin(Date.now() * 0.004) * 3;

        if (this.actionTimer > 0) {
            this.actionTimer -= dt;
        } else {
            this._chooseAction(playerState);
            this.actionTimer = 0.28 + Math.random() * 0.45;
        }

        // Apply velocity
        this.x += this.vx * dt;
        applyGravity(this, dt, groundY);

        if (this.dodgeTimer <= 0) {
            applyFriction(this, 20 * dt);
        }
        clampX(this, 0, this.canvasW);
    }

    /* ── Decision ── */
    _chooseAction(player) {
        const dist = player.x - this.x;
        const absDist = Math.abs(dist);

        if (absDist < 240) {
            this.currentAction = Math.random() < 0.35 ? 'dodge' : 'shoot';
        } else if (absDist < 420) {
            this.currentAction = Math.random() < 0.55 ? 'approach' : 'idle';
        } else {
            this.currentAction = 'approach';
        }

        this._executeAction(player);
    }

    _executeAction(player) {
        switch (this.currentAction) {
            case 'shoot':
                this.vx = 0;
                break;
            case 'approach':
                this.vx = player.x < this.x
                    ? -this.char.speed * 0.88
                    :  this.char.speed * 0.88;
                if (!this.jumping && Math.random() > 0.72) {
                    this.vy = -680;
                    this.jumping = true;
                    this.anim = 'jump';
                    this.animTimer = 0.4;
                }
                break;
            case 'dodge': {
                const awayDir = player.x < this.x ? 1 : -1;
                this.vx = awayDir * this.char.speed * 3.6;
                this.dodgeTimer = 0.18;
                this.invTimer = 0.18;
                this.anim = 'dodge';
                this.animTimer = 0.18;
                break;
            }
            case 'idle':
            default:
                this.vx = 0;
                break;
        }
    }

    /** Returns a Bullet if AI decides to fire this frame. */
    tryShoot() {
        if (this.shootCD > 0 || this.dodgeTimer > 0) return null;
        if (this.currentAction !== 'shoot') return null;
        if (Math.random() > 0.07) return null;  // probability per frame

        this.shootCD = 0.7 + Math.random() * 0.7;
        this.anim = 'shoot';
        this.animTimer = 0.18;
        return new Bullet(
            this.x + 15,
            this.y + this.height * 0.4,
            -1100,
            (Math.random() - 0.5) * 120,
            '#81D8D0',
            'enemy'
        );
    }

    /** Take damage. Returns true if damage applied. */
    takeDamage(amount) {
        if (this.invTimer > 0 || this.hp <= 0) return false;
        this.hp = Math.max(0, this.hp - amount);
        this.hitFlash = 0.12;
        this.anim = 'hit';
        this.animTimer = 0.18;
        return true;
    }

    getRect() {
        return { x: this.x, y: this.y, w: this.width, h: this.height };
    }
}
