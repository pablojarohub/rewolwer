// Core game engine
const Game = (function() {
    'use strict';

    const canvas = Utils.getElement('gameCanvas');
    const ctx = canvas.getContext('2d');

    let isRunning = false;
    let gameState = {
        phase: 'preparation', // preparation, playing, ended
        difficulty: 'easy',
        round: 1
    };

    // Game entities
    let bullets = [];
    let screenShake = 0;
    let lastFrameTime = Date.now();
    let playerShootCooldown = 0;

    // Ground level
    const GROUND_LEVEL = canvas.height - 80;

    // Setup input listeners
    const keys = {};
    document.addEventListener('keydown', (e) => {
        keys[e.key] = true;
    });
    document.addEventListener('keyup', (e) => {
        keys[e.key] = false;
    });

    function init() {
        UI.init();
        UI.showScreen('characterSelect');
        setupCanvas();
    }

    function setupCanvas() {
        // Handle canvas resizing
        const resizeCanvas = () => {
            const container = canvas.parentElement;
            const maxWidth = container.clientWidth;
            canvas.style.width = '100%';
            canvas.style.height = 'auto';
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }

    function start(playerCharacter) {
        isRunning = true;
        gameState.phase = 'playing';

        // Select random enemy from other characters
        const allCharacters = Object.values(Characters);
        const enemyCharacter = allCharacters.find(c => c.id !== playerCharacter.id);

        Player.init(playerCharacter, 100, GROUND_LEVEL - 100);
        Enemy.init(enemyCharacter, 1100, GROUND_LEVEL - 100, gameState);

        Effects.clear();
        bullets = [];

        UI.showScreen('gameScreen');
        UI.setPlayerName(playerCharacter.name);
        UI.setEnemyName(enemyCharacter.name);

        gameLoop();
    }

    function gameLoop() {
        if (!isRunning) return;

        const currentTime = Date.now();
        const deltaTime = Math.min((currentTime - lastFrameTime) / 1000, 0.016); // Cap at 60fps
        lastFrameTime = currentTime;

        // Update
        update(deltaTime);

        // Render
        render();

        requestAnimationFrame(gameLoop);
    }

    function update(deltaTime) {
        if (gameState.phase !== 'playing') return;

        const playerState = Player.getState();
        const enemyState = Enemy.getState();

        // Update entities
        Player.update(deltaTime, GROUND_LEVEL);
        Enemy.update(deltaTime, playerState, GROUND_LEVEL);
        Effects.update(deltaTime);

        // Update player shoot cooldown
        if (playerShootCooldown > 0) {
            playerShootCooldown -= deltaTime;
        }

        // Handle player shooting
        if (keys['Enter'] && playerShootCooldown <= 0) {
            const bullet = Player.shoot();
            if (bullet) {
                bullets.push(bullet);
                Effects.createMuzzleFlash(bullet.x, bullet.y);
                screenShake = 3;
                playerShootCooldown = 0.5;
            }
        }

        // Enemy AI shooting
        if (Math.random() > 0.97) {
            const bullet = Enemy.shoot();
            if (bullet) {
                bullets.push(bullet);
                Effects.createMuzzleFlash(bullet.x, bullet.y);
                screenShake = 2;
            }
        }

        // Update bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
            const bullet = bullets[i];
            bullet.x += bullet.vx;
            bullet.y += bullet.vy;

            // Check collision with player
            if (checkBulletCollision(bullet, playerState)) {
                Player.takeDamage(15);
                Effects.createImpact(bullet.x, bullet.y, 6, '#ff6b6b');
                bullets.splice(i, 1);
                screenShake = 4;
                continue;
            }

            // Check collision with enemy
            if (checkBulletCollision(bullet, enemyState)) {
                Enemy.takeDamage(15);
                Effects.createImpact(bullet.x, bullet.y, 6, '#4169e1');
                bullets.splice(i, 1);
                screenShake = 4;
                continue;
            }

            // Remove bullet if out of bounds
            if (bullet.x < 0 || bullet.x > canvas.width || bullet.y < 0 || bullet.y > canvas.height) {
                bullets.splice(i, 1);
            }
        }

        // Update UI
        UI.updateHealthBar('player-health-fill', playerState.health, playerState.maxHealth);
        UI.updateHealthBar('enemy-health-fill', enemyState.health, enemyState.maxHealth);

        // Check win conditions
        if (playerState.health <= 0) {
            endGame('enemy', enemyState);
        } else if (enemyState.health <= 0) {
            endGame('player', playerState);
        }

        // Update screen shake
        if (screenShake > 0) {
            screenShake -= deltaTime * 10;
        }
    }

    function checkBulletCollision(bullet, targetState) {
        const bulletRadius = 5;
        return Utils.checkCollision(
            {
                x: bullet.x - bulletRadius,
                y: bullet.y - bulletRadius,
                width: bulletRadius * 2,
                height: bulletRadius * 2
            },
            {
                x: targetState.x,
                y: targetState.y,
                width: targetState.width,
                height: targetState.height
            }
        );
    }

    function endGame(winner, loserState) {
        isRunning = false;
        gameState.phase = 'ended';

        const winnerChar = winner === 'player' ? Player.getState().character : Enemy.getState().character;
        const loserChar = loserState.character;

        UI.showEndScreen(winner, loserChar);
    }

    function render() {
        // Clear canvas
        ctx.fillStyle = 'rgba(135, 206, 235, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw ground
        ctx.fillStyle = '#8B7355';
        ctx.fillRect(0, GROUND_LEVEL, canvas.width, canvas.height - GROUND_LEVEL);

        // Draw deco ground pattern
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        for (let i = 0; i < canvas.width; i += 40) {
            ctx.fillRect(i, GROUND_LEVEL, 20, canvas.height - GROUND_LEVEL);
        }

        // Apply screen shake
        if (screenShake > 0) {
            ctx.translate(
                Utils.randomFloat(-screenShake, screenShake),
                Utils.randomFloat(-screenShake, screenShake)
            );
        }

        // Draw players
        Player.render(ctx);
        Enemy.render(ctx);

        // Draw bullets
        renderBullets();

        // Draw effects
        Effects.render(ctx);

        // Reset transform
        ctx.resetTransform();

        // Draw center line
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    function renderBullets() {
        ctx.fillStyle = '#FFD700';
        for (let bullet of bullets) {
            ctx.beginPath();
            ctx.arc(bullet.x, bullet.y, 5, 0, Math.PI * 2);
            ctx.fill();

            // Bullet trail
            ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bullet.x, bullet.y);
            ctx.lineTo(bullet.x - bullet.vx * 2, bullet.y - bullet.vy * 2);
            ctx.stroke();
        }
    }

    return {
        init,
        start
    };
})();
