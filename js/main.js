import { Controls } from './controls.js';
import { PlayerCharacter, Characters } from './player.js';
import { AIEnemy } from './ai.js';
import { BulletManager, Bullet } from './bullet.js';
import { Effects } from './effects.js';
import { UI } from './ui.js';
import { playShootSound, playHitSound, startRetroMusic } from './audioHelper.js';
import { getElement, clamp, randomFloat, checkCollision } from './utils.js';
import { GameState } from '../logic/gameState.js';
import { rectsOverlap } from '../logic/collision.js';

const canvas = getElement('gameCanvas');
const ctx = canvas.getContext('2d');
const bullets = new BulletManager();
let player = null;
let enemy = null;
let lastTime = 0;
const groundY = 520;
let statusTimer = 0;
let statusText = 'Get ready for a comic duel!';

function init() {
    Controls.init();
    UI.init(startGame, resetGame);
    UI.showScreen('characterSelect');
    startRetroMusic();
}

function startGame(character) {
    GameState.start();
    lastTime = 0;
    bullets.bullets.length = 0;
    const enemyChoices = Object.values(Characters).filter(c => c.id !== character.id);
    const enemyCharacter = enemyChoices[Math.floor(Math.random() * enemyChoices.length)];

    player = new PlayerCharacter(character, 120, groundY - 230, Controls, canvas.width);
    enemy = new AIEnemy(enemyCharacter, canvas.width - 240, groundY - 230, canvas.width, 'medium');

    UI.setPlayerName(character.name);
    UI.setEnemyName(enemyCharacter.name);
    UI.showScreen('gameScreen');
    UI.updateHealthBar('player-health-fill', player.health, player.maxHealth);
    UI.updateHealthBar('enemy-health-fill', enemy.health, enemy.maxHealth);
    UI.setStatus(statusText);
    requestAnimationFrame(gameLoop);
}

function resetGame() {
    GameState.reset();
    lastTime = 0;
    bullets.bullets.length = 0;
    Effects.reset();
    statusText = 'Choose a hero and get ready!';
    UI.setStatus(statusText);
}

function gameLoop(timestamp) {
    if (!lastTime) {
        lastTime = timestamp;
    }

    const deltaTime = Math.min((timestamp - lastTime) / 1000, 0.033);
    lastTime = timestamp;

    update(deltaTime);
    render();

    if (GameState.phase === 'playing') {
        requestAnimationFrame(gameLoop);
    }
}

function update(deltaTime) {
    if (GameState.phase !== 'playing' || !player || !enemy) return;

    player.update(deltaTime, groundY, enemy.x);
    enemy.update(deltaTime, player.getState(), groundY);

    const playerBullet = player.tryShoot();
    if (playerBullet) {
        bullets.add(new Bullet(playerBullet.x, playerBullet.y, playerBullet.vx, playerBullet.vy, playerBullet.color, playerBullet.owner));
        Effects.spawnMuzzle(playerBullet.x, playerBullet.y, 1);
        playShootSound();
    }

    const enemyBullet = enemy.tryShoot();
    if (enemyBullet) {
        enemyBullet.vx = -980;
        bullets.add(enemyBullet);
        Effects.spawnMuzzle(enemyBullet.x, enemyBullet.y, -1);
        playShootSound();
    }

    bullets.update(deltaTime, canvas.width, canvas.height);
    Effects.update(deltaTime);

    let activeStatus = statusText;
    statusTimer -= deltaTime;
    if (statusTimer <= 0) {
        statusText = ['Close combat!', 'Quick draw!', 'Dodge now!', 'Boom!', 'Try again!'][Math.floor(randomFloat(0, 5))];
        statusTimer = 1.4;
    }
    UI.setStatus(statusText);

    for (let i = bullets.bullets.length - 1; i >= 0; i--) {
        const bullet = bullets.bullets[i];
        const bulletRect = {
            x: bullet.x - bullet.radius,
            y: bullet.y - bullet.radius,
            width: bullet.radius * 2,
            height: bullet.radius * 2
        };

        if (bullet.owner === 'player' && rectsOverlap(bulletRect, enemy.getState())) {
            const hitSuccess = enemy.takeDamage(18);
            bullets.remove(i);
            if (hitSuccess) {
                Effects.spawnImpact(bullet.x, bullet.y, '#ff6b6b');
                Effects.popText('BOOM!', bullet.x, bullet.y - 30, '#fff');
                playHitSound();
            }
            continue;
        }

        if (bullet.owner === 'enemy' && rectsOverlap(bulletRect, player.getState())) {
            const hitSuccess = player.takeDamage(18);
            bullets.remove(i);
            if (hitSuccess) {
                Effects.spawnImpact(bullet.x, bullet.y, '#FFDD57');
                Effects.popText('OUCH!', bullet.x, bullet.y - 30, '#fff');
                playHitSound();
            }
            continue;
        }
    }

    UI.updateHealthBar('player-health-fill', player.health, player.maxHealth);
    UI.updateHealthBar('enemy-health-fill', enemy.health, enemy.maxHealth);

    if (player.health <= 0 || enemy.health <= 0) {
        endGame(player.health > 0 ? 'player' : 'enemy');
    }
}

function endGame(winner) {
    GameState.end();
    const loserState = winner === 'player' ? enemy.getState() : player.getState();
    UI.showEndScreen(winner, loserState);
}

function render() {
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#7ADCFB');
    bg.addColorStop(1, '#FFE18D');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < 12; i++) {
        const x = (canvas.width / 12) * i + 20;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x - 60, canvas.height);
        ctx.lineWidth = 28;
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.stroke();
    }

    ctx.fillStyle = '#4A3C31';
    ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);
    ctx.fillStyle = '#7D5A3C';
    for (let step = 0; step < canvas.width; step += 40) {
        ctx.fillRect(step, groundY + 14, 24, 6);
    }

    const shake = Effects.getShake();
    if (shake > 0) {
        ctx.translate(randomFloat(-shake, shake), randomFloat(-shake, shake));
    }

    player.render(ctx);
    enemy.render(ctx);
    bullets.render(ctx);
    Effects.render(ctx);
    ctx.restore();
}

window.addEventListener('DOMContentLoaded', () => {
    init();
});
